import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ConfirmationService } from 'primeng/api';
import { finalize } from 'rxjs';
import {
  FileDownloadService,
  FilterStorageService,
  I18nService,
  ToastService,
  buildFiltros,
  buildOrdenamientos,
  extractErrorMessage,
  type FilterCondition,
  type ListQuery,
  type SortSpec,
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
import { ImportDialogComponent } from '@erp/core/components/import-dialog/import-dialog.component';
import { importState } from '@erp/core/components/import-dialog/import-state';
import { masterNav } from '@erp/core/erp-modules';
import { MODELO, masterActions } from '@erp/core/permissions';
import type { AppDict } from '@erp/i18n';
import { ItemEquivalenciaService } from '../../item-equivalencia.service';
import type { ItemEquivalencia } from '../../item-equivalencia.model';
import {
  ITEM_EQUIVALENCIA_ENDPOINT,
  ITEM_EQUIVALENCIA_SEGMENT,
  ITEM_EQUIVALENCIAS_COLUMNS,
  ITEM_EQUIVALENCIAS_FILTER_FIELDS,
  ITEM_EQUIVALENCIAS_FILTERS_STORAGE_KEY,
  ITEM_EQUIVALENCIAS_PRIMARY_ACTION,
  ITEM_EQUIVALENCIAS_ROW_ACTIONS,
  ITEM_EQUIVALENCIAS_TRAILING_ACTIONS,
} from '../../item-equivalencia.constants';

/**
 * Listado de equivalencias de ítems: qué ítem propio corresponde a cada código
 * con que un proveedor factura.
 *
 * Master administrativo (camino B): compone los building blocks compartidos
 * (`<lib-data-toolbar>` + `<lib-data-table>`) dentro del `<lib-list-shell>`.
 * Además del alta a mano, se cargan por Excel y la compra desde el XML recibido
 * las aprende sola al registrarse.
 */
@Component({
  selector: 'app-item-equivalencias-list',
  standalone: true,
  imports: [
    ListShellComponent,
    DataTableComponent,
    DataToolbarComponent,
    DataFilterModalComponent,
    ImportDialogComponent,
    ConfirmDialogModule,
  ],
  providers: [ConfirmationService],
  templateUrl: './item-equivalencias-list.component.html',
  styleUrl: './item-equivalencias-list.component.scss',
})
export class ItemEquivalenciasListComponent {
  private readonly service = inject(ItemEquivalenciaService);
  private readonly fileDownload = inject(FileDownloadService);
  private readonly filterStorage = inject(FilterStorageService);
  private readonly toast = inject(ToastService);
  private readonly confirmation = inject(ConfirmationService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly i18n = inject<I18nService<AppDict>>(I18nService);

  protected readonly t = this.i18n.t;

  private readonly nav = masterNav(ITEM_EQUIVALENCIA_SEGMENT);

  protected readonly items = signal<readonly ItemEquivalencia[]>([]);
  protected readonly totalCount = signal(0);
  protected readonly isLoading = signal(false);
  protected readonly currentPage = signal(0);
  protected readonly sort = signal<readonly SortSpec[]>([]);
  protected readonly selectedRows = signal<readonly ItemEquivalencia[]>([]);
  protected readonly activeFilters = signal<readonly FilterCondition[]>(
    this.filterStorage.read(ITEM_EQUIVALENCIAS_FILTERS_STORAGE_KEY),
  );
  protected readonly filtersVisible = signal(false);
  /** Fila del modal a enfocar al abrirlo desde una píldora; `null` desde el botón. */
  protected readonly filterFocusRow = signal<number | null>(null);

  protected readonly isExportingExcel = signal(false);

  protected readonly exampleConfig = {
    mode: 'enabled' as const,
    endpoint: `${ITEM_EQUIVALENCIA_ENDPOINT}importar-ejemplo/`,
  };

  /** Estado del diálogo de importación (visibilidad, progreso y errores). */
  protected readonly importar = importState({
    upload: (file) => this.service.importar(file),
    onImported: () => {
      this.currentPage.set(0);
      this.loadList();
    },
  });

  protected readonly hasSelection = computed(() => this.selectedRows().length > 0);

  protected readonly breadcrumbItems = computed<readonly BreadcrumbItem[]>(() =>
    this.nav.crumbs(this.t().entities.itemEquivalencia.name),
  );

  protected readonly columns = ITEM_EQUIVALENCIAS_COLUMNS;
  protected readonly filterFields = ITEM_EQUIVALENCIAS_FILTER_FIELDS;
  protected readonly acciones = masterActions(MODELO.general.itemEquivalencia, {
    row: ITEM_EQUIVALENCIAS_ROW_ACTIONS,
    primary: ITEM_EQUIVALENCIAS_PRIMARY_ACTION,
    trailing: ITEM_EQUIVALENCIAS_TRAILING_ACTIONS,
  });

  constructor() {
    this.loadList();
  }

  protected onPageChange(event: PageChangeEvent): void {
    this.currentPage.set(event.page);
    this.loadList();
  }

  protected onSortChange(sort: readonly SortSpec[]): void {
    this.sort.set(sort);
    this.currentPage.set(0);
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
    this.filterStorage.write(ITEM_EQUIVALENCIAS_FILTERS_STORAGE_KEY, filters);
    this.currentPage.set(0);
    this.loadList();
  }

  protected clearFilters(): void {
    this.activeFilters.set([]);
    this.filterStorage.clear(ITEM_EQUIVALENCIAS_FILTERS_STORAGE_KEY);
    this.currentPage.set(0);
    this.loadList();
  }

  protected onSelectionChange(rows: unknown[]): void {
    this.selectedRows.set(rows as ItemEquivalencia[]);
  }

  protected onRowAction(event: RowActionInvokedEvent): void {
    const equivalencia = event.row as ItemEquivalencia;
    switch (event.actionId) {
      case 'view':
        this.nav.ir('detalle', equivalencia.id);
        break;
      case 'edit':
        this.nav.ir('editar', equivalencia.id);
        break;
      case 'delete':
        this.confirmRemove([equivalencia.id]);
        break;
    }
  }

  protected onToolbarAction(actionId: string): void {
    switch (actionId) {
      case 'new':
        this.nav.ir('nuevo');
        break;
      case 'import':
        this.importar.open();
        break;
      case 'export-excel':
        this.exportExcel();
        break;
    }
  }

  protected removeSelected(): void {
    const ids = this.selectedRows().map((e) => e.id);
    if (ids.length === 0) return;
    this.confirmRemove(ids);
  }

  private exportExcel(): void {
    if (this.isExportingExcel()) return;
    this.isExportingExcel.set(true);
    this.fileDownload
      .download(`${ITEM_EQUIVALENCIA_ENDPOINT}excel/`, {
        method: 'POST',
        body: {
          filtros: buildFiltros(this.activeFilters()),
          ordenamientos: buildOrdenamientos(this.sort()),
        },
        fallbackFilename: 'equivalencias_items.xlsx',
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
      sort: this.sort(),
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

  private confirmRemove(ids: readonly number[]): void {
    this.confirmation.confirm({
      header: this.t().common.confirms.deleteHeader,
      message: this.t().common.confirms.deleteMessage,
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: this.t().common.actions.delete,
      rejectLabel: this.t().common.actions.cancel,
      acceptButtonStyleClass: 'p-button-danger',
      accept: () => this.executeRemove(ids),
    });
  }

  private executeRemove(ids: readonly number[]): void {
    this.service
      .remove(ids)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.toast.success(
            this.t().common.toasts.deleteSuccess.title,
            this.t().common.toasts.deleteSuccess.desc,
          );
          this.selectedRows.set([]);
          this.loadList();
        },
        error: (err: unknown) => {
          this.toast.error(
            this.t().common.toasts.deleteError.title,
            extractErrorMessage(err, this.t().common.toasts.deleteError.desc),
          );
        },
      });
  }
}
