import {
  type ElementRef,
  Component,
  DestroyRef,
  Injector,
  afterNextRender,
  computed,
  effect,
  inject,
  input,
  model,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import {
  type AbstractControl,
  FormArray,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  type ValidationErrors,
  type ValidatorFn,
  Validators,
} from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { DatePickerModule } from 'primeng/datepicker';
import { DialogModule } from 'primeng/dialog';
import { InputNumberModule } from 'primeng/inputnumber';
import { InputTextModule } from 'primeng/inputtext';
import { TooltipModule } from 'primeng/tooltip';
import { type Observable, finalize, map, startWith } from 'rxjs';
import {
  I18nService,
  LoteService,
  formatFechaCorta,
  fromIsoDate,
  normalizarCodigoLote,
  repartirFefo,
  sumaLotes,
  toIsoDate,
  type LoteLinea,
  type LoteOpcion,
  type ModoLotes,
} from '@reddoc/core';
import { FieldErrorComponent, MascaraFechaDirective } from '@reddoc/ui';
import type { FormularioDocumentoTranslationsHost } from '../../i18n';

/** Máximo del código de lote en el backend (`CharField(max_length=50)`). */
const LOTE_MAX_LENGTH = 50;

/** Fila del modo entrada: el lote se digita. */
type LoteGroup = FormGroup<{
  lote: FormControl<string>;
  cantidad: FormControl<number | null>;
  fecha_vence: FormControl<Date | null>;
  fecha_fabricacion: FormControl<Date | null>;
}>;

/** Fila del modo selección: un lote existente y cuánto se toma de él. */
interface FilaSeleccion {
  readonly opcion: LoteOpcion;
  /** `null` cuando el lote ya estaba en la línea pero no llegó en la consulta. */
  readonly maximo: number | null;
  readonly cantidad: FormControl<number | null>;
}

/** La fabricación no puede ser posterior al vencimiento. */
const fechasEnOrden: ValidatorFn = (group: AbstractControl): ValidationErrors | null => {
  const vence = group.get('fecha_vence')?.value as Date | null;
  const fabricacion = group.get('fecha_fabricacion')?.value as Date | null;
  return vence && fabricacion && fabricacion > vence ? { fechasInvertidas: true } : null;
};

/** Un mismo código no puede repetirse en la línea (el backend lo rechaza). */
const sinRepetidos: ValidatorFn = (array: AbstractControl): ValidationErrors | null => {
  const codigos = (array as FormArray<LoteGroup>).controls
    .map((g) => normalizarCodigoLote(g.controls.lote.value))
    .filter(Boolean);
  return new Set(codigos).size === codigos.length ? null : { repetidos: true };
};

function crearLoteGroup(lote?: Partial<LoteLinea>): LoteGroup {
  return new FormGroup(
    {
      lote: new FormControl(lote?.lote ?? '', {
        nonNullable: true,
        validators: [Validators.required, Validators.maxLength(LOTE_MAX_LENGTH)],
      }),
      cantidad: new FormControl<number | null>(lote?.cantidad ?? null, {
        validators: [Validators.required, Validators.min(0.000001)],
      }),
      fecha_vence: new FormControl<Date | null>(fromIsoDate(lote?.fecha_vence)),
      fecha_fabricacion: new FormControl<Date | null>(fromIsoDate(lote?.fecha_fabricacion)),
    },
    { validators: fechasEnOrden },
  );
}

/**
 * Diálogo **Lotes de la línea**. Dos formas de capturar, según de dónde sale la
 * mercancía:
 *
 * - **Entrada** (compra, entrada de almacén, la línea que entra de un traslado):
 *   la persona digita cada lote que recibe —código, cantidad y fechas—.
 * - **Selección** (factura, salida, remisión, la línea que sale de un traslado,
 *   y cualquier línea que **afecta** a otra): se elige de lotes que ya existen.
 *   Salen de `seleccionar/` (los que tienen disponible en el almacén de la
 *   línea). Al abrir sin lotes se propone el reparto FEFO: primero el que vence
 *   antes.
 * - **Pendientes**: si la línea **afecta** a otra que tiene lotes (una factura
 *   que importa una remisión), solo puede tomar de esos lotes y hasta lo que les
 *   queda (`lotes-pendientes/`). Si la afectada no tiene lotes (un pedido), el
 *   backend deja el lote libre y el diálogo vuelve al modo del documento.
 *
 * No persiste nada: al aplicar devuelve los lotes y la tabla los deja en la
 * línea. La suma puede no cuadrar con la cantidad: el borrador lo admite y el
 * backend lo rechaza al aprobar, así que se avisa pero no se bloquea.
 */
@Component({
  selector: 'lib-lotes-linea-dialog',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    DialogModule,
    ButtonModule,
    InputTextModule,
    InputNumberModule,
    DatePickerModule,
    MascaraFechaDirective,
    TooltipModule,
    FieldErrorComponent,
  ],
  templateUrl: './lotes-linea-dialog.component.html',
  styles: ':host { display: contents; }',
})
export class LotesLineaDialogComponent {
  private readonly injector = inject(Injector);
  /** La lista de lotes del modo entrada, con su propio scroll. */
  private readonly lista = viewChild<ElementRef<HTMLElement>>('lista');

