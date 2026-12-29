import { CommonModule } from '@angular/common';
import {
  Component,
  DestroyRef,
  computed,
  effect,
  inject,
  input,
  signal,
  untracked,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ConfirmationService } from 'primeng/api';
import { finalize } from 'rxjs';
import {
  FilterStorageService,
  I18nService,
  extractErrorMessage,
  TenantService,
  ToastService,
  type ColumnDef,
  type FilterCondition,
  type ListQuery,
  type SortSpec,
} from '@reddoc/core';
import { ChunkNoCargaComponent } from '@reddoc/ui';
import {
  DataFilterModalComponent,
  DataTableComponent,
  DataToolbarComponent,
  ListShellComponent,
} from '@reddoc/feature-base';
import type {
  BreadcrumbItem,
  PageChangeEvent,
  RowAction,
  RowActionInvokedEvent,
  ToolbarAction,
} from '@reddoc/feature-base';
import { ENTITY_ACTION_STRATEGY } from '../../actions/entity-action.token';
import type { EntityActionStrategy } from '../../actions/entity-action-strategy';
import {
  type DocumentEntityConfig,
  type EditableRowContext,
  ENTITY_DATA_GATEWAY,
} from '@reddoc/core';
import { MissingModuleContextError } from '../../errors/config.errors';
import { ModuleNavigationStore } from '../../module-navigation.store';
import { buildEntityStorageKey } from '../../storage/build-entity-storage-key';
import { DocumentoAfectacionModalComponent } from '../documento-afectacion-modal/documento-afectacion-modal.component';
import { ImportDialogComponent } from '../../../components/import-dialog/import-dialog.component';
import type { ExampleConfig } from '../../../components/import-dialog/import-dialog.types';
import { importState } from '../../../components/import-dialog/import-state';

/**
 * Acción de la celda `id` cuando el documento declara `canViewAfectacion`. Sale
 * por `rowActionInvoked`, como las acciones de fila.
 */
const AFECTACION_ACTION_ID = 'afectacion';

/** "Importar" del dropdown "Acciones" — derivada de `capabilities.canImportExcel`. */
const IMPORT_ACTION: ToolbarAction = {
  id: 'import',
  labelKey: 'common.actions.import',
  iconClass: 'pi pi-upload',
};

/** Acción primaria "Nuevo" del toolbar — derivada de `capabilities.canCreate`. */
const NEW_ACTION: ToolbarAction = {
  id: 'new',
  labelKey: 'common.actions.new',
  iconClass: 'pi pi-plus',
};

/**
 * Componente base de listado para **documentos transaccionales** del framework
 * configuracional (camino A — ver docs/architecture).
 *
 * Recibe el `DocumentEntityConfig` por input (resuelto por `activeDocumentResolver`)
 * y compone `<lib-data-table>` con columnas, filtros y capacidades derivadas
 * del config.
 *
 * Responsabilidades:
 *  - Cargar datos paginados desde `EntityDataGateway`.
 *  - Restaurar filtros del usuario desde `FilterStorageService`
 *    (clave versionada por `entity.schemaVersion`).
 *  - Mostrar acciones de toolbar y de fila según `capabilities`.
 *  - Navegar a las rutas `new` / `edit` / `detail` del documento.
 *
 * Lo que NO hace:
 *  - HTTP directo (delega en `ENTITY_DATA_GATEWAY` — DIP).
 *  - Conocer el módulo activo desde el URL (lee el `ModuleNavigationStore`).
 *  - Renderizar el form ni el detalle.
 */
