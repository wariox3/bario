import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { ConfirmationService } from 'primeng/api';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { finalize } from 'rxjs';
import {
  FilterStorageService,
  I18nService,
  TenantService,
  ToastService,
  extractErrorMessage,
  quickSearchCondition,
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
import type { AppDict } from '@erp/i18n';
import type { GrupoSeguridad } from '../../grupo.model';
import { SeguridadGruposService } from '../../grupos.service';
import {
  SEGURIDAD_GRUPOS_COLUMNS,
  SEGURIDAD_GRUPOS_DEFAULT_SORT,
  SEGURIDAD_GRUPOS_FILTER_FIELDS,
  SEGURIDAD_GRUPOS_FILTERS_STORAGE_KEY,
  SEGURIDAD_GRUPOS_PATH,
  SEGURIDAD_GRUPOS_PRIMARY_ACTION,
  SEGURIDAD_GRUPOS_QUICK_SEARCH_FIELD,
  SEGURIDAD_GRUPOS_ROW_ACTIONS,
} from '../../grupos.constants';

/**
 * Listado de grupos de seguridad (`/t/:slug/seguridad/grupos`).
 *
 * Lista estándar del ERP. Sin `masterActions`: Seguridad solo la ven los
 * administradores del contenedor (igual que Usuarios), así que las acciones no
 * se filtran por permisos de modelo.
 */
@Component({
  selector: 'app-seguridad-grupos-list',
  standalone: true,
  imports: [
    ListShellComponent,
    DataTableComponent,
    DataToolbarComponent,
    DataFilterModalComponent,
    ConfirmDialogModule,
  ],
  providers: [ConfirmationService],
  templateUrl: './grupos-list.component.html',
  host: { class: 'flex min-h-0 flex-1 flex-col' },
})
export class SeguridadGruposListComponent {
  private readonly service = inject(SeguridadGruposService);
  private readonly filterStorage = inject(FilterStorageService);
  private readonly tenant = inject(TenantService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  private readonly confirmation = inject(ConfirmationService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly i18n = inject<I18nService<AppDict>>(I18nService);

  protected readonly t = this.i18n.t;

  protected readonly columns = SEGURIDAD_GRUPOS_COLUMNS;
  protected readonly filterFields = SEGURIDAD_GRUPOS_FILTER_FIELDS;
  protected readonly rowActions = SEGURIDAD_GRUPOS_ROW_ACTIONS;
  protected readonly primaryAction = SEGURIDAD_GRUPOS_PRIMARY_ACTION;

  protected readonly items = signal<readonly GrupoSeguridad[]>([]);
  protected readonly totalCount = signal(0);
  protected readonly isLoading = signal(false);
  protected readonly currentPage = signal(0);
  protected readonly sort = signal<readonly SortSpec[]>(SEGURIDAD_GRUPOS_DEFAULT_SORT);
  protected readonly selectedRows = signal<readonly GrupoSeguridad[]>([]);
  protected readonly searchValue = signal('');
  protected readonly activeFilters = signal<readonly FilterCondition[]>(
    this.filterStorage.read(SEGURIDAD_GRUPOS_FILTERS_STORAGE_KEY),
  );
  protected readonly filtersVisible = signal(false);
  /** Fila del modal a enfocar al abrirlo desde una píldora; `null` desde el botón. */
  protected readonly filterFocusRow = signal<number | null>(null);

  protected readonly hasSelection = computed(() => this.selectedRows().length > 0);

  protected readonly breadcrumbItems = computed<readonly BreadcrumbItem[]>(() => {
    const slug = this.tenant.currentSlug();
    return [
      { label: this.t().seguridad.title, routerLink: slug ? ['/t', slug, 'seguridad'] : undefined },
      { label: this.t().seguridad.menu.grupos },
    ];
  });

  constructor() {
    this.loadList();
  }

  protected onSearch(term: string): void {
    this.searchValue.set(term);
    this.currentPage.set(0);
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
    this.filterStorage.write(SEGURIDAD_GRUPOS_FILTERS_STORAGE_KEY, filters);
    this.currentPage.set(0);
    this.loadList();
  }

  protected clearFilters(): void {
    this.activeFilters.set([]);
    this.filterStorage.clear(SEGURIDAD_GRUPOS_FILTERS_STORAGE_KEY);
    this.currentPage.set(0);
    this.loadList();
  }

  protected onSelectionChange(rows: unknown[]): void {
    this.selectedRows.set(rows as GrupoSeguridad[]);
  }

  protected onRowAction(event: RowActionInvokedEvent): void {
    const grupo = event.row as GrupoSeguridad;
    switch (event.actionId) {
      case 'view':
        this.navigateTo('detalle', grupo.id);
        break;
      case 'edit':
        this.navigateTo('editar', grupo.id);
        break;
      case 'delete':
        this.confirmRemove([grupo.id]);
        break;
    }
  }

  protected onToolbarAction(actionId: string): void {
    if (actionId === 'new') this.navigateTo('nuevo');
  }

  protected removeSelected(): void {
    const ids = this.selectedRows().map((g) => g.id);
    if (ids.length > 0) this.confirmRemove(ids);
  }

  private loadList(): void {
    const search = quickSearchCondition(SEGURIDAD_GRUPOS_QUICK_SEARCH_FIELD, this.searchValue());
    const filters = search ? [...this.activeFilters(), search] : this.activeFilters();
    const query: ListQuery = { filters, sort: this.sort(), page: this.currentPage() };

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
        // El interceptor avisa red, 403, 404 y 5xx; la validación (un filtro que el
        // backend no declara responde 400) la avisa la pantalla.
        error: (err: unknown) => {
          this.items.set([]);
          this.totalCount.set(0);
          if (err instanceof HttpErrorResponse && (err.status === 400 || err.status === 422)) {
            this.toast.error(
              this.t().common.toasts.loadError.title,
              extractErrorMessage(err, this.t().common.toasts.loadError.desc),
            );
          }
        },
      });
  }

  private confirmRemove(ids: readonly number[]): void {
    this.confirmation.confirm({
      header: this.t().common.confirms.deleteHeader,
      message: this.t().seguridad.grupos.confirms.delete,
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
          // Con varios ids, alguno pudo haberse borrado antes del error.
          this.loadList();
        },
      });
  }

  private navigateTo(...subPath: (string | number)[]): void {
    const slug = this.tenant.currentSlug();
    if (!slug) return;
    void this.router.navigate(['/t', slug, ...SEGURIDAD_GRUPOS_PATH, ...subPath]);
  }
}