  private readonly i18n = inject<I18nService<FormularioDocumentoTranslationsHost>>(I18nService);
  private readonly loteService = inject(LoteService);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly t = this.i18n.t;

  readonly visible = model<boolean>(false);
  /** Etiqueta del ítem de la línea, para el encabezado. */
  readonly item = input<string>('');
  /** Cantidad de la línea: lo que los lotes deben sumar. */
  readonly cantidad = input<number | null>(null);
  readonly lotes = input<readonly LoteLinea[]>([]);
  readonly modo = input<ModoLotes>('entrada');
  /** Ítem de la línea: de él se consultan los lotes en el modo selección. */
  readonly itemId = input<number | null>(null);
  /** Almacén de la línea. Sin él se listan los lotes de todos los almacenes. */
  readonly almacenId = input<number | null>(null);
  /** Línea que esta línea afecta: los lotes salen de lo que le queda pendiente. */
  readonly afectadoId = input<number | null>(null);

  /** Lotes confirmados; la tabla los asigna a la línea. */
  readonly aplicar = output<LoteLinea[]>();

  /**
   * De dónde salen los lotes. `null` mientras se averigua si la línea afectada
   * tiene lotes pendientes.
   */
  protected readonly fuente = signal<'entrada' | 'disponibles' | 'pendientes' | null>(null);
  /** Se elige entre lotes existentes en vez de digitarlos. */
  protected readonly seleccion = computed(() => {
    const fuente = this.fuente();
    return fuente === 'disponibles' || fuente === 'pendientes';
  });

  // ── Modo entrada ──────────────────────────────────────────────────────────
  protected readonly form = new FormArray<LoteGroup>([], { validators: sinRepetidos });
  /**
   * Lotes del ítem con saldo en cualquier almacén, por código. Sus fechas ya
   * están fijadas: el backend rechaza recibirlos con otras, así que al digitar
   * uno de estos códigos sus fechas se llenan y se bloquean.
   */
  private readonly conocidos = signal<ReadonlyMap<string, LoteOpcion>>(new Map());

  // ── Modo selección ────────────────────────────────────────────────────────
  protected readonly filas = signal<readonly FilaSeleccion[]>([]);
  protected readonly cargando = signal(false);
  protected readonly errorCarga = signal(false);
  /** Hay filas de otros almacenes (la línea no tiene almacén): se muestra la columna. */
  protected readonly variosAlmacenes = computed(() => this.almacenId() == null);

  /** Se intentó aplicar con errores: se muestran los de todas las filas. */
  protected readonly intentado = signal(false);
  /** Sube con cada cambio de las cantidades de la selección (son controles sueltos). */
  private readonly cambiosSeleccion = signal(0);

  private readonly valorEntrada = toSignal(
    this.form.valueChanges.pipe(
      startWith(null),
      map(() => this.lotesDeEntrada()),
    ),
    { initialValue: [] as LoteLinea[] },
  );

