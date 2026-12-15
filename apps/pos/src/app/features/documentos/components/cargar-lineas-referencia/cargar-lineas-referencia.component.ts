import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { forkJoin, finalize, map, of } from 'rxjs';
import { ConfirmationService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import {
  DocumentoDetalleService,
  DocumentoPagoService,
  I18nService,
  ToastService,
  calcularResumen,
  lineaReferenciaToFormValue,
  recortarPagos,
  toLineaCalculo,
  type ComercialDetalleRead,
} from '@reddoc/core';
import type { DocumentoPagosComponent } from '@reddoc/feature-documentos';
import type { AppDict } from '@pos/i18n';
import type { LineasDocumentoComponent } from '../lineas-documento/lineas-documento.component';

/**
 * Botón «Cargar líneas» junto al select de la factura de una nota: reemplaza las
 * líneas de la nota por las de la factura y, si el form pasa su tabla de pagos,
 * también los pagos (sin los anulados y recortados al total de las líneas). Es el
 * del ERP (`CargarLineasReferenciaComponent`) sobre la tabla de líneas del POS.
 *
 * - Si la nota ya tiene líneas con ítem pide confirmación; una fila vacía no
 *   cuenta, no hay nada que perder.
 * - El reemplazo es en memoria: en edición las líneas viejas se borran y las
 *   nuevas se crean al guardar la nota, así que salir sin guardar la deja igual.
 *
 * `cargarDe(id)` carga sin pasar por el botón: lo usa «Devolver», que abre la
 * nota con la factura ya elegida. Usa el `ConfirmationService` del formulario.
 */
@Component({
  selector: 'app-cargar-lineas-referencia',
  imports: [ButtonModule],
  template: `
    <p-button
      type="button"
      icon="pi pi-download"
      [label]="t().documentos.formulario.cargarReferencia.button"
      severity="secondary"
      [outlined]="true"
      size="small"
      [loading]="cargando()"
      [disabled]="bloqueado()"
      (onClick)="onCargar()"
    />
  `,
  styleUrl: './cargar-lineas-referencia.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CargarLineasReferenciaComponent {
  private readonly detalleService = inject(DocumentoDetalleService);
  private readonly pagoService = inject(DocumentoPagoService);
  private readonly confirmation = inject(ConfirmationService);
  private readonly toast = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly i18n = inject<I18nService<AppDict>>(I18nService);

  protected readonly t = this.i18n.t;

  /** Id de la factura elegida; sin ella el botón queda deshabilitado. */
  readonly referenciaId = input<number | null>(null);
  /** Tabla de líneas de la nota: hace el reemplazo. */
  readonly tabla = input.required<LineasDocumentoComponent | undefined>();
  /** Tabla de pagos de la nota: si llega, también se reemplazan los pagos. */
  readonly pagos = input<DocumentoPagosComponent | undefined>(undefined);
  /** Deshabilita el botón mientras el formulario guarda. */
  readonly disabled = input<boolean>(false);

  protected readonly cargando = signal(false);

  protected readonly bloqueado = computed(
    () =>
      this.referenciaId() == null ||
      this.disabled() ||
      (this.tabla()?.ocupado() ?? false) ||
      (this.pagos()?.ocupado() ?? false),
  );

  protected onCargar(): void {
    const referenciaId = this.referenciaId();
    const tabla = this.tabla();
    if (referenciaId == null || !tabla || this.cargando()) return;
    if (
      !tabla
        .detalles()
        .getRawValue()
        .some((line) => line.item != null)
    ) {
      this.cargar(referenciaId, tabla);
      return;
    }
    const textos = this.t().documentos.formulario.cargarReferencia;
    this.confirmation.confirm({
      header: textos.confirmHeader,
      message: this.pagos() ? textos.confirmMessageConPagos : textos.confirmMessage,
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: textos.confirmAccept,
      rejectLabel: this.t().common.actions.cancel,
      accept: () => this.cargar(referenciaId, tabla),
    });
  }

  /** Carga las líneas (y pagos) de esa factura sin confirmar: la nota está recién abierta. */
  cargarDe(referenciaId: number): void {
    const tabla = this.tabla();
    if (!tabla || this.cargando()) return;
    this.cargar(referenciaId, tabla);
  }

  private cargar(referenciaId: number, tabla: LineasDocumentoComponent): void {
    const toasts = this.t().documentos.formulario.cargarReferencia.toasts;
    const pagosTabla = this.pagos();
    this.cargando.set(true);
    forkJoin({
      lineas: this.detalleService.listarPorDocumento<ComercialDetalleRead>(referenciaId),
      pagos: pagosTabla ? this.pagoService.listarPorDocumento(referenciaId) : of(null),
    })
      .pipe(
        map(({ lineas, pagos }) => {
          const values = lineas.map(lineaReferenciaToFormValue);
          if (values.length === 0) return 0;
          tabla.reemplazarLineas(values);
          if (pagosTabla && pagos) {
            const total = calcularResumen(values.map(toLineaCalculo)).total;
            pagosTabla.reemplazarPagos(recortarPagos(pagos, total));
          }
          return values.length;
        }),
        finalize(() => this.cargando.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (cargadas) => {
          if (cargadas === 0) {
            this.toast.warn(toasts.sinLineas.title, toasts.sinLineas.desc);
            return;
          }
          tabla.detalles().markAsDirty();
          const exito = pagosTabla ? toasts.successConPagos : toasts.success;
          this.toast.success(exito.title, exito.desc);
        },
        error: () => this.toast.error(toasts.error.title, toasts.error.desc),
      });
  }
}
