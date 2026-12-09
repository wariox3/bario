import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  computed,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import type { MenuItem } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { Menu, MenuModule } from 'primeng/menu';
import { catchError, map, of, startWith, switchMap } from 'rxjs';
import {
  I18nService,
  TenantService,
  ToastService,
  formatCop,
  formatFechaCorta,
  formatFechaLarga,
  toHora,
} from '@reddoc/core';
import {
  BreadcrumbComponent,
  DataTableComponent,
  type BreadcrumbItem,
  type PageChangeEvent,
  type RowActionInvokedEvent,
} from '@reddoc/feature-base';
import { ActiveModuleStore, currentModuleId, resolveModuleName } from '@erp/core/erp-modules';
import { DIAN_DOCUMENT_URL } from '@erp/features/documentos/dian-document-url';
import { parseRedEDocError } from '@erp/features/asistente-electronico/rededoc-error';
import type { AppDict } from '@erp/i18n';
import {
  accionPrincipalRecepcion,
  accionesSecundariasRecepcion,
} from '../../documento-recibido.acciones';
import {
  RecepcionAccionesComponent,
  type CambioRecepcion,
} from '../../components/recepcion-acciones/recepcion-acciones.component';
import {
  ADJUNTO_ACTION_DESCARGAR,
  ADJUNTO_COLUMNS,
  ADJUNTO_ROW_ACTIONS,
  EVENTO_ACTION_REENVIAR,
} from '../../documento-recibido.constants';
import {
  toDocumentoRecibidoRow,
  type DocumentoRecibidoRow,
  type VerificacionEstado,
} from '../../documento-recibido.model';
import { DocumentoRecibidoService } from '../../documento-recibido.service';
import {
  toEventoRadianRow,
  type EventoRadian,
  type EventoRadianRow,
} from '../../evento-radian.model';
import { EventoRadianService } from '../../evento-radian.service';
import {
  ADJUNTO_PAGE_SIZE,
  toRecepcionAdjuntoRow,
  type RecepcionAdjuntoRow,
} from '../../recepcion-adjunto.model';
import { RecepcionAdjuntoService } from '../../recepcion-adjunto.service';
import {
  EventosRadianLineaComponent,
  type EventoRadianAccion,
} from '../../components/eventos-radian-linea/eventos-radian-linea.component';

/** Pill de la verificación DIAN en la barra de título: color e ícono por estado. */
const VERIFICACION_PILL: Record<
  VerificacionEstado,
  { readonly clase: string; readonly icono: string }
> = {
  valido: { clase: 'bg-emerald-50 text-emerald-700', icono: 'pi pi-check-circle' },
  invalido: { clase: 'bg-red-50 text-red-600', icono: 'pi pi-times-circle' },
  error: { clase: 'bg-amber-50 text-amber-700', icono: 'pi pi-exclamation-triangle' },
  no_verificable: {
    clase: 'bg-[rgba(20,48,73,0.06)] text-brand-muted',
    icono: 'pi pi-minus-circle',
  },
  pendiente: { clase: 'bg-[rgba(20,48,73,0.06)] text-brand-muted', icono: 'pi pi-clock' },
};

/** Cuánto dura el check de «copiado». */
const COPIADO_MS = 1500;

/** Lo mínimo que se lee de una página del backend. */
interface Pagina<T> {
  readonly count: number;
  readonly results: readonly T[];
}

/** Página vacía para cuando la consulta falla: la tab muestra su estado vacío. */
const SIN_FILAS: Pagina<never> = { count: 0, results: [] };

/** Estado de la carga: `undefined` mientras se consulta, `null` si no apareció. */
type Carga = DocumentoRecibidoRow | null | undefined;

/**
 * Ficha de un documento recibido (Compra › Recepción › Documentos). El
 * documento es del proveedor y RedEDoc lo guarda tal cual llegó: lo que se hace
 * aquí son las acciones de `documento-recibido.acciones.ts`. Aceptar la factura
 * va como botón principal en el encabezado; las demás, en el menú «Acciones».
 *
 * El backend no tiene `GET` por id, así que la lista abre la ficha con el CUE y
 * la fecha de emisión en la URL y el servicio lo busca en la bandeja. Sin esos
 * dos datos (un enlace recortado) la ficha cae a "no encontrado".
 *
 * Bajo la cabecera, una card por bloque: **Eventos RADIAN** (los que la
 * empresa registró en la DIAN sobre el documento) y, al final, **Adjuntos**.
 */