  protected readonly suma = computed(() => {
    this.cambiosSeleccion();
    return sumaLotes(this.seleccion() ? this.lotesDeSeleccion() : this.valorEntrada());
  });
  protected readonly cuadra = computed(() => this.suma() === (this.cantidad() ?? 0));

  constructor() {
    // Cada apertura parte de los lotes de la línea.
    effect(() => {
      if (!this.visible()) return;
      const lotes = this.lotes();
      untracked(() => this.iniciar(lotes));
    });
  }

  protected agregar(): void {
    const restante = (this.cantidad() ?? 0) - this.suma();
    this.form.push(this.nuevaFila({ cantidad: restante > 0 ? restante : null }));
    // La lista scrollea aparte: el foco en el código nuevo la lleva hasta él.
    afterNextRender(
      () =>
        this.lista()
          ?.nativeElement.querySelector<HTMLInputElement>('tbody tr:last-child input')
          ?.focus(),
      { injector: this.injector },
    );
  }

  protected quitar(index: number): void {
    this.form.removeAt(index);
  }

  /** Reparte la cantidad de la línea desde el lote que vence antes. */
  protected sugerirFefo(): void {
    const filas = this.filas();
    const reparto = repartirFefo(
      this.cantidad(),
      filas.map((f) => ({ lote: f.opcion.lote, maximo: f.maximo ?? 0 })),
    );
    for (const fila of filas) fila.cantidad.setValue(reparto.get(fila.opcion.lote) ?? null);
  }

  protected confirmar(): void {
    const invalido = this.seleccion()
      ? this.filas().some((f) => f.cantidad.invalid)
      : this.form.invalid;
    if (invalido) {
      this.intentado.set(true);
      this.form.markAllAsTouched();
      for (const fila of this.filas()) fila.cantidad.markAsTouched();
      return;
    }
    this.aplicar.emit(this.seleccion() ? this.lotesDeSeleccion() : this.lotesDeEntrada());
    this.visible.set(false);
  }

  protected formatCantidad(valor: number | null): string {
    return (valor ?? 0).toLocaleString('es-CO', { maximumFractionDigits: 6 });
  }

  protected fecha(iso: string | null): string {
    return formatFechaCorta(iso, '');
  }

  private iniciar(lotes: readonly LoteLinea[]): void {
    this.intentado.set(false);
    this.filas.set([]);
    this.errorCarga.set(false);
    const afectadoId = this.afectadoId();
    if (afectadoId == null) {
      this.iniciarSinAfectado(lotes);
      return;
    }
    this.fuente.set(null);
    this.consultar(this.loteService.pendientes(afectadoId), (opciones) => {
      if (opciones.length > 0) {
        this.fuente.set('pendientes');
        this.armarFilas(opciones, lotes);
      } else {
        this.iniciarSinAfectado(lotes);
      }
    });
  }

  private iniciarSinAfectado(lotes: readonly LoteLinea[]): void {
    const itemId = this.itemId();
    if (this.modo() === 'salida' && itemId != null) {
      this.fuente.set('disponibles');
      this.consultar(this.loteService.disponibles(itemId, this.almacenId()), (opciones) =>
        this.armarFilas(opciones, lotes),
      );
      return;
    }
    this.fuente.set('entrada');
    this.iniciarEntrada(lotes);
  }

