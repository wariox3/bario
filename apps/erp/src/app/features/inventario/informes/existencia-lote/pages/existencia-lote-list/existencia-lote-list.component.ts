import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs';
import {
  FileDownloadService,
  FilterStorageService,
  I18nService,
  TenantService,
  ToastService,
  type FilterCondition,
  type ListQuery,
} from '@reddoc/core';
import {
  DataFilterModalComponent,
  DataTableComponent,
  DataToolbarComponent,
  ListShellComponent,
  type BreadcrumbItem,
  type PageChangeEvent,
  type RowActionInvokedEvent,
} from '@reddoc/feature-base';
import { ActiveModuleStore, currentModuleId, resolveModuleName } from '@erp/core/erp-modules';
import type { AppDict } from '@erp/i18n';
import { ExistenciaLoteService } from '../../existencia-lote.service';
import type { ExistenciaLote } from '../../existencia-lote.model';
import {
  CORREGIR_FECHAS_ACTION,
  EXISTENCIA_LOTE_COLUMNS,
  EXISTENCIA_LOTE_FILTER_FIELDS,
  EXISTENCIA_LOTE_FILTERS_STORAGE_KEY,
  EXISTENCIA_LOTE_ROW_ACTIONS,
  EXISTENCIA_LOTE_TRAILING_ACTIONS,
} from '../../existencia-lote.constants';
import { CorregirFechasLoteDialogComponent } from '../../components/corregir-fechas-lote-dialog/corregir-fechas-lote-dialog.component';

/**
 * Informe **Existencias por lote** del módulo Inventario.
 *
 * Grano ítem × almacén × lote, solo de los ítems que manejan lote: paginación,
 * filtros y descarga de Excel, como los demás informes. Suma una acción de
 * fila, **corregir fechas**, que cambia vencimiento y fabricación del lote en
 * todos sus almacenes.
 */
@Component({
  selector: 'app-existencia-lote-list',
  standalone: true,
  imports: [
    ListShellComponent,
    DataTableComponent,
    DataToolbarComponent,
    DataFilterModalComponent,
    CorregirFechasLoteDialogComponent,
  ],
  templateUrl: './existencia-lote-list.component.html',
  styleUrl: './existencia-lote-list.component.scss',
})
export class ExistenciaLoteListComponent {
  // ── Colaboradores ─────────────────────────────────────────────────────────
  private readonly service = inject(ExistenciaLoteService);
  private readonly fileDownload = inject(FileDownloadService);
  private readonly filterStorage = inject(FilterStorageService);
  private readonly tenant = inject(TenantService);
  private readonly activeModule = inject(ActiveModuleStore);
  private readonly toast = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly i18n = inject<I18nService<AppDict>>(I18nService);

  protected readonly t = this.i18n.t;

  // ── Estado ────────────────────────────────────────────────────────────────
  protected readonly items = signal<readonly ExistenciaLote[]>([]);
  protected readonly totalCount = signal(0);
  protected readonly isLoading = signal(false);
  protected readonly currentPage = signal(0);
  protected readonly activeFilters = signal<readonly FilterCondition[]>(
    this.filterStorage.read(EXISTENCIA_LOTE_FILTERS_STORAGE_KEY),
  );
  protected readonly filtersVisible = signal(false);
  /** Fila del modal a enfocar al abrirlo desde una píldora; `null` desde el botón. */
  protected readonly filterFocusRow = signal<number | null>(null);
  protected readonly isExportingExcel = signal(false);
  /** Lote abierto en el diálogo de corregir fechas. */
  protected readonly loteACorregir = signal<ExistenciaLote | null>(null);
  protected readonly corregirFechasVisible = signal(false);

  // ── Derivados ─────────────────────────────────────────────────────────────

