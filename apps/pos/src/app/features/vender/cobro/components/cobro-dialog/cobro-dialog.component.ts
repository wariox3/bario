import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Injector,
  afterNextRender,
  computed,
  effect,
  inject,
  model,
  output,
  signal,
  untracked,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  type AbstractControl,
  FormArray,
  FormBuilder,
  type FormControl,
  type FormGroup,
  ReactiveFormsModule,
  type ValidationErrors,
  Validators,
} from '@angular/forms';
import { ConfirmationService } from 'primeng/api';
import { AutoFocus } from 'primeng/autofocus';
import { DialogModule } from 'primeng/dialog';
import { InputNumberModule } from 'primeng/inputnumber';
import {
  I18nService,
  ToastService,
  asesorLabel,
  extractErrorMessage,
  type ErpSelectOption,
} from '@reddoc/core';
import {
  ErpApiSelectComponent,
  ErpAsesorSelectComponent,
  FieldErrorComponent,
  FocusInvalidDirective,
} from '@reddoc/ui';
import type { AppDict } from '@pos/i18n';
import { ConfiguracionCajaStore } from '../../../../configuracion/configuracion-caja.store';
import { TurnoActualStore } from '../../../../turno/turno-actual.store';
import { CarritosStore } from '../../../carrito/carritos.store';
import { ajustarPagos } from '../../cobro.mapper';
import { CobroService } from '../../cobro.service';
import {
  CatalogoCobroError,
  CobroError,
  PagosDistintosError,
  type FaseCobro,
  type SolicitudCobro,
} from '../../cobro.model';
import { LotesInsuficientesError } from '../../lotes-cobro';
import {
  CuentasCobroService,
  cuentaPropuesta,
  cuentasDelMedio,
  type CuentaCobro,
} from '../../cuentas-cobro';
import type { PagoCobro } from '../../pago-cobro.model';
import { repartir, type MontoMedio } from '../../reparto';
import { cambio, sugerenciasEfectivo } from '../../efectivo';
import { MEDIOS_PAGO_POS, medioPago, type MedioPagoId, type MedioPagoPos } from '../../medios-pago';
import { VentaPosService } from '../../../../../core/documento/venta-pos.service';

/** El backend admite 100 en `soporte`. */
const SOPORTE_MAX = 100;
/** Pagos por transferencia que admite una venta. */
const TRANSFERENCIAS_MAX = 3;
const REFERENCIA_MAX = 40;
/**
 * El backend admite 500 en `comentario`; se dejan 150 libres para las referencias
 * de las transferencias (hasta tres de 40, más su prefijo), que se le suman al guardar.
 */
const COMENTARIO_MAX = 350;

const FORMATO_PESOS = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

type Vista = 'cobro' | 'exito' | 'pendiente';

type EstadoCuentas = 'cargando' | 'listo' | 'error';

/** Venta ya cobrada: lo que la pantalla de éxito necesita aunque el carrito ya no exista. */
interface VentaCobrada {
  readonly documentoId: number;
  readonly total: number;
  readonly pagos: readonly PagoCobro[];
  /** Efectivo recibido en mano; `null` si no se pagó nada en efectivo. */
  readonly recibido: number | null;
  readonly cambio: number;
}

/** Una fila del cobro. En efectivo, `monto` es lo recibido en mano. */
type FilaPago = FormGroup<{
  medio: FormControl<MedioPagoId>;
  monto: FormControl<number | null>;
  cuenta: FormControl<ErpSelectOption | null>;
  referencia: FormControl<string>;
}>;

/** De qué venta y de quién: va en la cabecera para no cobrar la pestaña equivocada. */
interface Encabezado {
  readonly venta: string;
  readonly cliente: string;
  readonly identificacion: string;
}

/**
 * La opción del contacto trae la etiqueta `identificación - nombre` (así la arma
 * el selector); la cabecera las muestra en dos líneas.
 */
function partirContacto(etiqueta: string): { nombre: string; identificacion: string } {
  const corte = etiqueta.indexOf(' - ');
  if (corte < 0) return { nombre: etiqueta, identificacion: '' };
  return { identificacion: etiqueta.slice(0, corte), nombre: etiqueta.slice(corte + 3) };
}

