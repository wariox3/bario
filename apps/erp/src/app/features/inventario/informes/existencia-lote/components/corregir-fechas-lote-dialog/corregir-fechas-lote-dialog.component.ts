import {
  Component,
  DestroyRef,
  computed,
  effect,
  inject,
  input,
  model,
  output,
  signal,
} from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { DatePickerModule } from 'primeng/datepicker';
import { DialogModule } from 'primeng/dialog';
import { finalize } from 'rxjs';
import {
  I18nService,
  ToastService,
  extractErrorMessage,
  formatFechaCorta,
  fromIsoDate,
  toIsoDate,
} from '@reddoc/core';
import { MascaraFechaDirective } from '@reddoc/ui';
import type { AppDict } from '@erp/i18n';
import { ExistenciaLoteService } from '../../existencia-lote.service';
import type { CorregirFechasLotePayload, ExistenciaLote } from '../../existencia-lote.model';

/**
 * Diálogo **Corregir fechas** de un lote, abierto desde su fila del informe.
 *
 * El cambio aplica al lote en **todos** los almacenes donde esté —la fecha es
 * del lote, no de la fila—; los documentos conservan la que se digitó en ellos.
 * Solo viaja la fecha que cambió, y dejarla vacía la borra.
 *
 * Es una acción, no un formulario de master: va con `errorToast: false` y el
 * `error:` avisa cualquier status con el mensaje del backend (p. ej. el 403 de
 * quien no está en el grupo Inventario, o el 404 «El item no tiene ese lote»).
 */
@Component({
  selector: 'app-corregir-fechas-lote-dialog',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    DialogModule,
    ButtonModule,
    DatePickerModule,
    MascaraFechaDirective,
  ],
  templateUrl: './corregir-fechas-lote-dialog.component.html',
  styles: ':host { display: contents; }',
})
export class CorregirFechasLoteDialogComponent {
  private readonly fb = inject(FormBuilder);
  private readonly service = inject(ExistenciaLoteService);
  private readonly toast = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly i18n = inject<I18nService<AppDict>>(I18nService);

  protected readonly t = this.i18n.t;

  readonly visible = model<boolean>(false);
  /** Fila del informe cuyo lote se corrige. */
  readonly lote = input<ExistenciaLote | null>(null);
  /** Se emite tras guardar, para que el informe recargue. */
  readonly done = output<void>();

  protected readonly processing = signal(false);

  protected readonly form = this.fb.group({
    fecha_vence: this.fb.control<Date | null>(null),
    fecha_fabricacion: this.fb.control<Date | null>(null),
  });

  private readonly valor = toSignal(this.form.valueChanges, {
    initialValue: this.form.getRawValue(),
  });

  /** Qué fecha difiere de la que tiene el lote: bajo ella se muestra la anterior. */
  protected readonly cambio = computed(() => {
    const lote = this.lote();
    const valor = this.valor();
    return {
      vence: !!lote && toIsoDate(valor.fecha_vence ?? null) !== (lote.fecha_vence ?? null),
      fabricacion:
        !!lote && toIsoDate(valor.fecha_fabricacion ?? null) !== (lote.fecha_fabricacion ?? null),
    };
  });

  /** La fabricación no puede quedar después del vencimiento. */
  protected readonly invertidas = computed(() => {
    const { fecha_vence, fecha_fabricacion } = this.valor();
    return !!fecha_vence && !!fecha_fabricacion && fecha_fabricacion > fecha_vence;
  });

  constructor() {
    // Cada apertura arranca con las fechas actuales del lote.
    effect(() => {
      const lote = this.lote();
      if (!this.visible() || !lote) return;
      this.form.reset({
        fecha_vence: fromIsoDate(lote.fecha_vence),
        fecha_fabricacion: fromIsoDate(lote.fecha_fabricacion),
      });
    });
  }

  protected submit(): void {
    const lote = this.lote();
    if (!lote || this.processing() || this.invertidas()) return;

    const payload = this.cambios(lote);
    // Nada cambió: no hay qué mandar (el backend exige al menos una fecha).
    if (!payload) {
      this.visible.set(false);
      return;
    }

    const dict = this.t().entities.existenciaLote.corregirFechas;
    this.processing.set(true);
    this.service
      .corregirFechas(payload)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.processing.set(false)),
      )
      .subscribe({
        next: (res) => {
          this.toast.success(
            dict.toasts.success.title,
            dict.toasts.success.desc.replace('{n}', String(res?.actualizados ?? 0)),
          );
          this.visible.set(false);
          this.done.emit();
        },
        error: (err: unknown) => {
          this.toast.error(
            dict.toasts.error.title,
            extractErrorMessage(err, dict.toasts.error.desc),
          );
        },
      });
  }

  /** «Antes: 30/09/2027», o que el lote no tenía esa fecha. */
  protected antes(iso: string | null): string {
    const m = this.t().entities.existenciaLote.corregirFechas;
    return iso ? `${m.antes} ${formatFechaCorta(iso, '')}` : m.antesSinFecha;
  }

  /** Body con solo las fechas que cambiaron; `null` si no cambió ninguna. */
  private cambios(lote: ExistenciaLote): CorregirFechasLotePayload | null {
    const value = this.form.getRawValue();
    const vence = toIsoDate(value.fecha_vence);
    const fabricacion = toIsoDate(value.fecha_fabricacion);
    const cambiaVence = vence !== (lote.fecha_vence ?? null);
    const cambiaFabricacion = fabricacion !== (lote.fecha_fabricacion ?? null);
    if (!cambiaVence && !cambiaFabricacion) return null;
    return {
      item_id: lote.item_id,
      lote: lote.lote,
      ...(cambiaVence ? { fecha_vence: vence } : {}),
      ...(cambiaFabricacion ? { fecha_fabricacion: fabricacion } : {}),
    };
  }
}
