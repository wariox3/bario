import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ConfirmationService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { DatePickerModule } from 'primeng/datepicker';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { catchError, finalize, of, switchMap } from 'rxjs';
import {
  FilterStorageService,
  I18nService,
  TenantService,
  ToastService,
  fromIsoDate,
  toIsoDate,
  type FilterCondition,
  type SortSpec,
} from '@reddoc/core';
import {
  DataTableComponent,
  ListShellComponent,
  type BreadcrumbItem,
  type PageChangeEvent,
  type RowActionInvokedEvent,
} from '@reddoc/feature-base';
import { MascaraFechaDirective } from '@reddoc/ui';
import { ActiveModuleStore, currentModuleId, resolveModuleName } from '@erp/core/erp-modules';
import type { AppDict } from '@erp/i18n';
import {
  ACCIONES_RECEPCION_ROW,
  buscarAccionRecepcion,
  type AccionDirecta,
} from '../../documento-recibido.acciones';
import {
  RegistrarEventoDialogComponent,
  type EventoRegistrado,
} from '../../components/registrar-evento-dialog/registrar-evento-dialog.component';
import type { EventoRadianCodigo } from '../../evento-radian.model';
import { CargarDocumentoDialogComponent } from '../../components/cargar-documento-dialog/cargar-documento-dialog.component';
import {
  COLUMNS,
  DOCUMENTOS_RECIBIDOS_FILTERS_STORAGE_KEY,
  ESTADOS_RECEPCION,
  ROW_ACTIONS,
  ROW_ACTION_DETALLE,
  TIPOS,
} from '../../documento-recibido.constants';
import {
  toDocumentoRecibidoRow,
  type DocumentoRecibido,
  type DocumentoRecibidoOrden,
  type DocumentoRecibidoQuery,
  type DocumentoRecibidoRow,
  type DocumentoRecibidoTipo,
  type EstadoRecepcionFiltro,
} from '../../documento-recibido.model';
import { DocumentoRecibidoService } from '../../documento-recibido.service';

const PAGE_SIZE = 25;
/** Orden del backend cuando no se pide otro: los más recientes primero. */
const DEFAULT_SORT: readonly SortSpec[] = [{ field: 'fecha_emision', direction: 'desc' }];

/** Estado de la barra al entrar sin nada guardado, y al que vuelve Limpiar. */
const FILTROS_INICIALES: FiltrosRecepcion = {
  busqueda: '',
  tipo: null,
  estadoRecepcion: 'no',
  desde: null,
  hasta: null,
};

/** Filtros que viajan al backend; la barra los edita en borrador hasta pulsar Filtrar. */
interface FiltrosRecepcion {
  readonly busqueda: string;
  readonly tipo: DocumentoRecibidoTipo | null;
  readonly estadoRecepcion: EstadoRecepcionFiltro;
  readonly desde: Date | null;
  readonly hasta: Date | null;
}

/**
 * Documentos recibidos (Compra › Recepción): la bandeja de lo que los
 * proveedores mandan al buzón del emisor en RedEDoc.
 *
 * Los filtros van a la vista en la barra —búsqueda, tipo y rango de emisión—
 * porque el endpoint no habla `campo__operador` sino parámetros propios. Se
 * editan en borrador y solo viajan al pulsar **Filtrar**.
 * Arranca en los documentos sin recepción y sin fechas: vacías no viajan y el
 * backend decide el rango. Lo aplicado con Filtrar se guarda en `localStorage`
 * (por tenant) y es lo que se encuentra al volver. A la derecha,
 * **Cargar archivo** para lo que no llegó por correo.
 *
 * Desde Correos se llega con `?correo=&desde=&hasta=`: los documentos que salieron
 * de ese correo, con un chip para quitar el filtro y volver a la bandeja.
 */