/**
 * Cobro de la venta activa (diseño «A · Base refinada»).
 *
 * - **Cobro.** Total, medio de pago (cuatro tarjetas con atajo F1–F4), lo
 *   recibido con billetes sugeridos y el cambio a entregar o lo que falta.
 *   El asesor viene de la configuración. La cuenta sale del medio: el
 *   selector solo ofrece las de su tipo (caja para efectivo, banco para el
 *   resto) y propone la única o la última que usó esta caja. Enter cobra.
 * - **Transferencia** entra a una cuenta de banco; la referencia del comprobante
 *   (opcional) va al comentario del documento, porque el pago no tiene dónde
 *   guardarla.
 * - **Pago combinado.** No es un modo que se elija antes: si lo escrito no cubre
 *   el total, lo que falta se completa con otro medio (F6) y cada pago pasa a ser
 *   una fila. Un solo efectivo y hasta tres transferencias. Editar una fila no
 *   mueve las demás: la banda dice cuánto falta o cuánto se devuelve.
 * - **Más información.** Soporte y comentario de la venta, opcionales y
 *   plegados: salen en la tirilla. La referencia de la transferencia se suma
 *   al comentario.
 * - **Crédito y débito** se ven apagados y no se pueden elegir (tampoco con
 *   F3/F4). Su formulario (datáfono y aprobación) ya está para cuando se
 *   habiliten.
 * - **Éxito.** El cambio a entregar y el documento; Enter abre una venta nueva.
 * - **Pendiente.** Si el cobro falla después de crear el documento, la venta
 *   queda marcada con él: reintentar retoma donde quedó, descartar lo borra.
 */
