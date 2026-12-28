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
import { HttpErrorResponse } from '@angular/common/http';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import { ConfirmationService, type MenuItem } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { Menu, MenuModule } from 'primeng/menu';
import { SplitButtonModule } from 'primeng/splitbutton';
import { EMPTY, catchError, map, of, startWith, switchMap, type Observable } from 'rxjs';
import {
  I18nService,
  TenantService,
  ToastService,
  formatCop,
  formatFechaCorta,
  formatFechaLarga,
  toHora,
  DIAN_DOCUMENT_URL,
} from '@reddoc/core';
import {
  BreadcrumbComponent,
  DataTableComponent,
  type BreadcrumbItem,
  type RowActionInvokedEvent,
} from '@reddoc/feature-base';
import { ActiveModuleStore, currentModuleId, resolveModuleName } from '@erp/core/erp-modules';
import { extractDocumentoId } from '@erp/core/module-config';
import { parseRedEDocError } from '@erp/features/asistente-electronico/rededoc-error';
import type { AppDict } from '@erp/i18n';
import {
  accionPrincipalRecepcion,
  accionesSecundariasRecepcion,
} from '../../documento-recibido.acciones';
import { RegistrarCompraDialogComponent } from '../../components/registrar-compra-dialog/registrar-compra-dialog.component';
import { RegistrarCompraRapidaDialogComponent } from '../../components/registrar-compra-rapida-dialog/registrar-compra-rapida-dialog.component';
import {
  RecepcionAccionesComponent,
  type CambioRecepcion,
} from '../../components/recepcion-acciones/recepcion-acciones.component';
import {
  ADJUNTO_ACTION_DESCARGAR,
  ADJUNTO_COLUMNS,
  ADJUNTO_ROW_ACTIONS,
  EVENTO_ACTION_ELIMINAR,
  EVENTO_ACTION_REENVIAR,
} from '../../documento-recibido.constants';
import {
  esArchivoCargado,
  puedeRegistrarCompra,
  toDocumentoRecibidoRow,
  type DocumentoRecibidoDetalle,
  type DocumentoRecibidoEntrada,
  type DocumentoRecibidoRow,
  type VerificacionEstado,
} from '../../documento-recibido.model';
import { DocumentoRecibidoService } from '../../documento-recibido.service';
import {
  toEventoRadianRow,
  type EventoRadian,
  type EventoRadianRow,
} from '../../evento-radian.model';
import { toRecepcionAdjuntoRow, type RecepcionAdjuntoRow } from '../../recepcion-adjunto.model';
import { RecepcionAdjuntoService } from '../../recepcion-adjunto.service';
import {
  EventosRadianLineaComponent,
  type EventoRadianAccion,
} from '../../components/eventos-radian-linea/eventos-radian-linea.component';
import { RECEPCION_TAB } from '../../../recepcion.constants';

/** Pestaña Documentos de Recepción, relativa al módulo: a donde vuelve la ficha. */
const RECEPCION_DOCUMENTOS = ['utilidades', 'recepcion', RECEPCION_TAB.documentos] as const;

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

/** El detalle ya listo para pintar: el documento, su entrada, sus eventos y sus adjuntos. */
interface Detalle {
  readonly doc: DocumentoRecibidoRow;
  readonly entrada: DocumentoRecibidoEntrada | null;
  readonly eventos: readonly EventoRadianRow[];
  readonly adjuntos: readonly RecepcionAdjuntoRow[];
}

/** La carga falló por algo que no es un 404: el motivo, para mostrarlo en la ficha. */
interface FalloCarga {
  readonly fallo: string;
}

/**
 * Estado de la carga: `undefined` mientras se consulta, `null` si no existe
 * (404) y `FalloCarga` si falló por otra cosa.
 */
type Carga = Detalle | FalloCarga | null | undefined;

function toDetalle(detalle: DocumentoRecibidoDetalle): Detalle {
  const { entrada, eventos, adjuntos, ...doc } = detalle;
  return {
    doc: toDocumentoRecibidoRow(doc),
    entrada: entrada ?? null,
    eventos: (eventos ?? []).map(toEventoRadianRow),
    adjuntos: (adjuntos ?? []).map(toRecepcionAdjuntoRow),
  };
}

