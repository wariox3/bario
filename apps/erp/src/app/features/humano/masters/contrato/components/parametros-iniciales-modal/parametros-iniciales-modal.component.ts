import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { DatePickerModule } from 'primeng/datepicker';
import { MascaraFechaDirective } from '@reddoc/ui';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import { FormErrorService, I18nService, ToastService, fromIsoDate, toIsoDate } from '@reddoc/core';
import type { AppDict } from '@erp/i18n';
import { ContratoService, type FechasUltimoPago } from '../../contrato.service';

/** Datos con los que la ficha abre el modal: las cuatro fechas que ya tiene. */
export interface ParametrosInicialesModalData {
  readonly contratoId: number;
  readonly empleado: string | null;
  readonly fechaUltimoPago: string | null;
  readonly fechaUltimoPagoPrima: string | null;
  readonly fechaUltimoPagoCesantia: string | null;
  readonly fechaUltimoPagoVacacion: string | null;
  /** Terminado ya tiene liquidación: el modal avisa que hay que reliquidarla. */
  readonly terminado: boolean;
}

/**
 * Las cuatro **fechas de último pago** del contrato: general, prima, cesantía y
 * vacación.
 *
 * Deciden desde cuándo se liquida cada prestación. Se pueden corregir también con
 * el contrato terminado, pero su liquidación no se recalcula sola: hay que
 * reliquidarla, y por eso el modal lo avisa.
 *
 * Ninguna es obligatoria — un contrato nuevo no tiene pagos previos y el backend
 * acepta nulo.
 */
@Component({
  selector: 'app-parametros-iniciales-modal',
  standalone: true,
  imports: [ReactiveFormsModule, ButtonModule, DatePickerModule, MascaraFechaDirective],
  templateUrl: './parametros-iniciales-modal.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ParametrosInicialesModalComponent {
  private readonly fb = inject(FormBuilder);
  private readonly service = inject(ContratoService);
  private readonly toast = inject(ToastService);
  private readonly formErrors = inject(FormErrorService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly ref = inject(DynamicDialogRef);
  private readonly config =
    inject<DynamicDialogConfig<ParametrosInicialesModalData>>(DynamicDialogConfig);
  private readonly i18n = inject<I18nService<AppDict>>(I18nService);

  protected readonly t = this.i18n.t;
  protected readonly datos = this.config.data as ParametrosInicialesModalData;

  protected readonly isSaving = signal(false);

  protected readonly form = this.fb.group({
    fecha_ultimo_pago: this.fb.control<Date | null>(fromIsoDate(this.datos.fechaUltimoPago)),
    fecha_ultimo_pago_prima: this.fb.control<Date | null>(
      fromIsoDate(this.datos.fechaUltimoPagoPrima),
    ),
    fecha_ultimo_pago_cesantia: this.fb.control<Date | null>(
      fromIsoDate(this.datos.fechaUltimoPagoCesantia),
    ),
    fecha_ultimo_pago_vacacion: this.fb.control<Date | null>(
      fromIsoDate(this.datos.fechaUltimoPagoVacacion),
    ),
  });

  protected onSubmit(): void {
    if (this.isSaving()) return;

    const cambios = this.fechasCambiadas();
    if (Object.keys(cambios).length === 0) {
      this.ref.close();
      return;
    }

    const toasts = this.t().entities.contrato.parametrosIniciales.toasts;

    this.isSaving.set(true);
    this.service
      .actualizarFechasUltimoPago({ contrato_id: this.datos.contratoId, ...cambios })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.isSaving.set(false);
          this.toast.success(toasts.success.title, toasts.success.desc);
          this.ref.close(true);
        },
        error: (err: unknown) => {
          this.isSaving.set(false);
          this.formErrors.handle(this.form, err, toasts.error.title);
        },
      });
  }

  protected onCancel(): void {
    this.ref.close();
  }

  /**
   * Solo las fechas distintas a las que tenía el contrato: el backend valida todas
   * las que recibe, y una vieja que nadie tocó no debe impedir guardar las demás.
   * Un campo que se vació sí es un cambio: viaja como `null`, "sin pago previo".
   */
  private fechasCambiadas(): Partial<FechasUltimoPago> {
    const raw = this.form.getRawValue();
    const originales: FechasUltimoPago = {
      fecha_ultimo_pago: this.datos.fechaUltimoPago,
      fecha_ultimo_pago_prima: this.datos.fechaUltimoPagoPrima,
      fecha_ultimo_pago_cesantia: this.datos.fechaUltimoPagoCesantia,
      fecha_ultimo_pago_vacacion: this.datos.fechaUltimoPagoVacacion,
    };
    const cambios: { -readonly [K in keyof FechasUltimoPago]?: FechasUltimoPago[K] } = {};
    for (const campo of Object.keys(originales) as (keyof FechasUltimoPago)[]) {
      const fecha = toIsoDate(raw[campo]);
      if (fecha !== originales[campo]) cambios[campo] = fecha;
    }
    return cambios;
  }
}