@Component({
  selector: 'app-cobro-dialog',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    NgTemplateOutlet,
    ReactiveFormsModule,
    AutoFocus,
    DialogModule,
    InputNumberModule,
    ErpApiSelectComponent,
    ErpAsesorSelectComponent,
    FieldErrorComponent,
    FocusInvalidDirective,
  ],
  // La cabecera de PrimeNG va oculta (frame del modal recibo), y con ella su
  // cierre por Escape: se cablea aquí, salvo mientras el cobro está en curso.
  host: {
    '(document:keydown.escape)': 'onEscape()',
    '(document:keydown)': 'onTecla($event)',
  },
  templateUrl: './cobro-dialog.component.html',
  styles: [
    `
      /*
        El dialog se teletransporta al body, pero la encapsulacion emulada viaja
        en el atributo del propio elemento: estos estilos lo alcanzan. El frame
        (.pos-cobro-dialog) vive en styles.scss.
      */
      :host {
        display: contents;
      }

      @keyframes lineaIn {
        from {
          opacity: 0;
          transform: translateY(6px);
        }
        to {
          opacity: 1;
          transform: none;
        }
      }

      /* El recibo se escribe solo, como en el acuse del ERP: menos de medio segundo. */
      .linea {
        animation: lineaIn 0.34s cubic-bezier(0.16, 1, 0.3, 1) both;
      }

      @media (prefers-reduced-motion: reduce) {
        .linea {
          animation: none;
        }
      }
    `,
  ],
})
export class CobroDialogComponent {
  private readonly fb = inject(FormBuilder);
  private readonly i18n = inject<I18nService<AppDict>>(I18nService);
  private readonly toast = inject(ToastService);
  private readonly confirmation = inject(ConfirmationService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly injector = inject(Injector);
  private readonly carritos = inject(CarritosStore);
  private readonly configuracion = inject(ConfiguracionCajaStore);
  private readonly turnoActual = inject(TurnoActualStore);
  private readonly cobroService = inject(CobroService);
  private readonly ventas = inject(VentaPosService);
  private readonly cuentasCobro = inject(CuentasCobroService);

  protected readonly t = this.i18n.t;

  readonly visible = model(false);
  /** Se cobró una venta: la caja refresca el stock del catálogo. */
  readonly cobrada = output<void>();

  protected readonly medios = MEDIOS_PAGO_POS;

  protected readonly vista = signal<Vista>('cobro');
  protected readonly encabezado = signal<Encabezado | null>(null);
  protected readonly fase = signal<FaseCobro | null>(null);
  protected readonly error = signal<string | null>(null);
  protected readonly ventaCobrada = signal<VentaCobrada | null>(null);
  protected readonly imprimiendo = signal(false);
  protected readonly descargando = signal(false);
  protected readonly descartando = signal(false);

  protected readonly procesando = computed(() => this.fase() !== null || this.descartando());
  protected readonly total = computed(() => this.carritos.resumen().total);
  /**
   * La venta suma $0 (precios en cero): el backend rechaza un pago de $0, así
   * que no se cobra; y si ya quedó un documento, reintentar no puede terminar.
   */
  protected readonly sinValor = computed(() => this.total() <= 0);
  protected readonly cobroPendiente = this.carritos.cobroPendiente;
  protected readonly sugerencias = computed(() => sugerenciasEfectivo(this.total()));

  /** El diálogo ya no existe: un cobro que termina después no emite nada. */
  private destruido = false;

  /** Las filas del cobro: una con un solo medio, varias en un pago combinado. */
  protected readonly pagos = new FormArray<FilaPago>([]);
  private readonly montos = signal<readonly MontoMedio[]>([]);

  /** Medio de la primera fila: el elegido en las tarjetas cuando hay una sola. */
  protected readonly medio = computed(() => medioPago(this.montos()[0]?.medio ?? 'efectivo'));
  protected readonly combinado = computed(() => this.montos().length > 1);
  protected readonly reparto = computed(() => repartir(this.montos(), this.total()));
  private readonly conEfectivo = computed(() => this.montos().some((m) => m.medio === 'efectivo'));

  /** Medios con los que se puede completar lo que falta; vacío si no falta nada. */
  protected readonly completarCon = computed<readonly MedioPagoPos[]>(() => {
    if (this.sinValor() || this.reparto().faltante <= 0) return [];
    const transferencias = this.montos().filter((m) => m.medio === 'transferencia').length;
    return MEDIOS_PAGO_POS.filter((m) => {
      if (!m.habilitado) return false;
      return m.id === 'efectivo' ? !this.conEfectivo() : transferencias < TRANSFERENCIAS_MAX;
    });
  });

  /** Cuentas bancarias del tenant; se piden cada vez que se abre el cobro. */
  private readonly cuentas = signal<readonly CuentaCobro[]>([]);
  protected readonly estadoCuentas = signal<EstadoCuentas>('cargando');
  /** Las que admite cada tipo de medio: lo único que ofrece el selector de su fila. */
  protected readonly cuentasPorTipo = computed(() => ({
    caja: cuentasDelMedio(this.cuentas(), medioPago('efectivo')),
    banco: cuentasDelMedio(this.cuentas(), medioPago('transferencia')),
  }));

  protected readonly form = this.fb.group({
    pagos: this.pagos,
    soporte: this.fb.nonNullable.control('', Validators.maxLength(SOPORTE_MAX)),
    comentario: this.fb.nonNullable.control('', Validators.maxLength(COMENTARIO_MAX)),
    asesor: this.fb.control<ErpSelectOption | null>(null),
  });

  protected readonly soporteMax = SOPORTE_MAX;
  protected readonly comentarioMax = COMENTARIO_MAX;
  protected readonly referenciaMax = REFERENCIA_MAX;

  /**
   * «Más información» abierta. No se cierra al preparar otra venta: la caja que
   * la usa la encuentra abierta en el siguiente cobro.
   */
  protected readonly masInfoAbierta = signal(false);
  private readonly soporte = signal('');
  private readonly comentario = signal('');
  protected readonly comentarioLargo = computed(() => this.comentario().length);
  /** Lo que ya se escribió, para verlo con la banda cerrada. */
  protected readonly resumenMasInfo = computed(() =>
    [this.soporte().trim(), this.comentario().trim()].filter(Boolean).join(' · '),
  );

  constructor() {
    this.pagos.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.alCambiarPagos());
    this.form.controls.soporte.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((valor) => this.soporte.set(valor));
    this.form.controls.comentario.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((valor) => this.comentario.set(valor));

    this.destroyRef.onDestroy(() => (this.destruido = true));

    // Cada vez que se abre, arranca limpio con los valores de la caja.
    effect(() => {
      if (!this.visible()) return;
      untracked(() => this.preparar());
    });
  }