  private consultar(
    consulta: Observable<LoteOpcion[]>,
    alLlegar: (opciones: LoteOpcion[]) => void,
  ): void {
    this.cargando.set(true);
    consulta
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.cargando.set(false)),
      )
      .subscribe({ next: alLlegar, error: () => this.errorCarga.set(true) });
  }

  private iniciarEntrada(lotes: readonly LoteLinea[]): void {
    this.form.clear({ emitEvent: false });
    // Sin lotes, una fila con la cantidad completa: lo común es recibir un solo lote.
    const filas = lotes.length > 0 ? lotes : [{ cantidad: this.cantidad() }];
    for (const lote of filas) this.form.push(this.nuevaFila(lote), { emitEvent: false });
    this.form.updateValueAndValidity();
    this.cargarConocidos();
  }

  /** El código digitado es de un lote que ya tiene saldo: sus fechas vienen de él. */
  protected esConocido(fila: LoteGroup): boolean {
    return this.conocidos().has(normalizarCodigoLote(fila.controls.lote.value));
  }

  private nuevaFila(lote?: Partial<LoteLinea>): LoteGroup {
    const fila = crearLoteGroup(lote);
    fila.controls.lote.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.fijarFechas(fila));
    this.fijarFechas(fila);
    return fila;
  }

  /**
   * Sin almacén: las fechas son del lote, no del almacén, y basta que tenga saldo
   * en uno para que no se puedan contradecir. Un lote agotado no llega y queda
   * libre, igual que en el backend, que en ese caso reemplaza sus fechas.
   */
  private cargarConocidos(): void {
    this.conocidos.set(new Map());
    const itemId = this.itemId();
    if (itemId == null) return;
    this.loteService
      .disponibles(itemId, null)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((opciones) => {
        this.conocidos.set(new Map(opciones.map((o) => [o.lote, o])));
        for (const fila of this.form.controls) this.fijarFechas(fila);
      });
  }

  /**
   * Llena y bloquea las fechas que el lote ya tiene. Una fecha que el lote no
   * tiene queda libre: el backend acepta completarla. Si el código deja de ser
   * el de un lote conocido, se liberan y se vacían las que se habían llenado.
   */
  private fijarFechas(fila: LoteGroup): void {
    const conocido = this.conocidos().get(normalizarCodigoLote(fila.controls.lote.value));
    for (const campo of ['fecha_vence', 'fecha_fabricacion'] as const) {
      const control = fila.controls[campo];
      const fija = conocido?.[campo] ?? null;
      if (fija) {
        control.setValue(fromIsoDate(fija), { emitEvent: false });
        control.disable({ emitEvent: false });
      } else if (control.disabled) {
        control.enable({ emitEvent: false });
        control.setValue(null, { emitEvent: false });
      }
    }
    fila.updateValueAndValidity();
  }

  /**
   * Una fila por cada lote del que la línea puede tomar. Los que la línea ya
   * tenía y no llegaron (p. ej. agotados por otro documento) se conservan sin
   * máximo, para que la persona los vea y los quite.
   */
  private armarFilas(opciones: readonly LoteOpcion[], lotes: readonly LoteLinea[]): void {
    const actuales = new Map(lotes.map((l) => [l.lote, l]));
    const filas: FilaSeleccion[] = opciones.map((opcion) =>
      this.crearFila(opcion, opcion.maximo, actuales.get(opcion.lote)?.cantidad ?? null),
    );
    const vistos = new Set(opciones.map((o) => o.lote));
    for (const lote of lotes) {
      if (vistos.has(lote.lote)) continue;
      filas.push(this.crearFila({ ...lote, maximo: 0 }, null, lote.cantidad));
    }
    this.filas.set(filas);
    if (lotes.length === 0) this.sugerirFefo();
    this.cambiosSeleccion.update((n) => n + 1);
  }

  private crearFila(
    opcion: LoteOpcion,
    maximo: number | null,
    cantidad: number | null,
  ): FilaSeleccion {
    const validators = [Validators.min(0)];
    if (maximo != null) validators.push(Validators.max(maximo));
    const control = new FormControl<number | null>(cantidad, { validators });
    control.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.cambiosSeleccion.update((n) => n + 1));
    return { opcion, maximo, cantidad: control };
  }

  private lotesDeEntrada(): LoteLinea[] {
    return this.form.controls.map((g) => {
      const v = g.getRawValue();
      return {
        lote: normalizarCodigoLote(v.lote),
        cantidad: v.cantidad,
        fecha_vence: toIsoDate(v.fecha_vence),
        fecha_fabricacion: toIsoDate(v.fecha_fabricacion),
      };
    });
  }

  /** Solo los lotes de los que se toma algo; las fechas son las del lote (informativas). */
  private lotesDeSeleccion(): LoteLinea[] {
    return this.filas()
      .filter((f) => (f.cantidad.value ?? 0) > 0)
      .map((f) => ({
        lote: f.opcion.lote,
        cantidad: f.cantidad.value,
        fecha_vence: f.opcion.fecha_vence,
        fecha_fabricacion: f.opcion.fecha_fabricacion,
      }));
  }
}
