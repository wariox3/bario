import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  output,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ConfirmationService } from 'primeng/api';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { I18nService, ToastService } from '@reddoc/core';
import type { AppDict } from '@erp/i18n';
import { parseRedEDocError } from '@erp/features/asistente-electronico/rededoc-error';
import {
  buscarAccionRecepcion,
  type AccionDirecta,
  type AccionRecepcionId,
} from '../../documento-recibido.acciones';
import type { DocumentoRecibido } from '../../documento-recibido.model';
import { DocumentoRecibidoService } from '../../documento-recibido.service';
import {
  RegistrarEventoDialogComponent,
  type EventoRegistrado,
  type FacturaAceptada,
  type OperacionRecepcion,
} from '../registrar-evento-dialog/registrar-evento-dialog.component';

/** Una acción terminó: cuál, y si salió bien (una eliminada exitosa saca de la ficha). */
export interface CambioRecepcion {
  readonly accion: AccionRecepcionId;
  readonly exito: boolean;
}

/**
 * Ejecuta las acciones de `documento-recibido.acciones.ts` sobre un documento:
 * la confirmación, el diálogo de eventos y aceptación, la petición y el aviso.
 * La lista y la ficha lo montan una vez, llaman a `ejecutar` y recargan con
 * `cambio`: así una acción se comporta igual en las dos pantallas.
 *
 * Las peticiones van sin toast del interceptor y aquí se avisa cualquier status:
 * el 400 trae el motivo de RedEDoc (plazos, eventos previos…), que el
 * interceptor no muestra.
 */
@Component({
  selector: 'app-recepcion-acciones',
  standalone: true,
  imports: [ConfirmDialogModule, RegistrarEventoDialogComponent],
  providers: [ConfirmationService],
  template: `
    <p-confirmDialog />
    <app-registrar-evento-dialog
      [(visible)]="dialogoVisible"
      [documento]="documento()"
      [operacion]="operacion()"
      (registrado)="onEventoRegistrado($event)"
      (aceptada)="onAceptada($event)"
    />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RecepcionAccionesComponent {
  private readonly service = inject(DocumentoRecibidoService);
  private readonly toast = inject(ToastService);
  private readonly confirmation = inject(ConfirmationService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly t = inject<I18nService<AppDict>>(I18nService).t;

  /** La acción terminó (bien o mal) y el documento pudo cambiar: hay que recargarlo. */
  readonly cambio = output<CambioRecepcion>();

  protected readonly dialogoVisible = signal(false);
  protected readonly documento = signal<DocumentoRecibido | null>(null);
  protected readonly operacion = signal<OperacionRecepcion | null>(null);

  private readonly ejecutandoAccion = signal<AccionRecepcionId | null>(null);
  /** Acción directa en curso: la ficha deshabilita sus botones mientras tanto. */
  readonly ejecutando = this.ejecutandoAccion.asReadonly();

  /** Ejecuta la acción si el documento la admite; lo imposible no hace nada. */
  ejecutar(accionId: string, doc: DocumentoRecibido): void {
    const accion = buscarAccionRecepcion(accionId);
    if (!accion?.habilitada(doc)) return;
    switch (accion.tipo) {
      case 'evento':
        this.abrirDialogo(doc, accion.codigo);
        break;
      case 'aceptacion':
        this.abrirDialogo(doc, 'aceptar');
        break;
      case 'directa':
        this.solicitar(accion, doc);
        break;
    }
  }

  private abrirDialogo(doc: DocumentoRecibido, operacion: OperacionRecepcion): void {
    this.documento.set(doc);
    this.operacion.set(operacion);
    this.dialogoVisible.set(true);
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
    this.avisarPersona(personaGuardada);
    this.cambio.emit({ accion: this.accionDeEvento(), exito: true });
  }

  /**
   * Solo la aceptación completa se avisa con toast: si se detuvo o se cortó, el
   * diálogo queda abierto contándolo. En todos los casos el documento cambió.
   */
  protected onAceptada(aceptada: FacturaAceptada): void {
    if (aceptada.tipo === 'respuesta') {
      const a = this.t().entities.documentoRecibido.registrarEvento.aceptacion;
      if (aceptada.respuesta.completa) {
        this.toast.success(
          a.exito.title,
          aceptada.personaGuardada === 'si' ? a.exito.descConPersona : a.exito.desc,
        );
      }
      this.avisarPersona(aceptada.personaGuardada);
    }
    this.cambio.emit({ accion: 'aceptar', exito: true });
  }

  private avisarPersona(personaGuardada: EventoRegistrado['personaGuardada']): void {
    if (personaGuardada !== 'fallo') return;
    const r = this.t().entities.documentoRecibido.registrarEvento;
    this.toast.warn(r.personaNoGuardada.title, r.personaNoGuardada.desc);
  }

  /** Qué acción abrió el diálogo de evento suelto, para quien escucha `cambio`. */
  private accionDeEvento(): AccionRecepcionId {
    switch (this.operacion()) {
      case '030':
        return 'acuse';
      case '032':
        return 'recibo';
      case '031':
        return 'reclamar';
      default:
        return 'aceptar';
    }
  }

  /** Confirma (si la acción lo pide) y ejecuta. */
  private solicitar(accion: AccionDirecta, doc: DocumentoRecibido): void {
    const textos = this.t().entities.documentoRecibido.acciones[accion.id];
    if (!accion.confirmar || !textos.confirmar) {
      this.ejecutarDirecta(accion, doc);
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
      accept: () => this.ejecutarDirecta(accion, doc),
    });
  }

  private ejecutarDirecta(accion: AccionDirecta, doc: DocumentoRecibido): void {
    if (this.ejecutando()) return;
    const textos = this.t().entities.documentoRecibido.acciones[accion.id];
    this.ejecutandoAccion.set(accion.id);
    accion
      .ejecutar(this.service, doc)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.ejecutandoAccion.set(null);
          if (textos.exito)
            this.toast.success(
              textos.exito.title,
              textos.exito.desc.replace('{numero}', doc.numero),
            );
          this.cambio.emit({ accion: accion.id, exito: true });
        },
        error: (err: unknown) => {
          this.ejecutandoAccion.set(null);
          const fallo = this.t().entities.documentoRecibido.accionFallo;
          this.toast.error(
            textos.fallo ?? fallo.title,
            parseRedEDocError(err, fallo.desc).mensajes.join(' '),
          );
          // Un 400 suele ser que el documento ya cambió de estado: se pone al día.
          this.cambio.emit({ accion: accion.id, exito: false });
        },
      });
  }
}
