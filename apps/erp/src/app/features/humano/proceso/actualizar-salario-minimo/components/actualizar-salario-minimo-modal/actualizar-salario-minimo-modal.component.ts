import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import { InputNumberModule } from 'primeng/inputnumber';
import {
  FormErrorService,
  I18nService,
  ToastService,
  formatCantidad,
  formatCop,
} from '@reddoc/core';
import { FieldErrorComponent, FocusInvalidDirective } from '@reddoc/ui';
import type { AppDict } from '@erp/i18n';
import { ActualizarSalarioMinimoService } from '../../actualizar-salario-minimo.service';
import type { SalarioMinimoActual } from '../../actualizar-salario-minimo.model';

/** Datos con los que la página abre el modal: lo configurado hoy. */
export interface ActualizarSalarioMinimoModalData {
  readonly actual: SalarioMinimoActual;
}

/**
 * Pide el salario mínimo y el auxilio de transporte nuevos y los aplica. Bajo cada
 * campo va el valor de hoy y cuánto cambia, que delata un cero de más: el modal es
 * la confirmación, no hay otra encima.
 *
 * El proceso solo sube contratos, así que no deja poner un salario menor al
 * actual: la configuración quedaría por debajo de ellos.
 *
 * Cierra con la respuesta del backend; al cancelar, con `null`.
 */
@Component({
  selector: 'app-actualizar-salario-minimo-modal',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    ButtonModule,
    InputNumberModule,
    FieldErrorComponent,
    FocusInvalidDirective,
  ],
  templateUrl: './actualizar-salario-minimo-modal.component.html',
})
export class ActualizarSalarioMinimoModalComponent {
  private readonly service = inject(ActualizarSalarioMinimoService);
  private readonly formErrors = inject(FormErrorService);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(FormBuilder);
  private readonly destroyRef = inject(DestroyRef);
  private readonly ref = inject(DynamicDialogRef);
  private readonly config =
    inject<DynamicDialogConfig<ActualizarSalarioMinimoModalData>>(DynamicDialogConfig);
  private readonly i18n = inject<I18nService<AppDict>>(I18nService);

  protected readonly t = this.i18n.t;
  protected readonly formatCop = formatCop;

  protected readonly actual = (this.config.data as ActualizarSalarioMinimoModalData).actual;
  protected readonly isSaving = signal(false);

  protected readonly form = this.fb.group({
    salario_minimo: this.fb.control<number | null>(null, [
      Validators.required,
      Validators.min(this.actual.salario || 1),
    ]),
    auxilio_transporte: this.fb.control<number | null>(null, [
      Validators.required,
      Validators.min(0),
    ]),
  });

  private readonly valores = toSignal(this.form.valueChanges, { initialValue: this.form.value });

  protected readonly variacionSalario = computed(() =>
    variacion(this.actual.salario, this.valores().salario_minimo),
  );
  protected readonly variacionAuxilio = computed(() =>
    variacion(this.actual.auxilio, this.valores().auxilio_transporte),
  );

  protected readonly salarioMensajes = computed(() => {
    const { required, menorAlActual, mayorACero } =
      this.t().entities.actualizarSalarioMinimo.validation;
    // Sin salario configurado (0) no hay "actual" con qué comparar.
    return { required, min: this.actual.salario ? menorAlActual : mayorACero };
  });

  protected onSubmit(): void {
    const { salario_minimo, auxilio_transporte } = this.form.getRawValue();
    if (this.form.invalid || this.isSaving()) return;
    if (salario_minimo === null || auxilio_transporte === null) return;

    const { error } = this.t().entities.actualizarSalarioMinimo.toasts;
    this.isSaving.set(true);
    this.service
      .aplicar({ salario_minimo, auxilio_transporte })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res) => {
          this.isSaving.set(false);
          // Un `ejecutado: false` es un fallo aunque la petición haya respondido 200.
          if (!res.ejecutado) {
            this.toast.error(error.title, error.desc);
            return;
          }
          this.ref.close(res);
        },
        error: (err: unknown) => {
          this.isSaving.set(false);
          this.formErrors.handle(this.form, err, error.title);
        },
      });
  }

  protected onClose(): void {
    this.ref.close(null);
  }
}

/** `+8,52 %`. Vacío mientras no se escribe, o si no hay valor previo con qué comparar. */
function variacion(antes: number, despues: number | null | undefined): string {
  if (despues == null || antes <= 0) return '';
  const pct = ((despues - antes) / antes) * 100;
  return `${pct > 0 ? '+' : ''}${formatCantidad(pct)} %`;
}