@Component({
  selector: 'app-base-document-list',
  standalone: true,
  imports: [
    CommonModule,
    ConfirmDialogModule,
    ListShellComponent,
    DataTableComponent,
    DataToolbarComponent,
    DataFilterModalComponent,
    DocumentoAfectacionModalComponent,
    ImportDialogComponent,
    ChunkNoCargaComponent,
  ],
  providers: [ConfirmationService],
  templateUrl: './base-document-list.component.html',
  styleUrl: './base-document-list.component.scss',
})
export class BaseDocumentListComponent {
  // ── Colaboradores inyectados ──────────────────────────────────────────────
  private readonly gateway = inject(ENTITY_DATA_GATEWAY);
  private readonly filterStorage = inject(FilterStorageService);
  private readonly navigation = inject(ModuleNavigationStore);
  private readonly tenant = inject(TenantService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  private readonly confirmation = inject(ConfirmationService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly i18n = inject<I18nService<unknown>>(I18nService);

  /**
   * Strategies de acciones extra registrados en `ENTITY_ACTION_STRATEGY`.
   * `optional` para no romper contextos sin acciones registradas (tests, otras apps).
   */
  private readonly actionStrategies = inject(ENTITY_ACTION_STRATEGY, { optional: true }) ?? [];

  // ── Inputs ────────────────────────────────────────────────────────────────
  /** Documento activo inyectado por `activeDocumentResolver` vía router binding. */
  readonly document = input.required<DocumentEntityConfig>();

  // ── Estado interno ────────────────────────────────────────────────────────
  protected readonly items = signal<readonly unknown[]>([]);
  protected readonly totalCount = signal(0);
  protected readonly isLoading = signal(false);
  protected readonly currentPage = signal(0);
  protected readonly sort = signal<readonly SortSpec[]>([]);
  protected readonly selectedRows = signal<readonly unknown[]>([]);
  protected readonly activeFilters = signal<readonly FilterCondition[]>([]);
  protected readonly filtersVisible = signal(false);
  /** Fila del modal a enfocar al abrirlo desde una píldora; `null` desde el botón. */
  protected readonly filterFocusRow = signal<number | null>(null);
  /** Modal de afectación (solo documentos con `canViewAfectacion`). */
  protected readonly afectacionVisible = signal(false);
  protected readonly afectacionDocumentoId = signal<number | null>(null);
  /** Diálogo de importación (solo documentos con `canImportExcel`). */
  protected readonly importar = importState({
    upload: (file) => this.gateway.importarExcel(this.document(), file),
    onImported: () => this.loadList(),
  });

  // ── Derivados ─────────────────────────────────────────────────────────────
  protected readonly capabilities = computed(() => this.document().capabilities);

  /** Plantilla del diálogo de importación, según el tipo del documento. */
  protected readonly importExample = computed<ExampleConfig>(() => ({
    mode: 'enabled',
    endpoint: '/general/documento/importar-ejemplo/',
    params: { documento_tipo_id: this.document().documentTypeId },
  }));

  /**
   * Columnas del documento. Con `canViewAfectacion`, la del `id` se vuelve
   * clicable y abre la afectación: se marca aquí y no en cada `*.constants.ts`,
   * así encenderla en un documento es solo su capability.
   */
  protected readonly columns = computed<readonly ColumnDef[]>(() => {
    const columns = this.document().columns;
    if (!this.capabilities().canViewAfectacion) return columns;
    return columns.map((col) =>
      col.field === 'id'
        ? {
            ...col,
            cellAction: AFECTACION_ACTION_ID,
            cellActionLabelKey: 'documentActions.afectacion.ver',
          }
        : col,
    );
  });
  protected readonly hasSelection = computed(() => this.selectedRows().length > 0);

  /** Campos filtrables declarados por el documento (vacío ⇒ sin filtros). */
  protected readonly filterFields = computed(() => this.document().filters);
  protected readonly filtersEnabled = computed(() => this.document().filters.length > 0);

  /** Acción primaria del toolbar; solo si el documento permite crear. */
  protected readonly primaryAction = computed<ToolbarAction | null>(() =>
    this.capabilities().canCreate ? NEW_ACTION : null,
  );

  /**
   * Strategies de acción extra que este documento expone, en el orden de
   * `extraActionIds`, filtrados por su `isAvailable`. Open/Closed: el componente
   * no conoce ninguna acción concreta, solo el contrato `EntityActionStrategy`.
   */
  private readonly availableStrategies = computed<readonly EntityActionStrategy[]>(() => {
    const doc = this.document();
    return (doc.extraActionIds ?? [])
      .map((id) => this.actionStrategies.find((s) => s.id === id))
      .filter((s): s is EntityActionStrategy => s !== undefined)
      .filter((s) => s.isAvailable?.(doc) ?? true);
  });

  /**
   * Acciones extra del toolbar, repartidas según el `placement` de cada strategy:
   * las de `'button'` quedan como botones sueltos y el resto se agrupa en un
   * único dropdown "Acciones" (el toolbar lo renderiza como menú cuando el
   * `ToolbarAction` trae `children`). Orden final:
   *
   *   [botón suelto…] [Acciones ▾] │ [refresh] [Nuevo]
   *
   * Al elegir un hijo del dropdown, el toolbar emite el `id` **del hijo** → lo
   * resuelve `onToolbarAction` igual que un botón suelto. Cada grupo se omite si
   * queda vacío: un documento sin acciones no dibuja nada, y uno cuyas acciones
   * son todas `'button'` no dibuja el dropdown.
   */
  protected readonly trailingActions = computed<readonly ToolbarAction[]>(() => {
    const strategies = this.availableStrategies();
    const standalone = strategies
      .filter((s) => s.placement === 'button')
      .map((s) => s.toolbarAction);
    const children = [
      ...(this.capabilities().canImportExcel ? [IMPORT_ACTION] : []),
      ...strategies.filter((s) => (s.placement ?? 'menu') === 'menu').map((s) => s.toolbarAction),
    ];

    if (children.length === 0) return standalone;
    return [
      ...standalone,
      {
        id: 'actions',
        labelKey: 'common.actions.actions',
        iconClass: '',
        children,
      },
    ];
  });

  /**
   * Acciones de `placement: 'selection'`: el toolbar las pinta en rojo junto a
   * "Eliminar" y solo mientras haya filas marcadas.
   */
  protected readonly selectionActions = computed<readonly ToolbarAction[]>(() =>
    this.availableStrategies()
      .filter((s) => s.placement === 'selection')
      .map((s) => s.toolbarAction),
  );

  /**
   * El toolbar solo se monta si aporta algo: crear, filtrar, eliminar o alguna
   * acción extra. Un documento solo-lista (todas las capabilities en `false`, sin
   * filtros ni acciones) no lo muestra — queda card + tabla, sin barra vacía.
   */
  protected readonly showToolbar = computed(
    () =>
      this.capabilities().canCreate ||
      this.filtersEnabled() ||
      this.capabilities().canDelete ||
      this.trailingActions().length > 0 ||
      this.selectionActions().length > 0,
  );

  /** Clave de persistencia de filtros, versionada por `schemaVersion` del documento. */
  protected readonly storageKey = computed(() =>
    buildEntityStorageKey(this.activeModuleId(), this.document()),
  );

  /**
   * Migas: módulo activo (navegable a su home) → documento actual. El módulo
   * sale del `ModuleNavigationStore`; el documento, de su `displayNameKey`.
   */
  protected readonly breadcrumbItems = computed<readonly BreadcrumbItem[]>(() => {
    const moduleConfig = this.navigation.activeModule();
    const slug = this.tenant.currentSlug();
    const items: BreadcrumbItem[] = [];
    if (moduleConfig) {
      items.push({
        label: this.translate(moduleConfig.displayNameKey),
        routerLink: slug ? ['/t', slug, moduleConfig.id] : undefined,
      });
    }
    items.push({ label: this.translate(this.document().displayNameKey) });
    return items;
  });

  /** Acciones disponibles desde el menú de cada fila, derivadas de capabilities. */
  protected readonly rowActions = computed<readonly RowAction[]>(() => {
    const caps = this.capabilities();
    const actions: RowAction[] = [];
    if (caps.canEdit) {
      // La acción se oculta por fila según la política declarativa del
      // documento (`canEditRow`): un documento aprobado, p. ej., no se edita.
      const canEditRow = this.document().canEditRow;
      actions.push({
        id: 'edit',
        labelKey: 'common.actions.edit',
        iconClass: 'pi pi-pencil',
        inline: true,
        visibleFor: canEditRow ? (row) => canEditRow(row as EditableRowContext) : undefined,
      });
    }
    if (caps.canView) {
      actions.push({
        id: 'view',
        labelKey: 'common.actions.view',
        iconClass: 'pi pi-eye',
        inline: true,
      });
    }
    if (caps.canDelete) {
      actions.push({
        id: 'delete',
        labelKey: 'common.actions.delete',
        iconClass: 'pi pi-trash',
        severity: 'danger',
      });
    }
    return actions;
  });

  /** Id del módulo activo según el `ModuleNavigationStore`. */
  protected readonly activeModuleId = computed(() => {
    const moduleConfig = this.navigation.activeModule();
    if (!moduleConfig) throw new MissingModuleContextError();
    return moduleConfig.id;
  });

  constructor() {
    // Cuando cambia el documento (navegación entre documentos del mismo módulo),
    // restauramos los filtros guardados y recargamos la lista.
    //
    // El `effect` debe reaccionar SOLO al cambio de documento/módulo (`storageKey`).
    // El cuerpo va en `untracked` porque `loadList()` lee `currentPage`/`sort`/
    // `activeFilters`: sin `untracked`, esas señales se volverían
    // dependencias y cada cambio de página re-dispararía el effect, que resetea
    // `currentPage` a 0 → la paginación rebotaría siempre a la primera página.
    effect(() => {
      const key = this.storageKey();
      untracked(() => {
        this.activeFilters.set(this.filterStorage.read(key));
        this.selectedRows.set([]);
        this.currentPage.set(0);
        this.loadList();
      });
    });
  }

  // ── Handlers del template ─────────────────────────────────────────────────

  protected onPageChange(event: PageChangeEvent): void {
    this.currentPage.set(event.page);
    this.loadList();
  }

  /**
   * Ordenamiento multi-columna emitido por los headers de la tabla. Vuelve a la
   * primera página porque el orden cambia el conjunto visible.
   */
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

  /**
   * Filtros confirmados desde el modal. Se persisten en localStorage (clave
   * versionada por documento) para que sobrevivan a recargas.
   */
  protected onFiltersApply(filters: readonly FilterCondition[]): void {
    this.activeFilters.set(filters);
    this.filterStorage.write(this.storageKey(), filters);
    this.currentPage.set(0);
    this.loadList();
  }

  protected clearFilters(): void {
    this.activeFilters.set([]);
    this.filterStorage.clear(this.storageKey());
    this.currentPage.set(0);
    this.loadList();
  }

  protected onToolbarAction(actionId: string): void {
    if (actionId === 'new') {
      this.navigateToNew();
      return;
    }
    if (actionId === IMPORT_ACTION.id) {
      this.importar.open();
      return;
    }
    // Acciones extra: delega en su strategy sin conocer su modal ni su endpoint.
    const strategy = this.availableStrategies().find((s) => s.id === actionId);
    strategy
      ?.execute({
        document: this.document(),
        query: this.currentQuery(),
        selectedIds: this.currentSelectedIds(),
        totalCount: this.totalCount(),
        reload: () => this.loadList(),
        clearSelection: () => this.selectedRows.set([]),
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe();
  }

  protected onSelectionChange(rows: unknown[]): void {
    this.selectedRows.set(rows);
  }

  protected onRowAction(event: RowActionInvokedEvent): void {
    const id = this.extractId(event.row);
    if (id === null) return;
    switch (event.actionId) {
      case 'view':
        this.navigateToDetail(id);
        break;
      case 'edit':
        this.navigateToEdit(id);
        break;
      case 'delete':
        this.confirmRemove([id]);
        break;
      case AFECTACION_ACTION_ID:
        this.openAfectacion(id);
        break;
    }
  }

  private openAfectacion(id: string | number): void {
    const documentoId = Number(id);
    if (!Number.isFinite(documentoId)) return;
    this.afectacionDocumentoId.set(documentoId);
    this.afectacionVisible.set(true);
  }

  protected navigateToNew(): void {
    this.router.navigate(this.buildRouteCommands(this.document().routes.new));
  }

  protected removeSelected(): void {
    const ids = this.currentSelectedIds();
    if (ids.length === 0) return;
    this.confirmRemove(ids);
  }

  /** Resuelve una clave i18n con notación de punto. */
  protected translate(key: string): string {
    const dict = this.i18n.t();
    const parts = key.split('.');
    let current: unknown = dict;
    for (const part of parts) {
      if (current === null || typeof current !== 'object') return key;
      current = (current as Record<string, unknown>)[part];
    }
    return typeof current === 'string' ? current : key;
  }

  // ── Internos ──────────────────────────────────────────────────────────────

  /** Ids de las filas seleccionadas; alimenta las acciones masivas del toolbar. */
  private currentSelectedIds(): readonly (string | number)[] {
    return this.selectedRows()
      .map((row) => this.extractId(row))
      .filter((id): id is string | number => id !== null);
  }

  /** Query activo (filtros/orden/paginación) que comparten `loadList` y las acciones. */
  private currentQuery(): ListQuery {
    return {
      filters: this.activeFilters(),
      sort: this.sort(),
      page: this.currentPage(),
    };
  }

  private loadList(): void {
    this.isLoading.set(true);
    this.gateway
      .list(this.document(), this.currentQuery())
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.isLoading.set(false)),
      )
      .subscribe({
        next: (response) => {
          this.items.set(response.results);
          this.totalCount.set(response.totalCount);
        },
        error: () => {
          this.items.set([]);
          this.totalCount.set(0);
          this.toast.error(
            this.translate('common.toasts.loadError.title'),
            this.translate('common.toasts.loadError.desc'),
          );
        },
      });
  }

  private confirmRemove(ids: readonly (string | number)[]): void {
    this.confirmation.confirm({
      message: this.translate('common.confirms.deleteMessage'),
      header: this.translate('common.confirms.deleteHeader'),
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: this.translate('common.actions.delete'),
      rejectLabel: this.translate('common.actions.cancel'),
      acceptButtonStyleClass: 'p-button-danger',
      accept: () => this.executeRemove(ids),
    });
  }

  private executeRemove(ids: readonly (string | number)[]): void {
    this.gateway
      .remove(this.document(), ids)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.toast.success(
            this.translate('common.toasts.deleteSuccess.title'),
            this.translate('common.toasts.deleteSuccess.desc'),
          );
          this.selectedRows.set([]);
          this.loadList();
        },
        // El mensaje del backend explica por qué no se pudo (p. ej. documento aprobado).
        // Se recarga igual: con varios ids los DELETE van en paralelo y alguno pudo
        // haberse completado antes del que falló.
        error: (err: unknown) => {
          this.toast.error(
            this.translate('common.toasts.deleteError.title'),
            extractErrorMessage(err, this.translate('common.toasts.deleteError.desc')),
          );
          this.selectedRows.set([]);
          this.loadList();
        },
      });
  }

  private navigateToEdit(id: string | number): void {
    this.router.navigate([...this.buildRouteCommands(this.document().routes.edit), id]);
  }

  private navigateToDetail(id: string | number): void {
    this.router.navigate([...this.buildRouteCommands(this.document().routes.detail), id]);
  }

  /**
   * Construye los segmentos absolutos de ruta para navegación interna,
   * a partir de un `routePath` declarado en `document.routes`.
   *
   * `routePath = 'documento/factura-compra/list'` →
   *   ['/t', '<slug>', '<moduleId>', 'documento', 'factura-compra', 'list']
   */
  private buildRouteCommands(routePath: string): (string | number)[] {
    const slug = this.tenant.currentSlug();
    if (!slug) throw new Error('Cannot navigate without an active tenant slug.');
    return ['/t', slug, this.activeModuleId(), ...routePath.split('/').filter(Boolean)];
  }

  private extractId(row: unknown): string | number | null {
    if (row === null || typeof row !== 'object') return null;
    const candidate = (row as Record<string, unknown>)['id'];
    if (typeof candidate === 'string' || typeof candidate === 'number') {
      return candidate;
    }
    return null;
  }
}