  /**
   * Migas: módulo activo (navegable a su home) → informe actual.
   * El módulo se deriva del `ActiveModuleStore` (informe montable desde varios).
   */
  protected readonly breadcrumbItems = computed<readonly BreadcrumbItem[]>(() => {
    const slug = this.tenant.currentSlug();
    return [
      {
        label: resolveModuleName(this.activeModule, this.t()),
        routerLink: slug ? ['/t', slug, currentModuleId(this.activeModule)] : undefined,
      },
      { label: this.t().entities.existenciaLote.name },
    ];
  });

  protected readonly columns = EXISTENCIA_LOTE_COLUMNS;
  protected readonly filterFields = EXISTENCIA_LOTE_FILTER_FIELDS;
  protected readonly trailingActions = EXISTENCIA_LOTE_TRAILING_ACTIONS;
  protected readonly rowActions = EXISTENCIA_LOTE_ROW_ACTIONS;

  constructor() {
    this.loadList();
  }

  // ── Handlers del template ─────────────────────────────────────────────────

  protected onPageChange(event: PageChangeEvent): void {
    this.currentPage.set(event.page);
    this.loadList();
  }

  protected openFilters(focusRow: number | null = null): void {
    this.filterFocusRow.set(focusRow);
    this.filtersVisible.set(true);
  }

  /** Quita una sola condición desde su píldora, sin pasar por el modal. */
  protected removeFilter(index: number): void {
    this.onFiltersApply(this.activeFilters().filter((_, i) => i !== index));
  }

  protected onFiltersApply(filters: readonly FilterCondition[]): void {
    this.activeFilters.set(filters);
    this.filterStorage.write(EXISTENCIA_LOTE_FILTERS_STORAGE_KEY, filters);
    this.currentPage.set(0);
    this.loadList();
  }

  protected clearFilters(): void {
    this.activeFilters.set([]);
    this.filterStorage.clear(EXISTENCIA_LOTE_FILTERS_STORAGE_KEY);
    this.currentPage.set(0);
    this.loadList();
  }

  protected onToolbarAction(actionId: string): void {
    if (actionId === 'export-excel') this.exportExcel();
  }

  protected onRowAction(event: RowActionInvokedEvent): void {
    if (event.actionId !== CORREGIR_FECHAS_ACTION) return;
    this.loteACorregir.set(event.row as ExistenciaLote);
    this.corregirFechasVisible.set(true);
  }

  /** Tras corregir, las fechas cambian en varias filas (todos los almacenes del lote). */
  protected onFechasCorregidas(): void {
    this.loadList();
  }

  // ── Internos ──────────────────────────────────────────────────────────────

  private exportExcel(): void {
    if (this.isExportingExcel()) return;
    this.isExportingExcel.set(true);
    this.fileDownload
      .download(this.service.exportUrl, {
        method: 'POST',
        // `excel/` no acepta `ordenamientos`: el archivo sale con el orden
        // que fije el backend. El body lo arma el servicio.
        body: this.service.buildExcelBody(this.activeFilters()),
        fallbackFilename: 'existencias-por-lote.xlsx',
      })
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.isExportingExcel.set(false)),
      )
      .subscribe({
        error: () =>
          this.toast.error(
            this.t().common.toasts.exportError.title,
            this.t().common.toasts.exportError.desc,
          ),
      });
  }

  private loadList(): void {
    const query: ListQuery = {
      filters: this.activeFilters(),
      // El informe no se ordena desde la tabla: `excel/` no acepta
      // `ordenamientos`, así que pantalla y archivo saldrían distintos.
      sort: [],
      page: this.currentPage(),
    };

    this.isLoading.set(true);
    this.service
      .list(query)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.isLoading.set(false)),
      )
      .subscribe({
        next: (response) => {
          this.items.set(response.results);
          this.totalCount.set(response.count);
        },
        error: () => {
          this.items.set([]);
          this.totalCount.set(0);
          this.toast.error(
            this.t().common.toasts.loadError.title,
            this.t().common.toasts.loadError.desc,
          );
        },
      });
  }
}