  /** Pesos sin centavos cuando no los hay: en la caja `$ 47.600` se lee mejor que `,00`. */
  protected formatear(valor: number): string {
    return FORMATO_PESOS.format(valor);
  }

  protected readonly chipActivo = 'border-brand-blue bg-[#e8f6ff] text-brand-blue';
  protected readonly chipReposo =
    'border-[#e9edf2] bg-white text-brand-text hover:border-brand-blue hover:text-brand-blue';

  /**
   * Solo se eligen los medios habilitados: los demás se ven apagados. Al cambiar
   * de medio la fila vuelve al total, con la cuenta propuesta para ese medio o
   * vacía para elegirla. En un pago combinado no hay un medio que cambiar.
   */
  protected elegirMedio(medio: MedioPagoPos): void {
    if (this.procesando() || this.combinado()) return;
    if (!medio.habilitado || medio.id === this.medio().id) return;
    this.pagos.at(0).reset({ medio: medio.id, monto: this.total(), cuenta: null, referencia: '' });
    this.proponerCuentas();
    this.error.set(null);
  }

  /** Suma una fila con lo que falta por cubrir, y el foco en su monto por si se ajusta. */
  protected completar(medio: MedioPagoPos): void {
    if (this.procesando() || !this.completarCon().includes(medio)) return;
    this.pagos.push(this.crearFila(medio.id, this.reparto().faltante));
    this.proponerCuentas();
    this.error.set(null);
    this.enfocar(`cobro-monto-${this.pagos.length - 1}`);
  }

  protected quitarPago(indice: number): void {
    if (this.procesando() || !this.combinado()) return;
    this.pagos.removeAt(indice);
    this.enfocar('cobro-monto-0');
  }

  protected nombreMedio(pago: PagoCobro): string {
    return this.t().vender.cobro.medios[pago.medio];
  }

  protected medioDe(fila: FilaPago): MedioPagoPos {
    return medioPago(fila.controls.medio.value);
  }

  private crearFila(medio: MedioPagoId, monto: number): FilaPago {
    return this.fb.group({
      medio: this.fb.nonNullable.control(medio),
      monto: this.fb.control<number | null>(monto, [
        Validators.required,
        (control) => this.validarMonto(control),
      ]),
      cuenta: this.fb.control<ErpSelectOption | null>(null, Validators.required),
      referencia: this.fb.nonNullable.control('', Validators.maxLength(REFERENCIA_MAX)),
    });
  }

  /**
   * El monto de una fila frente a las demás. Lee los controles y no `montos()`,
   * que se actualiza después de validar. Lo que falta se marca en una sola fila:
   * la del efectivo, o la última si no hay.
   */
  private validarMonto(control: AbstractControl): ValidationErrors | null {
    const filas = this.pagos.controls;
    const fila = filas.find((f) => f.controls.monto === control);
    if (!fila || control.value === null) return null;
    const reparto = repartir(
      filas.map((f) => ({ medio: f.controls.medio.value, monto: f.controls.monto.value })),
      this.total(),
    );
    const esEfectivo = fila.controls.medio.value === 'efectivo';
    if (esEfectivo && filas.length > 1 && reparto.porCubrir <= 0) return { cubierto: true };
    if (!esEfectivo && reparto.exceso > 0) return { exceso: true };
    const responsable =
      filas.find((f) => f.controls.medio.value === 'efectivo') ?? filas[filas.length - 1];
    if (reparto.faltante > 0 && fila === responsable) return { insuficiente: true };
    return control.value <= 0 ? { minimo: true } : null;
  }

