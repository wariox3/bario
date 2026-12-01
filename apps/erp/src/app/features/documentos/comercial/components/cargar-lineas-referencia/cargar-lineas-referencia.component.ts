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
  toLineaCalculo,
  type ComercialDetalleRead,
  type PagoRead,
} from '@reddoc/core';
import type { AppDict } from '@erp/i18n';
import type { DocumentoPagosComponent } from '@erp/features/documentos/pagos/components/documento-pagos/documento-pagos.component';
import type { PagoFormRawValue } from '@erp/features/documentos/pagos/pago.form';
import { pagoReadToFormValue } from '@erp/features/documentos/pagos/pago.mapper';
import type { ComercialDocumentoDetallesComponent } from '../comercial-documento-detalles/comercial-documento-detalles.component';

/**
 * Botón "Cargar líneas" que acompaña al select de documento referencia de una
 * nota: reemplaza las líneas de la nota por las del documento referenciado (la
 * factura que devuelve, o el documento soporte que ajusta).
 *
 * - Si la nota ya tiene líneas con ítem pide confirmación; una fila vacía no
 *   cuenta, no hay nada que perder.
 * - El reemplazo lo hace la tabla (`reemplazarLineas`), siempre en memoria: en
 *   edición las líneas viejas se borran y las nuevas se crean recién al guardar
 *   la nota, así que salir sin guardar la deja como estaba.
 * - Los pagos del documento referenciado solo se copian si el form pasa su tabla
 *   de pagos (`pagos`): los documentos POS, que devuelven en caja por el mismo
 *   medio con que se cobró (`cargaPagosReferencia`). Entran como pagos nuevos de
 *   la nota, sin los anulados y recortados al total de las líneas cargadas. El
 *   resto de notas no los copia (el legacy sí, y la nota crédito quedaba con
 *   dinero que pertenece a la factura).
 *
 * Usa el `ConfirmationService` del formulario que lo contiene (el que pinta el
 * `<p-confirmdialog>`).
 */
@Component({
  selector: 'app-cargar-lineas-referencia',
  standalone: true,
  imports: [ButtonModule],
  template: `
    <p-button
      type="button"
      icon="pi pi-download"
      [label]="t().entities.comercialDetalle.cargarReferencia.button"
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

  /** Id del documento referenciado; sin él el botón queda deshabilitado. */
  readonly referenciaId = input<number | null>(null);
  /** Tabla de líneas de la nota: hace el reemplazo. */
  readonly tabla = input.required<ComercialDocumentoDetallesComponent | undefined>();
  /** Tabla de pagos de la nota: si llega, también se reemplazan los pagos. */
  readonly pagos = input<DocumentoPagosComponent | undefined>(undefined);
  /** Deshabilita el botón mientras el formulario guarda (la tabla ocupada ya lo bloquea). */
  readonly disabled = input<boolean>(false);

  protected readonly cargando = signal(false);

  /** Sin referencia, con el form guardando o con la tabla persistiendo líneas no se carga. */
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
    const textos = this.t().entities.comercialDetalle.cargarReferencia;
    this.confirmation.confirm({
      header: textos.confirmHeader,
      message: this.pagos() ? textos.confirmMessageConPagos : textos.confirmMessage,
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: textos.confirmAccept,
      rejectLabel: this.t().common.actions.cancel,
      accept: () => this.cargar(referenciaId, tabla),
    });
  }

  private cargar(referenciaId: number, tabla: ComercialDocumentoDetallesComponent): void {
    const toasts = this.t().entities.comercialDetalle.cargarReferencia.toasts;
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

/**
 * Pagos vigentes del documento referenciado como filas nuevas, sin pasar de
 * `total`: se toman en orden y el que cruza el total se recorta; los que sobran no
 * entran. Así una devolución parcial no nace con pagos que exceden la nota.
 */
function recortarPagos(pagos: readonly PagoRead[], total: number): readonly PagoFormRawValue[] {
  const filas: PagoFormRawValue[] = [];
  let restante = Math.round(total * 100) / 100;
  for (const pago of pagos) {
    if (pago.estado_anulado || restante <= 0) continue;
    const fila = pagoReadToFormValue(pago);
    const monto = Math.min(fila.pago, restante);
    if (monto <= 0) continue;
    filas.push({ ...fila, id: null, pago: monto });
    restante = Math.round((restante - monto) * 100) / 100;
  }
  return filas;
}