@Component({
  selector: 'app-documento-recibido-detail',
  standalone: true,
  imports: [
    ButtonModule,
    MenuModule,
    BreadcrumbComponent,
    DataTableComponent,
    EventosRadianLineaComponent,
    RecepcionAccionesComponent,
  ],
  templateUrl: './documento-recibido-detail.component.html',
  styleUrl: './documento-recibido-detail.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DocumentoRecibidoDetailComponent {
  private readonly service = inject(DocumentoRecibidoService);
  private readonly eventoService = inject(EventoRadianService);
  private readonly adjuntoService = inject(RecepcionAdjuntoService);
  private readonly tenant = inject(TenantService);
  private readonly activeModule = inject(ActiveModuleStore);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  private readonly document = inject(DOCUMENT);
  protected readonly t = inject<I18nService<AppDict>>(I18nService).t;

  /** Route param y query params (`withComponentInputBinding`). */
  readonly id = input.required<string>();
  readonly cue = input<string>();
  readonly fecha = input<string>();

  /** Sube para volver a pedir el documento (tras una acción que cambia su estado). */
  private readonly documentoRecarga = signal(0);

  private readonly busqueda = computed(() => ({
    id: this.id(),
    cue: this.cue(),
    fecha: this.fecha(),
    recarga: this.documentoRecarga(),
  }));

  /**
   * Al recargar tras una acción no se pasa por el estado de carga: la ficha
   * queda a la vista y se actualiza cuando llega el documento.
   */
  private readonly carga = toSignal(
    toObservable(this.busqueda).pipe(
      switchMap(({ id, cue, fecha, recarga }) => {
        if (!cue || !fecha) return of(null);
        const doc$ = this.service.obtener(id, cue, fecha).pipe(
          map((doc): Carga => (doc ? toDocumentoRecibidoRow(doc) : null)),
          catchError(() => of(null)),
        );
        return recarga > 0 ? doc$ : doc$.pipe(startWith(undefined));
      }),
    ),
    { initialValue: undefined as Carga },
  );

  /** Ejecuta las acciones: confirmación, diálogos y avisos. */
  protected readonly acciones = viewChild.required(RecepcionAccionesComponent);
  private readonly accionesMenu = viewChild<Menu>('accionesMenu');

  /** Aceptar la factura (con eventos o de contado), si el documento lo admite. */
  protected readonly accionPrincipal = computed(() => {
    const doc = this.carga();
    return doc ? (accionPrincipalRecepcion(doc) ?? null) : null;
  });

  /**
   * Entradas del menú «Acciones». Un `computed` para que la referencia sea
   * estable entre change detections; vacío, el botón no se muestra.
   */
  protected readonly accionesItems = computed<MenuItem[]>(() => {
    const doc = this.carga();
    if (!doc) return [];
    const textos = this.t().entities.documentoRecibido.acciones;
    return accionesSecundariasRecepcion(doc).map((accion) => ({
      label: textos[accion.id].label,
      icon: accion.iconClass,
      // Mismo rojo que la acción destructiva del menú ⋮ de la lista (global en _overlays.scss).
      styleClass: accion.severity === 'danger' ? 'lib-data-table__menu-item--danger' : undefined,
      command: () => this.acciones().ejecutar(accion.id, doc),
    }));
  });

  protected readonly adjuntoColumns = ADJUNTO_COLUMNS;
  protected readonly adjuntoRowActions = ADJUNTO_ROW_ACTIONS;

  /** Página de adjuntos (base 0); el backend los da de a 10. */
  protected readonly adjuntosPage = signal(0);
  protected readonly adjuntosPageSize = ADJUNTO_PAGE_SIZE;

  /** Adjuntos de la página; `undefined` mientras se consultan. */
  private readonly adjuntosCarga = toSignal(
    toObservable(computed(() => ({ documento: this.id(), page: this.adjuntosPage() + 1 }))).pipe(
      switchMap((query) =>
        this.adjuntoService.listar(query).pipe(
          map((res): Pagina<RecepcionAdjuntoRow> | undefined => ({
            count: res.count,
            results: res.results.map(toRecepcionAdjuntoRow),
          })),
          catchError(() => of(SIN_FILAS)),
          startWith(undefined),
        ),
      ),
    ),
    { initialValue: undefined },
  );
  protected readonly adjuntos = computed(() => this.adjuntosCarga()?.results ?? []);
  protected readonly adjuntosTotal = computed(() => this.adjuntosCarga()?.count ?? 0);
  protected readonly adjuntosLoading = computed(() => this.adjuntosCarga() === undefined);

  /** Sube para volver a pedir los eventos (tras reenviar uno). */
  private readonly eventosRecarga = signal(0);
  /** Id del evento que se está reenviando a la DIAN. */
  protected readonly reenviando = signal<string | null>(null);

  /**
   * Eventos RADIAN del documento, en orden de registro. Un documento junta
   * pocos (uno por código y sus reintentos): con el máximo de 100 no se pagina.
   */
  private readonly eventosCarga = toSignal(
    toObservable(computed(() => ({ documento: this.id(), recarga: this.eventosRecarga() }))).pipe(
      switchMap(({ documento }) =>
        this.eventoService.listar({ documento, ordering: 'creado_en', page_size: 100 }).pipe(
          map((res): Pagina<EventoRadianRow> | undefined => ({
            count: res.count,
            results: res.results.map(toEventoRadianRow),
          })),
          catchError(() => of(SIN_FILAS)),
          startWith(undefined),
        ),
      ),
    ),
    { initialValue: undefined },
  );
  protected readonly eventos = computed(() => this.eventosCarga()?.results ?? []);
  protected readonly eventosTotal = computed(() => this.eventosCarga()?.count ?? 0);
  protected readonly eventosLoading = computed(() => this.eventosCarga() === undefined);

  protected readonly isLoading = computed(() => this.carga() === undefined);
  protected readonly notFound = computed(() => this.carga() === null);

  protected readonly vista = computed(() => {
    const doc = this.carga();
    if (!doc) return null;
    const d = this.t().entities.documentoRecibido;
    return {
      doc,
      tipo: d.tipos[doc.documento_tipo] ?? doc.documento_tipo,
      emision: [formatFechaLarga(doc.fecha_emision, ''), doc.hora_emision.slice(0, 5)]
        .filter(Boolean)
        .join(' · '),
      verificacion: {
        ...VERIFICACION_PILL[doc.verificacion_estado],
        label: d.detalle.verificacion[doc.verificacion_estado] ?? doc.verificacion_estado,
        descripcion: doc.verificacion_descripcion ?? '',
      },
      fechaValidacion: formatFechaCorta(doc.fecha_validacion, ''),
      recibido: doc.creado_en
        ? `${formatFechaCorta(doc.creado_en, '')} ${toHora(new Date(doc.creado_en))}`
        : '',
      dianUrl: doc.cufe_cude ? `${DIAN_DOCUMENT_URL}${doc.cufe_cude}` : null,
      valorBruto: formatCop(doc.valor_bruto),
      impuestos: formatCop(doc.total_impuestos),
      total: formatCop(doc.total_a_pagar),
    };
  });

  protected readonly breadcrumbItems = computed<readonly BreadcrumbItem[]>(() => {
    const slug = this.tenant.currentSlug();
    const moduleBase = slug ? ['/t', slug, currentModuleId(this.activeModule)] : undefined;
    const d = this.t().entities.documentoRecibido;
    return [
      { label: resolveModuleName(this.activeModule, this.t()), routerLink: moduleBase },
      {
        label: d.name,
        routerLink: moduleBase ? [...moduleBase, 'recepcion', 'documentos'] : undefined,
      },
      { label: this.carga()?.numero ?? d.detalle.title },
    ];
  });

  protected ejecutarPrincipal(): void {
    const doc = this.carga();
    const accion = this.accionPrincipal();
    if (doc && accion) this.acciones().ejecutar(accion.id, doc);
  }

  protected toggleAcciones(event: Event): void {
    this.accionesMenu()?.toggle(event);
  }

  /**
   * Tras una acción el documento pudo cambiar: se recargan el documento y sus
   * eventos. Eliminado, ya no hay ficha que mostrar: se vuelve a la bandeja.
   */
  protected onCambio({ accion, exito }: CambioRecepcion): void {
    if (accion === 'eliminar' && exito) {
      this.onBack();
      return;
    }
    this.documentoRecarga.update((n) => n + 1);
    this.eventosRecarga.update((n) => n + 1);
  }

  /** El id recién copiado muestra el check un momento. */
  protected readonly idCopiado = signal(false);
  private idCopiadoTimer?: ReturnType<typeof setTimeout>;

  protected copiarId(id: string): void {
    const clipboard = this.document.defaultView?.navigator.clipboard;
    if (!clipboard) return;
    // Si el navegador niega el portapapeles no hay nada que avisar: el id sigue
    // a la vista para copiarlo a mano.
    clipboard.writeText(id).then(
      () => {
        this.idCopiado.set(true);
        clearTimeout(this.idCopiadoTimer);
        this.idCopiadoTimer = setTimeout(() => this.idCopiado.set(false), COPIADO_MS);
      },
      () => undefined,
    );
  }

  protected onAdjuntosPage(event: PageChangeEvent): void {
    this.adjuntosPage.set(event.page);
  }

  protected onAdjuntoAction(event: RowActionInvokedEvent): void {
    if (event.actionId !== ADJUNTO_ACTION_DESCARGAR) return;
    const adjunto = event.row as RecepcionAdjuntoRow;
    this.adjuntoService.descargar(adjunto.id, adjunto.nombre).subscribe();
  }

  // TODO: XML y Respuesta, cuando se confirme de dónde sale cada archivo.
  protected onEventoAction(event: EventoRadianAccion): void {
    if (event.actionId === EVENTO_ACTION_REENVIAR) {
      this.reenviar(event.evento);
      return;
    }
    console.log('[recepcion/evento] acción', event.actionId, event.evento);
  }

  /**
   * Reenvía a la DIAN un evento en `error` y espera su respuesta (hasta unos
   * 20 s). Avisa cómo quedó y recarga los eventos: si la DIAN lo registró, la
   * etapa se marca hecha. La petición va sin toast del interceptor, así que
   * aquí se avisa cualquier status.
   */
  private reenviar(evento: EventoRadianRow): void {
    if (this.reenviando()) return;
    const r = this.t().entities.documentoRecibido.eventos.reenviar;
    this.reenviando.set(evento.id);
    this.service.reenviarEvento(evento.id).subscribe({
      next: (quedo) => {
        this.reenviando.set(null);
        this.avisarReenvio(quedo);
        this.eventosRecarga.update((n) => n + 1);
      },
      error: (err: unknown) => {
        this.reenviando.set(null);
        this.toast.error(r.fallo.title, parseRedEDocError(err, r.fallo.desc).mensajes.join(' '));
        // Un 400 suele ser que el evento ya no está en error: la lista se pone al día.
        this.eventosRecarga.update((n) => n + 1);
      },
    });
  }

  private avisarReenvio(evento: EventoRadian): void {
    const r = this.t().entities.documentoRecibido.eventos.reenviar;
    switch (evento.estado) {
      case 'registrado':
        this.toast.success(r.registrado.title, r.registrado.desc);
        break;
      case 'rechazado':
        this.toast.error(r.rechazado.title, evento.respuesta_descripcion || r.rechazado.desc);
        break;
      case 'error':
        this.toast.warn(r.sigueError.title, r.sigueError.desc);
        break;
      case 'pendiente':
        this.toast.info(r.pendiente.title, r.pendiente.desc);
        break;
    }
  }

  protected onBack(): void {
    const slug = this.tenant.currentSlug();
    if (!slug) return;
    void this.router.navigate([
      '/t',
      slug,
      currentModuleId(this.activeModule),
      'recepcion',
      'documentos',
    ]);
  }
}