  /** Cambiar un monto cambia lo que les toca a los demás: se revalidan todos. */
  private alCambiarPagos(): void {
    for (const fila of this.pagos.controls) {
      fila.controls.monto.updateValueAndValidity({ emitEvent: false });
    }
    this.montos.set(this.pagos.getRawValue().map(({ medio, monto }) => ({ medio, monto })));
  }

  private enfocar(id: string): void {
    afterNextRender(() => document.getElementById(id)?.focus(), { injector: this.injector });
  }

  protected cargarCuentas(): void {
    this.estadoCuentas.set('cargando');
    this.cuentasCobro
      .cuentas()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (cuentas) => {
          this.cuentas.set(cuentas);
          this.estadoCuentas.set('listo');
          this.proponerCuentas();
        },
        error: () => this.estadoCuentas.set('error'),
      });
  }

  /**
   * Propone la cuenta de las filas que no tienen. Dos transferencias de una misma
   * venta suelen ir a bancos distintos: se propone entre las que aún no se usan.
   */
  private proponerCuentas(): void {
    for (const fila of this.pagos.controls) {
      if (fila.controls.cuenta.value !== null) continue;
      const medio = this.medioDe(fila);
      const cuentas = this.cuentasPorTipo()[medio.cuenta];
      const usadas = this.pagos.controls.map((f) => f.controls.cuenta.value?.id);
      const libres = cuentas.filter((c) => !usadas.includes(c.id));
      const cuenta = cuentaPropuesta(
        libres.length > 0 ? libres : cuentas,
        this.cuentasCobro.recordada(medio.id),
      );
      fila.controls.cuenta.setValue(cuenta);
      fila.controls.cuenta.markAsUntouched();
    }
  }

  /** F1–F4 eligen el medio de pago mientras se está cobrando; F6 completa lo que falta. */
  protected onTecla(event: KeyboardEvent): void {
    if (!this.visible() || this.vista() !== 'cobro') return;
    if (event.key === 'F6') {
      event.preventDefault();
      const [medio] = this.completarCon();
      if (medio) this.completar(medio);
      return;
    }
    const indice = ['F1', 'F2', 'F3', 'F4'].indexOf(event.key);
    if (indice < 0 || indice >= this.medios.length) return;
    event.preventDefault();
    this.elegirMedio(this.medios[indice]);
  }

  /**
   * Al desplegarla a mano se salta al soporte. Sin autofocus en la plantilla:
   * abierta desde la venta anterior, le robaría el foco a lo recibido.
   */
  protected toggleMasInfo(): void {
    this.masInfoAbierta.update((abierta) => !abierta);
    if (!this.masInfoAbierta()) return;
    this.enfocar('cobro-soporte');
  }

  protected usarMonto(monto: number): void {
    this.pagos.at(0).controls.monto.setValue(monto);
  }

  protected onCobrar(): void {
    if (this.procesando()) return;
    if (this.sinValor()) {
      this.error.set(this.t().vender.cobro.errores.sinValor);
      return;
    }
    if (this.form.invalid) return;
    this.ejecutar();
  }

  protected onReintentar(): void {
    if (this.procesando() || this.sinValor()) return;
    this.ejecutar();
  }

  protected onDescartar(): void {
    const pendiente = this.cobroPendiente();
    if (!pendiente) return;
    const tx = this.t().vender.cobro.pendiente.descartarConfirm;
    const uuid = this.carritos.activo().uuid;
    this.confirmation.confirm({
      header: tx.header,
      message: tx.message,
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: tx.aceptar,
      rejectLabel: this.t().vender.carrito.cancelar,
      acceptButtonProps: { severity: 'danger' },
      rejectButtonProps: { severity: 'secondary', outlined: true },
      accept: () => {
        this.descartando.set(true);
        this.error.set(null);
        this.ventas
          .eliminar(pendiente.documentoId)
          // Sin atarse al diálogo: si se cierra a mitad, la venta igual se desbloquea.
          .subscribe({
            next: () => {
              this.descartando.set(false);
              this.carritos.limpiarCobro(uuid);
              this.vista.set('cobro');
            },
            error: (err: unknown) => {
              this.descartando.set(false);
              this.error.set(extractErrorMessage(err, this.t().vender.cobro.errores.descartar));
            },
          });
      },
    });
  }

  protected onImprimir(): void {
    const venta = this.ventaCobrada();
    if (!venta || this.imprimiendo()) return;
    this.imprimiendo.set(true);
    this.ventas
      .imprimir(venta.documentoId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => this.imprimiendo.set(false),
        error: () => {
          this.imprimiendo.set(false);
          const tx = this.t().vender.cobro.errores.imprimir;
          this.toast.error(tx.title, tx.desc);
        },
      });
  }

  protected onDescargar(): void {
    const venta = this.ventaCobrada();
    if (!venta || this.descargando()) return;
    this.descargando.set(true);
    this.ventas
      .descargar(venta.documentoId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => this.descargando.set(false),
        error: () => {
          this.descargando.set(false);
          const tx = this.t().vender.cobro.errores.descargar;
          this.toast.error(tx.title, tx.desc);
        },
      });
  }

  protected onEscape(): void {
    // Con la confirmación de descartar encima, Escape es de ella: cierra solo esa.
    if (!this.visible() || document.querySelector('.p-confirmdialog')) return;
    this.cerrar();
  }

  /** PrimeNG enfoca lo primero que encuentra, la X: en la caja se empieza por el monto. */
  protected alMostrar(): void {
    if (this.vista() === 'cobro') this.enfocar('cobro-monto-0');
  }

  protected cerrar(): void {
    if (this.procesando()) return;
    this.visible.set(false);
  }

  private preparar(): void {
    const config = this.configuracion.configuracion();
    this.fase.set(null);
    this.error.set(null);
    this.ventaCobrada.set(null);
    const venta = this.carritos.activo();
    const contacto = partirContacto(venta.contacto?.nombre ?? '');
    this.encabezado.set({
      venta: venta.nombre,
      cliente: contacto.nombre,
      identificacion: contacto.identificacion,
    });
    this.form.reset({ asesor: config.asesor, soporte: '', comentario: '' });
    this.pagos.clear({ emitEvent: false });
    this.pagos.push(this.crearFila('efectivo', this.total()));
    this.vista.set(this.cobroPendiente() ? 'pendiente' : 'cobro');
    this.cargarCuentas();
  }

  private ejecutar(): void {
    const solicitud = this.armarSolicitud();
    if (!solicitud) return;
    const uuid = solicitud.venta.uuid;
    const total = this.total();
    const recibido = this.recibidoEnMano();
    this.error.set(null);
    // Se recuerdan al empezar, no al terminar: son las que la caja está usando.
    for (const pago of solicitud.pagos) {
      this.cuentasCobro.recordar(pago.medio, pago.cuentaBanco.id);
    }

    this.cobroService
      .cobrar(solicitud)
      // Sin `takeUntilDestroyed` a propósito: si el diálogo se destruye a mitad del
      // cobro (se navega a otra sección, se rota la tablet), cortar el pipeline
      // dejaría un documento creado sin marcar la venta como pendiente, y el
      // siguiente intento duplicaría la factura. El cobro termina igual y sus
      // efectos quedan en `CarritosStore`, que vive en la raíz.
      .subscribe({
        next: (evento) => {
          if (evento.tipo === 'fase') {
            this.fase.set(evento.fase);
            return;
          }
          this.fase.set(null);
          // Se pagó el total del documento guardado; si difiere del carrito, el
          // comprobante y el cambio salen de ese.
          const cobrado = evento.total ?? total;
          const pagos = ajustarPagos(solicitud.pagos, cobrado);
          const efectivo = pagos.find((p) => p.medio === 'efectivo');
          this.ventaCobrada.set({
            documentoId: evento.documentoId,
            total: cobrado,
            pagos,
            recibido: efectivo ? recibido : null,
            cambio: efectivo ? cambio(recibido, efectivo.monto) : 0,
          });
          this.carritos.cerrarCobrada(uuid);
          this.vista.set('exito');
          if (!this.destruido) this.cobrada.emit();
        },
        error: (err: unknown) => this.alFallar(err, uuid, solicitud.pagos, recibido),
      });
  }

  /** Efectivo recibido: el del cobro que se retoma, o el escrito en el formulario. */
  private recibidoEnMano(): number {
    return this.cobroPendiente()?.recibido ?? this.reparto().recibido;
  }

  private alFallar(
    err: unknown,
    uuid: string,
    pagos: readonly PagoCobro[],
    recibido: number,
  ): void {
    this.fase.set(null);
    const errores = this.t().vender.cobro.errores;
    if (!(err instanceof CobroError)) {
      this.error.set(errores.generico);
      return;
    }
    if (err.causa instanceof CatalogoCobroError) {
      this.error.set(errores.plazoContado);
    } else if (err.causa instanceof PagosDistintosError) {
      this.error.set(errores.pagosDistintos);
    } else if (err.causa instanceof LotesInsuficientesError) {
      const { item, disponible, cantidad } = err.causa;
      this.error.set(
        errores.lotes
          .replace('{item}', item)
          .replace('{disponible}', String(disponible))
          .replace('{cantidad}', String(cantidad)),
      );
    } else {
      this.error.set(extractErrorMessage(err.causa, errores.generico));
    }
    // El documento ya existe: la venta queda marcada para retomar, no para duplicar.
    if (err.documentoId !== null) {
      this.carritos.registrarCobro(uuid, {
        documentoId: err.documentoId,
        pagado: err.pagado,
        pagos,
        recibido,
      });
      this.vista.set('pendiente');
    }
  }

  private armarSolicitud(): SolicitudCobro | null {
    const config = this.configuracion.configuracion();
    const { asesor, soporte, comentario } = this.form.getRawValue();
    const tx = this.t().vender.cobro;
    const documentoTipoId = this.carritos.tipoDocumento();
    if (documentoTipoId === null || config.almacen === null) {
      this.error.set(tx.errores.configuracion);
      return null;
    }
    const turno = this.turnoActual.turno();
    if (turno === null) {
      this.error.set(tx.errores.turno);
      return null;
    }
    // Retomar usa los pagos con que se empezó. El formulario ya exige las cuentas:
    // que falten solo pasa al retomar un cobro viejo, guardado sin sus pagos.
    const pagos = this.cobroPendiente()?.pagos ?? this.pagosEscritos();
    if (pagos === null) {
      this.error.set(tx.errores.cuenta);
      return null;
    }
    const notas = [comentario.trim(), this.notaReferencias()].filter(Boolean).join(' · ');
    return {
      venta: this.carritos.activo(),
      turno: turno.id,
      documentoTipoId,
      pagos,
      almacen: config.almacen,
      sede: config.sede,
      asesor: asesor ? { id: asesor.id, nombre: asesorLabel(asesor) } : null,
      soporte: soporte.trim() || null,
      comentario: notas || null,
    };
  }

  /**
   * Las filas como pagos, con el efectivo de último (ver `ajustarPagos`). En
   * efectivo se registra lo que cubre: el cambio se devuelve, no entra a la cuenta.
   */
  private pagosEscritos(): readonly PagoCobro[] | null {
    const filas = this.pagos.getRawValue();
    const ordenadas = [
      ...filas.filter((f) => f.medio !== 'efectivo'),
      ...filas.filter((f) => f.medio === 'efectivo'),
    ];
    const pagos: PagoCobro[] = [];
    for (const { medio, monto, cuenta } of ordenadas) {
      if (cuenta === null) return null;
      pagos.push({
        medio,
        cuentaBanco: cuenta,
        monto: medio === 'efectivo' ? this.reparto().efectivo : (monto ?? 0),
      });
    }
    return pagos;
  }

  /** «Transferencia, ref. A, B»: el pago no tiene dónde guardar su referencia. */
  private notaReferencias(): string {
    const referencias = this.pagos
      .getRawValue()
      .filter((f) => f.medio === 'transferencia')
      .map((f) => f.referencia.trim())
      .filter(Boolean);
    if (referencias.length === 0) return '';
    return `${this.t().vender.cobro.transferencia.comentario} ${referencias.join(', ')}`;
  }
}