/** `21/12/2026 13:13`; vacío sin fecha. */
function fechaHora(iso: string | null): string {
  return iso ? `${formatFechaCorta(iso, '')} ${toHora(new Date(iso))}` : '';
}

function esDetalle(carga: Carga): carga is Detalle {
  return !!carga && 'doc' in carga;
}

/**
 * Ficha de un documento recibido (Compra › Recepción › Documentos). El
 * documento es del proveedor y RedEDoc lo guarda tal cual llegó: lo que se hace
 * aquí son las acciones de `documento-recibido.acciones.ts`. Aceptar la factura
 * va como botón principal en el encabezado; las demás, en el menú «Acciones».
 *
 * Todo sale de una sola petición, `documento-detalle/?id=`: el documento, sus
 * eventos RADIAN, su entrada y sus adjuntos. Bajo la cabecera, una card por
 * bloque: **Entrada** (el correo o la carga de donde salió), **Eventos RADIAN**
 * (los que la empresa registró en la DIAN sobre el documento) y **Adjuntos**
 * (los del documento y los demás de su correo).
 */
@Component({
  selector: 'app-documento-recibido-detail',
  standalone: true,
  imports: [
    ButtonModule,
    ConfirmDialogModule,
    MenuModule,
    BreadcrumbComponent,
    DataTableComponent,
    EventosRadianLineaComponent,
    RecepcionAccionesComponent,
    RegistrarCompraDialogComponent,
    RegistrarCompraRapidaDialogComponent,
    RouterLink,
    SplitButtonModule,
  ],
  providers: [ConfirmationService],
  templateUrl: './documento-recibido-detail.component.html',
  styleUrl: './documento-recibido-detail.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DocumentoRecibidoDetailComponent {
  private readonly service = inject(DocumentoRecibidoService);
  private readonly adjuntoService = inject(RecepcionAdjuntoService);
  private readonly tenant = inject(TenantService);
  private readonly activeModule = inject(ActiveModuleStore);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  private readonly confirmation = inject(ConfirmationService);
  private readonly document = inject(DOCUMENT);
  protected readonly t = inject<I18nService<AppDict>>(I18nService).t;

  /** Route param (`withComponentInputBinding`). */
  readonly id = input.required<string>();

  /** Sube para volver a pedir el detalle (tras una acción o un reenvío). */
  private readonly recarga = signal(0);

  /**
   * El documento con sus eventos y adjuntos, en una sola petición. Al recargar
   * tras una acción no se pasa por el estado de carga: la ficha queda a la
   * vista y se actualiza cuando llega la respuesta.
   */
  private readonly carga = toSignal(
    toObservable(computed(() => ({ id: this.id(), recarga: this.recarga() }))).pipe(
      switchMap(({ id, recarga }) => {
        const detalle$ = this.service.detalle(id).pipe(
          map((detalle): Carga => toDetalle(detalle)),
          catchError((err: unknown) => this.fallaCarga(err, recarga > 0)),
        );
        return recarga > 0 ? detalle$ : detalle$.pipe(startWith(undefined));
      }),
    ),
    { initialValue: undefined as Carga },
  );

  private readonly detalle = computed(() => {
    const carga = this.carga();
    return esDetalle(carga) ? carga : null;
  });
  private readonly documento = computed(() => this.detalle()?.doc ?? null);
  /** El documento cargado, para el modal de registrar compra. */
  protected readonly documentoActual = this.documento;

  /** Modal de preparar la compra: la propuesta completa, línea por línea. */
  protected readonly registrarCompraAbierto = signal(false);
  /** Modal de registrar con un ítem para las líneas sin equivalencia. */
  protected readonly registrarRapidaAbierto = signal(false);
  /** Lo que impidió la automática: el modal de registrar con ítem lo muestra. */
  protected readonly registrarRapidaErrores = signal<readonly string[]>([]);
  /** La automática en curso. */
  protected readonly registrandoCompra = signal(false);

  /**
   * El desplegable de «Registrar compra»: el clic principal es la automática;
   * aquí las que piden algo antes de grabar.
   */
  protected readonly registrarCompraMenu = computed<MenuItem[]>(() => {
    const r = this.t().entities.documentoRecibido.registrarCompra;
    return [
      { label: r.conItem, icon: 'pi pi-box', command: () => this.abrirRegistrarRapida([]) },
      {
        label: r.preparar,
        icon: 'pi pi-file-import',
        command: () => this.registrarCompraAbierto.set(true),
      },
    ];
  });
  protected readonly registrarCompraVisible = computed(() => {
    const doc = this.documento();
    return !!doc && puedeRegistrarCompra(doc);
  });

  /** Ejecuta las acciones: confirmación, diálogos y avisos. */
  protected readonly acciones = viewChild.required(RecepcionAccionesComponent);
  private readonly accionesMenu = viewChild<Menu>('accionesMenu');

  /** Aceptar la factura (con eventos o de contado), si el documento lo admite. */
  protected readonly accionPrincipal = computed(() => {
    const doc = this.documento();
    return doc ? (accionPrincipalRecepcion(doc) ?? null) : null;
  });

  /**
   * Entradas del menú «Acciones». Un `computed` para que la referencia sea
   * estable entre change detections; vacío, el botón no se muestra.
   */
  protected readonly accionesItems = computed<MenuItem[]>(() => {
    const doc = this.documento();
    if (!doc) return [];
    const textos = this.t().entities.documentoRecibido.acciones;
    const items: MenuItem[] = accionesSecundariasRecepcion(doc).map((accion) => ({
      label: textos[accion.id].label,
      icon: accion.iconClass,
      // Mismo rojo que la acción destructiva del menú ⋮ de la lista (global en _overlays.scss).
      styleClass: accion.severity === 'danger' ? 'lib-data-table__menu-item--danger' : undefined,
      command: () => this.acciones().ejecutar(accion.id, doc),
    }));
    // Registrada: soltar la compra. Si sigue vigente, el 400 del backend dice cuál anular.
    if (doc.registro_compra) {
      items.push({
        label: this.t().entities.documentoRecibido.desvincularCompra.label,
        icon: 'pi pi-link',
        command: () => this.confirmarDesvincularCompra(),
      });
    }
    return items;
  });

  /** Desvinculando la compra de la factura. */
  protected readonly desvinculando = signal(false);

  protected readonly adjuntoColumns = ADJUNTO_COLUMNS;
  protected readonly adjuntoRowActions = ADJUNTO_ROW_ACTIONS;

  protected readonly adjuntos = computed(() => this.detalle()?.adjuntos ?? []);
  protected readonly adjuntosTotal = computed(() => this.adjuntos().length);
  /** Llegan todos de una vez: una sola página con todos. */
  protected readonly adjuntosPageSize = computed(() => Math.max(this.adjuntosTotal(), 1));

  /** Id del evento que se está reenviando a la DIAN. */
  protected readonly reenviando = signal<string | null>(null);
  /** Id del evento que se está eliminando. */
  protected readonly eliminando = signal<string | null>(null);

  /** Eventos RADIAN del documento, en el orden en que se pidieron. */
  protected readonly eventos = computed(() => this.detalle()?.eventos ?? []);
  protected readonly eventosTotal = computed(() => this.eventos().length);

  protected readonly isLoading = computed(() => this.carga() === undefined);
  protected readonly notFound = computed(() => this.carga() === null);
  /** Motivo de la carga fallida (no un 404); `null` si no falló. */
  protected readonly falloCarga = computed(() => {
    const carga = this.carga();
    return carga && 'fallo' in carga ? carga.fallo : null;
  });

  protected readonly vista = computed(() => {
    const doc = this.documento();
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
      recibido: fechaHora(doc.creado_en),
      dianUrl: doc.cufe_cude ? `${DIAN_DOCUMENT_URL}${doc.cufe_cude}` : null,
      compraLink: doc.registro_compra ? this.compraRuta(doc.referencia_externa) : null,
      valorBruto: formatCop(doc.valor_bruto),
      impuestos: formatCop(doc.total_impuestos),
      total: formatCop(doc.total_a_pagar),
    };
  });

  /** Cómo llegó el documento; `null` si el backend no lo manda. */
  protected readonly entrada = computed(() => {
    const entrada = this.detalle()?.entrada;
    if (!entrada) return null;
    const { columns, origenes } = this.t().entities.correoRecibido;
    return {
      origen: origenes[entrada.origen] ?? entrada.origen,
      recibido: fechaHora(entrada.recibido_en),
      remitente: entrada.remitente,
      asunto: entrada.asunto,
      // En una carga a mano el `asunto` es el nombre del archivo.
      asuntoLabel: esArchivoCargado(entrada)
        ? this.t().entities.documentoRecibido.detalle.archivo
        : columns.asunto,
    };
  });

  protected readonly breadcrumbItems = computed<readonly BreadcrumbItem[]>(() => {
    const slug = this.tenant.currentSlug();
    const moduleBase = slug ? ['/t', slug, currentModuleId(this.activeModule)] : undefined;
    const d = this.t().entities.documentoRecibido;
    return [
      { label: resolveModuleName(this.activeModule, this.t()), routerLink: moduleBase },
      {
        label: this.t().entities.recepcion.name,
        routerLink: moduleBase ? [...moduleBase, ...RECEPCION_DOCUMENTOS] : undefined,
      },
      { label: this.documento()?.numero ?? d.detalle.title },
    ];
  });

  protected ejecutarPrincipal(): void {
    const doc = this.documento();
    const accion = this.accionPrincipal();
    if (doc && accion) this.acciones().ejecutar(accion.id, doc);
  }

  protected toggleAcciones(event: Event): void {
    this.accionesMenu()?.toggle(event);
  }

  /**
   * Tras una acción el documento pudo cambiar: se vuelve a pedir el detalle.
   * Eliminado, ya no hay ficha que mostrar: se vuelve a la bandeja.
   */
  protected onCambio({ accion, exito }: CambioRecepcion): void {
    if (accion === 'eliminar' && exito) {
      this.onBack();
      return;
    }
    this.recarga.update((n) => n + 1);
  }

  /**
   * Un 404 es «no encontrado». Otro status en la primera carga se muestra en
   * la ficha; al recargar tras una acción va en un toast y queda a la vista lo
   * que había.
   */
  private fallaCarga(err: unknown, recargando: boolean): Observable<Carga> {
    if (err instanceof HttpErrorResponse && err.status === 404) return of(null);
    const f = this.t().entities.documentoRecibido.detalle.falloCarga;
    const motivo = parseRedEDocError(err, f.desc).mensajes.join(' ');
    if (!recargando) return of({ fallo: motivo });
    this.toast.error(f.title, motivo);
    return EMPTY;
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
    if (event.actionId === EVENTO_ACTION_ELIMINAR) {
      this.confirmarEliminar(event.evento);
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
    if (this.reenviando() || this.eliminando()) return;
    const r = this.t().entities.documentoRecibido.eventos.reenviar;
    this.reenviando.set(evento.id);
    this.service.reenviarEvento(evento.id).subscribe({
      next: (quedo) => {
        this.reenviando.set(null);
        this.avisarReenvio(quedo);
        this.recarga.update((n) => n + 1);
      },
      error: (err: unknown) => {
        this.reenviando.set(null);
        this.toast.error(r.fallo.title, parseRedEDocError(err, r.fallo.desc).mensajes.join(' '));
        // Un 400 suele ser que el evento ya no está en error: la lista se pone al día.
        this.recarga.update((n) => n + 1);
      },
    });
  }

  /** Eliminar no se deshace: se confirma diciendo qué evento es. */
  private confirmarEliminar(evento: EventoRadianRow): void {
    const e = this.t().entities.documentoRecibido.eventos;
    this.confirmation.confirm({
      header: e.eliminar.confirmar.header,
      message: e.eliminar.confirmar.message
        .replace('{evento}', e.codigos[evento.codigo])
        .replace('{codigo}', evento.codigo)
        .replace('{numero}', evento.numero),
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: e.acciones.eliminar,
      rejectLabel: this.t().common.actions.cancel,
      acceptButtonStyleClass: 'p-button-danger',
      accept: () => this.eliminar(evento),
    });
  }

  /**
   * Elimina un evento rechazado y recarga el detalle: desaparece de la línea.
   * Tras un error también se recarga (un 400 o un 404 suelen ser que el evento
   * ya cambió o ya no está). La petición va sin toast del interceptor, así que
   * aquí se avisa cualquier status.
   */
  private eliminar(evento: EventoRadianRow): void {
    if (this.eliminando() || this.reenviando()) return;
    const r = this.t().entities.documentoRecibido.eventos.eliminar;
    this.eliminando.set(evento.id);
    this.service.eliminarEvento(evento.id).subscribe({
      next: () => {
        this.eliminando.set(null);
        this.toast.success(r.exito.title, r.exito.desc.replace('{numero}', evento.numero));
        this.recarga.update((n) => n + 1);
      },
      error: (err: unknown) => {
        this.eliminando.set(null);
        this.toast.error(r.fallo.title, parseRedEDocError(err, r.fallo.desc).mensajes.join(' '));
        this.recarga.update((n) => n + 1);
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

  /**
   * «Registrar compra» automática: solo el id; el backend arma la compra desde
   * el XML con las equivalencias. Si queda algo por resolver (400), se abre
   * «Registrar con ítem» con la lista, desde donde también se llega a «Preparar
   * compra». Cualquier otro status, en un toast (la petición va sin el del
   * interceptor).
   */
  protected registrarCompraAutomatica(): void {
    const doc = this.documento();
    if (!doc || this.registrandoCompra()) return;
    const r = this.t().entities.documentoRecibido.registrarCompra;
    this.registrandoCompra.set(true);
    this.service.crearCompra({ id: doc.id }).subscribe({
      next: (compra) => {
        this.registrandoCompra.set(false);
        this.toast.success(r.exito.title, r.exito.desc.replace('{numero}', doc.numero));
        this.onCompraRegistrada(extractDocumentoId(compra));
      },
      error: (err: unknown) => {
        this.registrandoCompra.set(false);
        const { mensajes } = parseRedEDocError(err, r.fallo);
        if (err instanceof HttpErrorResponse && err.status === 400) {
          this.abrirRegistrarRapida(mensajes);
          return;
        }
        this.toast.error(r.fallo, mensajes.join(' '));
      },
    });
  }

  private abrirRegistrarRapida(errores: readonly string[]): void {
    this.registrarRapidaErrores.set(errores);
    this.registrarRapidaAbierto.set(true);
  }

  private confirmarDesvincularCompra(): void {
    const doc = this.documento();
    if (!doc) return;
    const r = this.t().entities.documentoRecibido.desvincularCompra;
    this.confirmation.confirm({
      header: r.confirmar.header,
      message: r.confirmar.message.replace('{numero}', doc.numero),
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: r.confirmar.accept,
      rejectLabel: this.t().common.actions.cancel,
      accept: () => this.desvincularCompra(),
    });
  }

  /**
   * Quita la marca de compra en RedEDoc y recarga: vuelve «Registrar compra».
   * Un 400 es que la compra sigue vigente; su mensaje dice cuál anular o
   * eliminar. La petición va sin toast del interceptor: aquí se avisa todo.
   */
  private desvincularCompra(): void {
    const doc = this.documento();
    if (!doc || this.desvinculando()) return;
    const r = this.t().entities.documentoRecibido.desvincularCompra;
    this.desvinculando.set(true);
    this.service.desvincularCompra(doc.id).subscribe({
      next: () => {
        this.desvinculando.set(false);
        this.toast.success(r.exito.title, r.exito.desc.replace('{numero}', doc.numero));
        this.recarga.update((n) => n + 1);
      },
      error: (err: unknown) => {
        this.desvinculando.set(false);
        this.toast.error(r.fallo, parseRedEDocError(err, r.fallo).mensajes.join(' '));
      },
    });
  }

  /**
   * La compra quedó grabada: se cae en su ficha, para revisar lo que quedó (la
   * regla de «al guardar se cae en la ficha»). Sin id en la respuesta, se queda
   * aquí y se recarga: el documento ya figura como registrado.
   */
  protected onCompraRegistrada(compraId: number | null): void {
    const ruta = compraId !== null ? this.compraRuta(String(compraId)) : null;
    if (ruta) {
      void this.router.navigate(ruta);
      return;
    }
    this.recarga.update((n) => n + 1);
  }

  /** Ficha de la factura de compra; `referencia_externa` es su id. */
  private compraRuta(id: string | null): readonly string[] | null {
    const slug = this.tenant.currentSlug();
    if (!slug || !id || !/^\d+$/.test(id)) return null;
    return ['/t', slug, 'compra', 'factura-compra', 'detalle', id];
  }

  protected onBack(): void {
    const slug = this.tenant.currentSlug();
    if (!slug) return;
    void this.router.navigate([
      '/t',
      slug,
      currentModuleId(this.activeModule),
      ...RECEPCION_DOCUMENTOS,
    ]);
  }
}
