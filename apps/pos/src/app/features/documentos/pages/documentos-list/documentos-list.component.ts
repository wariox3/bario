import { Component, DestroyRef, type OnInit, computed, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { finalize, type Observable } from 'rxjs';
import { ConfirmationService } from 'primeng/api';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import {
  ENTITY_DATA_GATEWAY,
  FilterStorageService,
  I18nService,
  TenantService,
  ToastService,
  alcanceImpresion,
  extractBlobErrorMessage,
  extractErrorMessage,
  quickSearchCondition,
  type DocumentoListRowBase,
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
  type RowAction,
  type RowActionInvokedEvent,
} from '@reddoc/feature-base';
import type { AppDict } from '@pos/i18n';
import type { DocumentoPos } from '../../documentos.config';
import {
  ACCION_EDITAR,
  ACCION_ELIMINAR,
  ACCION_IMPRIMIR,
  ACCION_NUEVO,
  ACCION_VER,
  DOCUMENTOS_ACCIONES_TOOLBAR,
  DOCUMENTOS_BUSQUEDA_CAMPO,
} from '../../documentos.constants';

/** Fila del listado: la canónica de `documento/lista/`, más el flag electrónico. */
type FilaDocumento = DocumentoListRowBase & { readonly estado_electronico?: boolean };

/**
 * Listado de un documento de la sección Documentos (factura POS, factura POS
 * electrónica, nota de ajuste POS, devolución POS). Uno solo para los cuatro:
 * qué documento es llega por el `data.documento` de la ruta.
 *
 * Búsqueda por cliente, filtros recordados en el dispositivo, ver la ficha, crear
 * y editar las facturas (las no aprobadas), imprimir (uno, un PDF o un ZIP con lo
 * que se ve), Excel y eliminar los que no están aprobados.
 * Qué se imprime lo decide `alcanceImpresion`, la misma regla que el ERP: lo
 * marcado, o lo filtrado, o nada.
 *
 * Todo va por `ENTITY_DATA_GATEWAY` con el `DocumentEntityConfig` del documento,
 * igual que en el ERP.
 */
@Component({
  selector: 'app-documentos-list',
  standalone: true,
  host: { class: 'flex min-h-0 flex-1 flex-col' },
  imports: [
    ListShellComponent,
    DataTableComponent,
    DataToolbarComponent,
    DataFilterModalComponent,
    ConfirmDialogModule,
  ],
  providers: [ConfirmationService],
  templateUrl: './documentos-list.component.html',
})
export class DocumentosListComponent implements OnInit {
  private readonly gateway = inject(ENTITY_DATA_GATEWAY);
  private readonly tenant = inject(TenantService);
  private readonly router = inject(Router);
  private readonly filterStorage = inject(FilterStorageService);
  private readonly toast = inject(ToastService);
  private readonly confirmation = inject(ConfirmationService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly i18n = inject<I18nService<AppDict>>(I18nService);

  /** El documento del listado, desde el `data` de la ruta. */
  readonly documento = input.required<DocumentoPos>();

  protected readonly t = this.i18n.t;
  private readonly config = computed(() => this.documento().config);
  protected readonly titulo = computed(() => this.t().layout.nav[this.documento().navKey]);
  protected readonly columns = computed(() => this.config().columns);
  protected readonly filterFields = computed(() => this.config().filters);
  protected readonly breadcrumbItems = computed<readonly BreadcrumbItem[]>(() => [
    { label: this.t().layout.secciones.documentos },
    { label: this.titulo() },
  ]);

  /**
   * Las facturas se crean y editan desde aquí, con su formulario. Las notas nacen
   * devolviendo una factura desde su ficha.
   */
  private readonly conFormulario = computed(() => this.config().referencia == null);

  protected readonly accionNuevo = computed(() => (this.conFormulario() ? ACCION_NUEVO : null));

  /** Editar y eliminar solo se ofrecen en los que no están aprobados. */
  protected readonly rowActions = computed<readonly RowAction[]>(() => {
    const puedeEliminar = this.config().canEditRow;
    const soloNoAprobados = puedeEliminar
      ? (row: unknown) => puedeEliminar(row as FilaDocumento)
      : undefined;
    return [
      ...(this.conFormulario() ? [{ ...ACCION_EDITAR, visibleFor: soloNoAprobados }] : []),
      ACCION_VER,
      ACCION_IMPRIMIR,
      { ...ACCION_ELIMINAR, visibleFor: soloNoAprobados },
    ];
  });
  protected readonly toolbarActions = DOCUMENTOS_ACCIONES_TOOLBAR;

  protected readonly items = signal<readonly FilaDocumento[]>([]);
  protected readonly totalCount = signal(0);
  protected readonly isLoading = signal(false);
  protected readonly currentPage = signal(0);
  /** Vacío = el orden por defecto del documento, que aplica el gateway. */
  protected readonly sort = signal<readonly SortSpec[]>([]);
  protected readonly searchValue = signal('');
  protected readonly activeFilters = signal<readonly FilterCondition[]>([]);
  protected readonly filtersVisible = signal(false);
  /** Fila del modal a enfocar al abrirlo desde una píldora; `null` desde el botón. */
  protected readonly filterFocusRow = signal<number | null>(null);
  protected readonly selectedRows = signal<readonly FilaDocumento[]>([]);
  /** Evita lanzar dos descargas si se clickea repetido antes de terminar. */
  private descargando = false;

  ngOnInit(): void {
    this.activeFilters.set(this.filterStorage.read(this.documento().filtrosStorageKey));
    this.cargar();
  }

  protected onSearch(valor: string): void {
    this.searchValue.set(valor);
    this.currentPage.set(0);
    this.cargar();
  }

  protected onPageChange(event: PageChangeEvent): void {
    this.currentPage.set(event.page);
    this.cargar();
  }

  protected onSortChange(sort: readonly SortSpec[]): void {
    this.sort.set(sort);
    this.currentPage.set(0);
    this.cargar();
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
    this.filterStorage.write(this.documento().filtrosStorageKey, filters);
    this.currentPage.set(0);
    this.cargar();
  }

  protected clearFilters(): void {
    this.activeFilters.set([]);
    this.filterStorage.clear(this.documento().filtrosStorageKey);
    this.currentPage.set(0);
    this.cargar();
  }

  protected onSelectionChange(rows: unknown[]): void {
    this.selectedRows.set(rows as FilaDocumento[]);
  }

  protected onRowAction(event: RowActionInvokedEvent): void {
    const fila = event.row as FilaDocumento;
    switch (event.actionId) {
      case 'ver':
        this.irA(this.config().routes.detail, fila.id);
        break;
      case 'editar':
        this.irA(this.config().routes.edit, fila.id);
        break;
      case 'imprimir':
        this.descargar(
          () => this.gateway.imprimir(this.config(), fila.id),
          () => this.t().documentos.toasts.imprimirError,
        );
        break;
      case 'eliminar':
        this.confirmarEliminar([fila.id]);
        break;
    }
  }

  private irA(ruta: string, id?: number): void {
    const slug = this.tenant.currentSlug();
    if (!slug) return;
    void this.router.navigate(['/t', slug, ...ruta.split('/'), ...(id != null ? [id] : [])]);
  }

  protected eliminarSeleccionados(): void {
    this.confirmarEliminar(this.selectedRows().map((fila) => fila.id));
  }

  protected onToolbarAction(actionId: string): void {
    const config = this.config();
    switch (actionId) {
      case 'nuevo':
        this.irA(config.routes.new);
        break;
      case 'imprimir-lista':
        this.imprimir((q) => this.gateway.imprimirLista(config, q));
        break;
      case 'imprimir-zip':
        this.imprimir((q) => this.gateway.imprimirZip(config, q));
        break;
      case 'export-excel':
        this.descargar(
          () => this.gateway.exportExcel(config, this.query()),
          () => this.t().common.toasts.exportError,
        );
        break;
    }
  }

  /** La búsqueda rápida cuenta como filtro: acota lo que se ve igual que uno. */
  private query(): ListQuery {
    const busqueda = quickSearchCondition(DOCUMENTOS_BUSQUEDA_CAMPO, this.searchValue());
    return {
      filters: busqueda ? [...this.activeFilters(), busqueda] : this.activeFilters(),
      sort: this.sort(),
      page: this.currentPage(),
    };
  }

  private imprimir(pedir: (query: ListQuery) => Observable<void>): void {
    const tx = this.t().documentos;
    const ids = this.selectedRows().map((fila) => fila.id);
    const alcance = alcanceImpresion(this.query(), ids, this.totalCount());
    if (alcance.tipo === 'sin-criterio') {
      this.toast.warn(tx.toasts.sinCriterio.title, tx.toasts.sinCriterio.desc);
      return;
    }
    if (alcance.tipo === 'vacio') {
      this.toast.warn(tx.toasts.vacio.title, tx.toasts.vacio.desc);
      return;
    }
    const lanzar = () => {
      this.toast.info(tx.toasts.generando.title, tx.toasts.generando.desc);
      this.descargar(
        () => pedir(alcance.query),
        () => tx.toasts.imprimirError,
      );
    };
    if (!alcance.confirmar) {
      lanzar();
      return;
    }
    const c = tx.confirmarImpresion;
    this.confirmation.confirm({
      header: c.header,
      message: c.message.replace('{n}', alcance.cantidad.toLocaleString('es-CO')),
      icon: 'pi pi-print',
      acceptLabel: c.accept,
      rejectLabel: c.reject,
      rejectButtonProps: { severity: 'secondary', outlined: true },
      accept: lanzar,
    });
  }

  /**
   * Descarga sin toast del interceptor: el aviso de error lleva el mensaje que
   * manda el backend dentro del blob.
   */
  private descargar(
    pedir: () => Observable<void>,
    textoError: () => { readonly title: string; readonly desc: string },
  ): void {
    if (this.descargando) return;
    this.descargando = true;
    pedir()
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => (this.descargando = false)),
      )
      .subscribe({
        error: (err: unknown) => {
          const tx = textoError();
          void extractBlobErrorMessage(err, tx.desc).then((mensaje) =>
            this.toast.error(tx.title, mensaje),
          );
        },
      });
  }

  private confirmarEliminar(ids: readonly number[]): void {
    const tx = this.t().common;
    this.confirmation.confirm({
      header: tx.confirms.deleteHeader,
      message: tx.confirms.deleteMessage,
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: tx.actions.delete,
      rejectLabel: tx.actions.cancel,
      acceptButtonProps: { severity: 'danger' },
      rejectButtonProps: { severity: 'secondary', outlined: true },
      accept: () => this.eliminar(ids),
    });
  }

  /**
   * El gateway borra sin toast del interceptor: el aviso de error es este, con el
   * motivo del backend (p. ej. documento aprobado). Se recarga igual al fallar:
   * con varios ids los DELETE van en paralelo y alguno pudo completarse.
   */
  private eliminar(ids: readonly number[]): void {
    const tx = this.t().common.toasts;
    this.gateway
      .remove(this.config(), ids)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.toast.success(tx.deleteSuccess.title, tx.deleteSuccess.desc);
          this.cargar();
        },
        error: (err: unknown) => {
          this.toast.error(tx.deleteError.title, extractErrorMessage(err, tx.deleteError.desc));
          this.cargar();
        },
      });
  }

  protected cargar(): void {
    const query = this.query();
    this.selectedRows.set([]);
    this.isLoading.set(true);
    this.gateway
      .list(this.config(), query)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.isLoading.set(false)),
      )
      .subscribe({
        next: (respuesta) => {
          this.items.set(respuesta.results as FilaDocumento[]);
          this.totalCount.set(respuesta.totalCount);
        },
        error: () => {
          this.items.set([]);
          this.totalCount.set(0);
          const tx = this.t().common.toasts.loadError;
          this.toast.error(tx.title, tx.desc);
        },
      });
  }
}