@Component({
  selector: 'app-documentos-recibidos-list',
  standalone: true,
  imports: [
    FormsModule,
    ButtonModule,
    ConfirmDialogModule,
    DatePickerModule,
    IconFieldModule,
    InputIconModule,
    InputTextModule,
    SelectModule,
    MascaraFechaDirective,
    ListShellComponent,
    DataTableComponent,
    CargarDocumentoDialogComponent,
    RegistrarEventoDialogComponent,
  ],
  providers: [ConfirmationService],
  templateUrl: './documentos-recibidos-list.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DocumentosRecibidosListComponent {
  private readonly service = inject(DocumentoRecibidoService);
  private readonly tenant = inject(TenantService);
  private readonly toast = inject(ToastService);
  private readonly filterStorage = inject(FilterStorageService);
  private readonly confirmation = inject(ConfirmationService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly activeModule = inject(ActiveModuleStore);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  protected readonly t = inject<I18nService<AppDict>>(I18nService).t;

  protected readonly columns = COLUMNS;
  /** Ver detalle (en línea) y, en el menú, las acciones que el estado de cada fila habilite. */
  protected readonly rowActions = [...ROW_ACTIONS, ...ACCIONES_RECEPCION_ROW];

  // ── Filtros ───────────────────────────────────────────────────────────────
  // Borrador de la barra: no dispara peticiones hasta `filtrar()`.
  protected readonly busquedaInput = signal(FILTROS_INICIALES.busqueda);
  protected readonly tipo = signal(FILTROS_INICIALES.tipo);
  protected readonly estadoRecepcion = signal(FILTROS_INICIALES.estadoRecepcion);
  protected readonly desde = signal(FILTROS_INICIALES.desde);
  protected readonly hasta = signal(FILTROS_INICIALES.hasta);
  /** Lo que viaja al backend: la foto del borrador al pulsar Filtrar. */
  private readonly filtros = signal<FiltrosRecepcion>(this.borrador());
  /** Limpiar solo aparece si lo aplicado difiere del estado inicial. */
  protected readonly hayFiltros = computed(() => {
    const f = this.filtros();
    return (
      f.busqueda.trim() !== FILTROS_INICIALES.busqueda ||
      f.tipo !== FILTROS_INICIALES.tipo ||
      f.estadoRecepcion !== FILTROS_INICIALES.estadoRecepcion ||
      f.desde !== FILTROS_INICIALES.desde ||
      f.hasta !== FILTROS_INICIALES.hasta
    );
  });
  /** Correo del que salieron los documentos, si se llegó desde Correos. */
  protected readonly correo = signal<number | null>(null);

  // ── Tabla ─────────────────────────────────────────────────────────────────
  protected readonly currentPage = signal(0);
  protected readonly pageSize = signal(PAGE_SIZE);
  protected readonly sort = signal<readonly SortSpec[]>(DEFAULT_SORT);
  protected readonly items = signal<readonly DocumentoRecibidoRow[]>([]);
  protected readonly totalCount = signal(0);
  protected readonly isLoading = signal(true);
  /** Cambia para forzar una recarga con la misma consulta (tras cargar un archivo). */
  private readonly recargas = signal(0);

  protected readonly cargaVisible = signal(false);

  // ── Registrar evento RADIAN ───────────────────────────────────────────────
  protected readonly eventoVisible = signal(false);
  protected readonly eventoDocumento = signal<DocumentoRecibido | null>(null);
  protected readonly eventoCodigo = signal<EventoRadianCodigo | null>(null);

  protected readonly tipoOptions = computed(() => {
    const tipos = this.t().entities.documentoRecibido.tipos;
    return TIPOS.map((value) => ({ value, label: tipos[value] }));
  });

  protected readonly estadoRecepcionOptions = computed(() => {
    const estados = this.t().entities.documentoRecibido.filtros.estadosRecepcion;
    return ESTADOS_RECEPCION.map((value) => ({ value, label: estados[value] }));
  });

  protected readonly breadcrumbItems = computed<readonly BreadcrumbItem[]>(() => {
    const slug = this.tenant.currentSlug();
    return [
      {
        label: resolveModuleName(this.activeModule, this.t()),
        routerLink: slug ? ['/t', slug, currentModuleId(this.activeModule)] : undefined,
      },
      { label: this.t().entities.documentoRecibido.name },
    ];
  });

  private readonly query = computed<DocumentoRecibidoQuery>(() => {
    const orden = this.sort()[0];
    const f = this.filtros();
    this.recargas();
    return {
      page: this.currentPage() + 1,
      page_size: this.pageSize(),
      search: f.busqueda.trim() || undefined,
      documento_tipo: f.tipo ?? undefined,
      estado_recepcion: f.estadoRecepcion === 'todos' ? undefined : f.estadoRecepcion === 'si',
      correo: this.correo() ?? undefined,
      desde: toIsoDate(f.desde) ?? undefined,
      hasta: toIsoDate(f.hasta) ?? undefined,
      ordering: orden
        ? ((orden.direction === 'desc' ? `-${orden.field}` : orden.field) as DocumentoRecibidoOrden)
        : undefined,
    };
  });

  constructor() {
    this.leerFiltrosGuardados();
    this.leerFiltrosDeUrl();

    toObservable(this.query)
      .pipe(
        switchMap((query) => {
          this.isLoading.set(true);
          return this.service.listar(query).pipe(
            catchError(() => of(null)),
            finalize(() => this.isLoading.set(false)),
          );
        }),
        takeUntilDestroyed(),
      )
      .subscribe((res) => {
        this.items.set(res ? res.results.map(toDocumentoRecibidoRow) : []);
        this.totalCount.set(res?.count ?? 0);
      });
  }

  /** Restaura en la barra lo último que se aplicó con Filtrar. */
  private leerFiltrosGuardados(): void {
    for (const { field, value } of this.filterStorage.read(
      DOCUMENTOS_RECIBIDOS_FILTERS_STORAGE_KEY,
    )) {
      if (typeof value !== 'string') continue;
      switch (field) {
        case 'search':
          this.busquedaInput.set(value);
          break;
        case 'documento_tipo':
          if ((TIPOS as readonly string[]).includes(value))
            this.tipo.set(value as DocumentoRecibidoTipo);
          break;
        case 'estado_recepcion':
          if ((ESTADOS_RECEPCION as readonly string[]).includes(value))
            this.estadoRecepcion.set(value as EstadoRecepcionFiltro);
          break;
        case 'desde':
          this.desde.set(fromIsoDate(value));
          break;
        case 'hasta':
          this.hasta.set(fromIsoDate(value));
          break;
      }
    }
    this.filtros.set(this.borrador());
  }

  /** Guarda lo aplicado; lo vacío no se guarda y queda en su valor inicial. */
  private guardarFiltros(f: FiltrosRecepcion): void {
    const condiciones: FilterCondition[] = [];
    const agregar = (field: string, value: string | null): void => {
      if (value) condiciones.push({ field, operator: 'eq', value });
    };
    agregar('search', f.busqueda.trim());
    agregar('documento_tipo', f.tipo);
    agregar('estado_recepcion', f.estadoRecepcion);
    agregar('desde', toIsoDate(f.desde));
    agregar('hasta', toIsoDate(f.hasta));
    this.filterStorage.write(DOCUMENTOS_RECIBIDOS_FILTERS_STORAGE_KEY, condiciones);
  }

  /** Toma de la URL el correo y el rango con que lo abre Correos. */
  private leerFiltrosDeUrl(): void {
    const params = this.route.snapshot.queryParamMap;
    const correo = Number(params.get('correo'));
    if (Number.isInteger(correo) && correo > 0) this.correo.set(correo);
    const desde = fromIsoDate(params.get('desde'));
    const hasta = fromIsoDate(params.get('hasta'));
    if (desde) this.desde.set(desde);
    if (hasta) this.hasta.set(hasta);
    this.filtros.set(this.borrador());
  }

  private borrador(): FiltrosRecepcion {
    return {
      busqueda: this.busquedaInput(),
      tipo: this.tipo(),
      estadoRecepcion: this.estadoRecepcion(),
      desde: this.desde(),
      hasta: this.hasta(),
    };
  }

  /** Aplica lo que hay en la barra y vuelve a la primera página. */
  protected filtrar(): void {
    const filtros = this.borrador();
    this.filtros.set(filtros);
    this.guardarFiltros(filtros);
    this.currentPage.set(0);
  }

  /** Vuelve la barra al estado inicial, olvida lo guardado y aplica. El correo queda. */
  protected limpiar(): void {
    this.busquedaInput.set(FILTROS_INICIALES.busqueda);
    this.tipo.set(FILTROS_INICIALES.tipo);
    this.estadoRecepcion.set(FILTROS_INICIALES.estadoRecepcion);
    this.desde.set(FILTROS_INICIALES.desde);
    this.hasta.set(FILTROS_INICIALES.hasta);
    this.filterStorage.clear(DOCUMENTOS_RECIBIDOS_FILTERS_STORAGE_KEY);
    this.filtros.set(FILTROS_INICIALES);
    this.currentPage.set(0);
  }

  /** Quita el filtro por correo y lo saca de la URL; el rango queda como está. */
  protected quitarCorreo(): void {
    this.correo.set(null);
    this.currentPage.set(0);
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { correo: null, desde: null, hasta: null },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  protected onPageChange(event: PageChangeEvent): void {
    this.currentPage.set(event.page);
  }

  protected onSortChange(sort: readonly SortSpec[]): void {
    this.sort.set(sort.length > 0 ? sort.slice(0, 1) : DEFAULT_SORT);
    this.currentPage.set(0);
  }

  /** La ficha se abre con el CUE y la fecha: el backend no tiene `GET` por id. */
  protected onRowAction(event: RowActionInvokedEvent): void {
    const doc = event.row as DocumentoRecibidoRow;
    if (event.actionId === ROW_ACTION_DETALLE) {
      void this.router.navigate(['detalle', doc.id], {
        relativeTo: this.route,
        queryParams: { cue: doc.cufe_cude, fecha: doc.fecha_emision },
      });
      return;
    }
    const accion = buscarAccionRecepcion(event.actionId);
    if (!accion?.habilitada(doc)) return;
    if (accion.tipo === 'evento') {
      this.eventoDocumento.set(doc);
      this.eventoCodigo.set(accion.codigo);
      this.eventoVisible.set(true);
      return;
    }
    this.solicitarAccion(accion, doc);
  }

  /**
   * El evento llega ya resuelto por la DIAN y el aviso dice cómo quedó: un
   * rechazo responde 201 igual que un registro, así que se lee `estado`. Si
   * además se pidió guardar la persona en la configuración, se dice cómo terminó.
   */
  protected onEventoRegistrado({ evento, personaGuardada }: EventoRegistrado): void {
    const r = this.t().entities.documentoRecibido.registrarEvento;
    switch (evento.estado) {
      case 'registrado':
        this.toast.success(
          r.exito.title,
          personaGuardada === 'si' ? r.exito.descConPersona : r.exito.desc,
        );
        break;
      case 'rechazado':
        this.toast.error(r.rechazado.title, evento.respuesta_descripcion || r.rechazado.desc);
        break;
      case 'error':
        this.toast.warn(r.sinRespuesta.title, r.sinRespuesta.desc);
        break;
      case 'pendiente':
        // Solo si RedEDoc volviera a encolarlo: el estado final se ve en la ficha.
        this.toast.info(r.pendiente.title, r.pendiente.desc);
        break;
    }
    if (personaGuardada === 'fallo')
      this.toast.warn(r.personaNoGuardada.title, r.personaNoGuardada.desc);
    this.recargas.update((n) => n + 1);
  }

  /** Confirma (si la acción lo pide) y ejecuta. */
  private solicitarAccion(accion: AccionDirecta, doc: DocumentoRecibido): void {
    const textos = this.t().entities.documentoRecibido.acciones[accion.id];
    if (!accion.confirmar || !textos.confirmar) {
      this.ejecutarAccion(accion, doc);
      return;
    }
    const confirmar = textos.confirmar;
    this.confirmation.confirm({
      header: confirmar.header,
      message: confirmar.message.replace('{numero}', doc.numero),
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: textos.label,
      rejectLabel: this.t().common.actions.cancel,
      acceptButtonStyleClass: accion.severity === 'danger' ? 'p-button-danger' : undefined,
      accept: () => this.ejecutarAccion(accion, doc),
    });
  }

  /** Un 400 lo avisa el interceptor con el mensaje del backend. */
  private ejecutarAccion(accion: AccionDirecta, doc: DocumentoRecibido): void {
    accion
      .ejecutar(this.service, doc)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        const exito = this.t().entities.documentoRecibido.acciones[accion.id].exito;
        if (exito) this.toast.success(exito.title, exito.desc.replace('{numero}', doc.numero));
        this.recargas.update((n) => n + 1);
      });
  }

  protected onCargado(): void {
    const c = this.t().entities.documentoRecibido.carga;
    this.toast.success(c.exito.title, c.exito.desc);
    this.recargas.update((n) => n + 1);
  }
}
