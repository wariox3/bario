import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  model,
  output,
  signal,
  untracked,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { HttpErrorResponse } from '@angular/common/http';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { CheckboxModule } from 'primeng/checkbox';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { I18nService, SELECT_ENDPOINTS, TenantService, type ErpSelectOption } from '@reddoc/core';
import { ErpApiSelectComponent, FieldErrorComponent, FocusInvalidDirective } from '@reddoc/ui';
import { catchError, map, of, switchMap } from 'rxjs';
import type { AppDict } from '@erp/i18n';
import { parseRedEDocError } from '@erp/features/asistente-electronico/rededoc-error';
import { COMPRA_CAMPOS } from '@erp/features/configuracion/configuracion.constants';
import {
  compraFormToRecepcionPersona,
  configuracionToCompraForm,
} from '@erp/features/configuracion/configuracion.mapper';
import { ConfiguracionService } from '@erp/features/configuracion/configuracion.service';
import type { DocumentoRecibido, RadianEstado } from '../../documento-recibido.model';
import { DocumentoRecibidoService } from '../../documento-recibido.service';
import {
  CONCEPTOS_RECLAMO,
  EVENTOS_ACEPTACION,
  type AceptarFacturaRespuesta,
  type EventoRadian,
  type EventoRadianCodigo,
  type EventoRadianConcepto,
  type EventoRadianEstado,
  type RecepcionPersona,
  type RegistrarEventoPayload,
} from '../../evento-radian.model';
import { etapaAceptacion } from '../../documento-recibido.acciones';

/**
 * Qué hace el diálogo: registrar un evento suelto, o `aceptar` la factura con
 * la cadena 030 → 032 → 033 en una sola petición.
 */
export type OperacionRecepcion = EventoRadianCodigo | 'aceptar';

/** Operaciones que llevan persona que recibe, obligatoria. */
const CON_PERSONA: readonly OperacionRecepcion[] = ['030', '032', 'aceptar'];

/** Operaciones que cierran el proceso: aceptar o reclamar, uno excluye al otro. */
const CIERRAN: readonly OperacionRecepcion[] = ['033', '031', 'aceptar'];

/** Eventos de la cadena que ya quedaron registrados en cada etapa del documento. */
const REGISTRADOS_ANTES: Record<RadianEstado, readonly EventoRadianCodigo[]> = {
  sin_eventos: [],
  acuse: ['030'],
  recibo: ['030', '032'],
  aceptada: ['030', '032', '033'],
  reclamada: ['030', '032'],
};

/**
 * Status con que la petición se corta sin que RedEDoc haya respondido (red,
 * gateway, timeout de nginx): los eventos pueden seguir su curso allá.
 */
const SIN_RESPUESTA: ReadonlySet<number> = new Set([0, 502, 503, 504]);

/**
 * Cómo queda cada evento de la cadena en el diálogo de aceptación: ya estaba
 * (`previo`), se va a enviar (`porEnviar`), cómo quedó al enviarlo, o no se
 * envió porque la cadena se detuvo antes (`noEnviado`).
 */
export type PasoAceptacion = 'previo' | 'porEnviar' | 'noEnviado' | EventoRadianEstado;

const PASO_TONO: Record<PasoAceptacion, { readonly punto: string; readonly icono: string }> = {
  previo: { punto: 'bg-emerald-500 text-white', icono: 'pi pi-check' },
  registrado: { punto: 'bg-emerald-500 text-white', icono: 'pi pi-check' },
  rechazado: { punto: 'bg-red-500 text-white', icono: 'pi pi-times' },
  error: { punto: 'bg-amber-500 text-white', icono: 'pi pi-exclamation-triangle' },
  pendiente: { punto: 'bg-[rgba(20,48,73,0.12)] text-brand-muted', icono: 'pi pi-clock' },
  porEnviar: {
    punto: 'border border-dashed border-[rgba(20,48,73,0.3)] bg-transparent text-transparent',
    icono: '',
  },
  noEnviado: { punto: 'bg-[rgba(20,48,73,0.08)] text-brand-muted', icono: 'pi pi-minus' },
};

/**
 * Lo que emite el diálogo de aceptación al volver la petición: la respuesta de
 * RedEDoc, o que se cortó sin respuesta (los eventos pueden seguir en curso).
 * En los dos casos el documento pudo cambiar y hay que recargarlo.
 */
export type FacturaAceptada =
  | {
      readonly tipo: 'respuesta';
      readonly respuesta: AceptarFacturaRespuesta;
      readonly personaGuardada: PersonaGuardada;
    }
  | { readonly tipo: 'sinRespuesta' };

/**
 * De dónde salió la persona del formulario: la sugerida por la configuración
 * (`com_recepcion_recibe`), ninguna (no hay configurada o no se pudo leer) o
 * todavía se está consultando.
 */
type Sugerencia = 'cargando' | 'configurada' | 'ninguna';

/**
 * Qué pasó con la persona configurada al registrar el evento: no se pidió
 * actualizarla (o la DIAN rechazó el evento y no se guarda una persona que
 * pudo ser el motivo), se actualizó, o el evento salió pero guardarla falló.
 */
export type PersonaGuardada = 'no' | 'si' | 'fallo';

export interface EventoRegistrado {
  readonly evento: EventoRadian;
  readonly personaGuardada: PersonaGuardada;
}

/** ¿Son la misma persona? Cargo y área ausentes cuentan como vacíos. */
function mismaPersona(a: RecepcionPersona, b: RecepcionPersona): boolean {
  return (
    a.identificacion === b.identificacion &&
    a.numero_identificacion === b.numero_identificacion &&
    a.nombres === b.nombres &&
    a.apellidos === b.apellidos &&
    (a.cargo ?? '') === (b.cargo ?? '') &&
    (a.area ?? '') === (b.area ?? '')
  );
}

/**
 * Registra un evento RADIAN sobre un documento recibido, o acepta la factura
 * con la cadena completa. Un solo diálogo; el formulario cambia con la operación:
 *
 * - 030 / 032: quién recibe, obligatorio. Abre con la persona de Configuración ›
 *   Compra (`com_recepcion_recibe`) como sugerencia y se puede cambiar para este
 *   evento. Si difiere de la configurada (o no hay ninguna), un check ofrece
 *   guardarla también allá: se guarda **después** de que el evento sale, porque
 *   un 400 puede deberse justo a un dato de la persona.
 * - 031: el concepto del reclamo, obligatorio.
 * - 033: nada que llenar; solo el aviso de que cierra el proceso.
 * - `aceptar`: la persona (viaja en el 030 y el 032) y las tres etapas, con las
 *   ya registradas marcadas, para que se vea qué va a salir. RedEDoc se detiene
 *   en el primer evento que no quede registrado: si la cadena no se completa, el
 *   diálogo no cierra y muestra cómo quedó cada evento y dónde se detuvo. Si la
 *   petición se corta sin respuesta, los eventos siguen en RedEDoc: se avisa y
 *   no se ofrece reintentar, que chocaría con los que están en curso.
 *
 * Los controles que no aplican al código quedan deshabilitados, así no validan
 * ni viajan. El 400 del backend (orden, plazos…) se queda en la ventana para
 * corregir y reintentar. RedEDoc envía el evento a la DIAN en la misma petición
 * (hasta unos 20 s): al volver, cierra y emite el evento ya resuelto
 * (`registrado`, `rechazado` o `error`); quien lo escucha avisa según su estado.
 */
@Component({
  selector: 'app-registrar-evento-dialog',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    ButtonModule,
    CheckboxModule,
    DialogModule,
    InputTextModule,
    SelectModule,
    ErpApiSelectComponent,
    FieldErrorComponent,
    FocusInvalidDirective,
  ],
  templateUrl: './registrar-evento-dialog.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RegistrarEventoDialogComponent {
  private readonly service = inject(DocumentoRecibidoService);
  private readonly configuracion = inject(ConfiguracionService);
  private readonly tenant = inject(TenantService);
  private readonly fb = inject(FormBuilder);
  protected readonly t = inject<I18nService<AppDict>>(I18nService).t;

  readonly visible = model(false);
  readonly documento = input<DocumentoRecibido | null>(null);
  readonly operacion = input<OperacionRecepcion | null>(null);
  readonly registrado = output<EventoRegistrado>();
  readonly aceptada = output<FacturaAceptada>();

  protected readonly endpoints = SELECT_ENDPOINTS;

  /** Mismos controles que Configuración › Compra: el mapper de allá sirve a los dos. */
  protected readonly form = this.fb.group({
    persona: this.fb.group({
      identificacion: this.fb.control<ErpSelectOption | null>(null, Validators.required),
      numero_identificacion: this.fb.nonNullable.control('', [
        Validators.required,
        Validators.maxLength(20),
      ]),
      nombres: this.fb.nonNullable.control('', [Validators.required, Validators.maxLength(100)]),
      apellidos: this.fb.nonNullable.control('', [Validators.required, Validators.maxLength(100)]),
      cargo: this.fb.nonNullable.control('', Validators.maxLength(100)),
      area: this.fb.nonNullable.control('', Validators.maxLength(100)),
    }),
    concepto_reclamo: this.fb.control<EventoRadianConcepto | null>(null, Validators.required),
    /** Guardar también la persona en Configuración › Compra. Desmarcado: es opt-in. */
    guardarPersona: this.fb.nonNullable.control(false),
  });

  protected readonly enviando = signal(false);
  /** Mensajes del último intento fallido. */
  protected readonly errores = signal<readonly string[]>([]);
  protected readonly sugerencia = signal<Sugerencia>('cargando');
  /** Respuesta de una aceptación que no se completó: el diálogo la muestra. */
  protected readonly resultado = signal<AceptarFacturaRespuesta | null>(null);
  /** La aceptación se cortó sin respuesta de RedEDoc. */
  protected readonly sinRespuesta = signal(false);
  /** La persona configurada, normalizada, para saber si el formulario la cambió. */
  private readonly configurada = signal<RecepcionPersona | null>(null);

  /** La persona tal como viajaría con lo que hay escrito ahora. */
  private readonly personaActual = toSignal(this.form.controls.persona.valueChanges, {
    initialValue: this.form.controls.persona.getRawValue(),
  });

  /**
   * ¿Se ofrece guardar la persona en la configuración? Solo en 030/032, ya leída
   * la sugerencia, y si hay algo que guardar: no hay ninguna configurada, o la
   * escrita difiere de la configurada.
   */
  protected readonly ofrecerGuardar = computed(() => {
    if (!this.conPersona() || this.sugerencia() === 'cargando') return false;
    const configurada = this.configurada();
    if (!configurada) return true;
    // Se lee para recalcular a cada tecla; el valor completo sale de `getRawValue`.
    this.personaActual();
    const actual = compraFormToRecepcionPersona(this.form.controls.persona.getRawValue());
    return actual === null || !mismaPersona(actual, configurada);
  });

  protected readonly conPersona = computed(() => {
    const operacion = this.operacion();
    return operacion !== null && CON_PERSONA.includes(operacion);
  });
  protected readonly esReclamo = computed(() => this.operacion() === '031');
  protected readonly esAceptacion = computed(() => this.operacion() === 'aceptar');
  protected readonly cierra = computed(() => {
    const operacion = this.operacion();
    return operacion !== null && CIERRAN.includes(operacion);
  });
  /** Ya volvió la aceptación (incompleta o sin respuesta): solo queda cerrar. */
  protected readonly terminado = computed(() => this.resultado() !== null || this.sinRespuesta());

  /** El nombre de la acción que abrió el diálogo; la aceptación dice sus tres eventos. */
  protected readonly titulo = computed(() => {
    const operacion = this.operacion();
    if (!operacion) return '';
    const acciones = this.t().entities.documentoRecibido.acciones;
    switch (operacion) {
      case 'aceptar': {
        // Dice los eventos que le faltan por mandar, como la opción del menú.
        const doc = this.documento();
        const titulos = this.t().entities.documentoRecibido.registrarEvento.aceptacion.titulo;
        return titulos[doc ? etapaAceptacion(doc) : 'sin_eventos'];
      }
      case '030':
        return acciones.acuse.label;
      case '032':
        return acciones.recibo.label;
      case '031':
        return acciones.reclamar.label;
      case '033':
        // La aceptación expresa suelta no tiene acción propia: sale con `aceptar`.
        return this.t().entities.documentoRecibido.eventos.codigos['033'];
    }
  });

  protected readonly descripcion = computed(() => {
    const operacion = this.operacion();
    if (!operacion) return '';
    const r = this.t().entities.documentoRecibido.registrarEvento;
    return operacion === 'aceptar' ? r.aceptacion.descripcion : r.descripciones[operacion];
  });

  /**
   * Las tres etapas de la aceptación. Antes de enviar, las ya registradas (según
   * `radian_estado`) y las que van a salir; al volver, cómo quedó cada evento
   * enviado, con el motivo si la DIAN no lo tomó.
   */
  protected readonly pasos = computed(() => {
    const doc = this.documento();
    if (!doc || !this.esAceptacion()) return [];
    const antes = REGISTRADOS_ANTES[doc.radian_estado];
    const resultado = this.resultado();
    const textos = this.t().entities.documentoRecibido.registrarEvento.aceptacion.pasos;
    return EVENTOS_ACEPTACION.map((codigo) => {
      const enviado = resultado?.eventos.find((evento) => evento.codigo === codigo);
      const paso: PasoAceptacion = antes.includes(codigo)
        ? 'previo'
        : enviado
          ? enviado.estado
          : resultado
            ? 'noEnviado'
            : 'porEnviar';
      const motivo =
        enviado && (enviado.estado === 'rechazado' || enviado.estado === 'error')
          ? enviado.respuesta_descripcion || ''
          : '';
      return { codigo, paso, texto: textos[paso], tono: PASO_TONO[paso], motivo };
    });
  });

  /** Algún evento quedó en error (la DIAN no respondió): se reenvía desde la ficha. */
  protected readonly hayError = computed(() =>
    (this.resultado()?.eventos ?? []).some((evento) => evento.estado === 'error'),
  );

  protected readonly subtitulo = computed(() => {
    const doc = this.documento();
    if (!doc) return '';
    return this.t()
      .entities.documentoRecibido.registrarEvento.subtitulo.replace('{numero}', doc.numero)
      .replace('{proveedor}', doc.proveedor_razon_social);
  });

  /** Configuración › Compra, para guardar ahí la persona y no escribirla cada vez. */
  protected readonly configuracionLink = computed(() => {
    const slug = this.tenant.currentSlug();
    return slug ? ['/t', slug, 'configuracion'] : null;
  });

  protected readonly conceptoOptions = computed(() => {
    const conceptos = this.t().entities.documentoRecibido.eventos.conceptos;
    return CONCEPTOS_RECLAMO.map((value) => ({ value, label: `${value} · ${conceptos[value]}` }));
  });

  constructor() {
    // Solo valida (y viaja) lo que aplica al código.
    effect(() => {
      const { persona, concepto_reclamo } = this.form.controls;
      if (this.conPersona()) persona.enable({ emitEvent: false });
      else persona.disable({ emitEvent: false });
      if (this.esReclamo()) concepto_reclamo.enable({ emitEvent: false });
      else concepto_reclamo.disable({ emitEvent: false });
    });

    // Al abrir un 030/032, la persona configurada como sugerencia.
    effect(() => {
      if (this.visible() && this.conPersona()) untracked(() => this.sugerirPersona());
    });
  }

  /**
   * Precarga la persona de `com_recepcion_recibe`. Sin toast si falla: el
   * formulario queda vacío y se llena a mano, igual que sin configurar.
   */
  private sugerirPersona(): void {
    this.sugerencia.set('cargando');
    this.configurada.set(null);
    this.configuracion.obtener(COMPRA_CAMPOS, { errorToast: false }).subscribe({
      next: (config) => {
        const persona = configuracionToCompraForm(config);
        this.form.controls.persona.reset(persona);
        this.configurada.set(compraFormToRecepcionPersona(persona));
        this.sugerencia.set(persona.identificacion ? 'configurada' : 'ninguna');
      },
      error: () => this.sugerencia.set('ninguna'),
    });
  }

  protected enviar(): void {
    const operacion = this.operacion();
    if (operacion === 'aceptar') {
      this.aceptar();
      return;
    }
    const doc = this.documento();
    const codigo = operacion;
    if (!doc || !codigo || this.enviando()) return;
    if (this.form.invalid) return;

    const { persona, concepto_reclamo, guardarPersona } = this.form.getRawValue();
    const recibe = this.conPersona() ? compraFormToRecepcionPersona(persona) : null;
    const guardar = guardarPersona && this.ofrecerGuardar() ? recibe : null;
    const payload: RegistrarEventoPayload = {
      id: doc.id,
      codigo,
      ...(recibe && { persona: recibe }),
      ...(this.esReclamo() && concepto_reclamo && { concepto_reclamo }),
    };

    this.enviando.set(true);
    this.errores.set([]);
    this.service
      .registrarEvento(payload)
      .pipe(
        // El evento ya salió: guardar la persona no lo deshace, solo se avisa si falla.
        // Si la DIAN lo rechazó no se guarda: el motivo puede ser justo la persona.
        switchMap((evento) =>
          guardar && evento.estado !== 'rechazado'
            ? this.configuracion
                .actualizar({ com_recepcion_recibe: guardar }, { errorToast: false })
                .pipe(
                  map((): EventoRegistrado => ({ evento, personaGuardada: 'si' })),
                  catchError(() => of<EventoRegistrado>({ evento, personaGuardada: 'fallo' })),
                )
            : of<EventoRegistrado>({ evento, personaGuardada: 'no' }),
        ),
      )
      .subscribe({
        next: (registrado) => {
          this.enviando.set(false);
          this.registrado.emit(registrado);
          this.cerrar();
        },
        error: (err: unknown) => {
          this.enviando.set(false);
          const r = this.t().entities.documentoRecibido.registrarEvento;
          this.errores.set(parseRedEDocError(err, r.errorGenerico).mensajes);
        },
      });
  }

  /**
   * Acepta la factura con la cadena. Completa, cierra y emite; incompleta, emite
   * (el documento cambió) y se queda mostrando cómo quedó cada evento. La
   * persona se guarda en la configuración solo si la DIAN no rechazó ninguno.
   */
  private aceptar(): void {
    const doc = this.documento();
    if (!doc || this.enviando() || this.terminado()) return;
    if (this.form.invalid) return;

    const { persona, guardarPersona } = this.form.getRawValue();
    const recibe = compraFormToRecepcionPersona(persona);
    if (!recibe) return;
    const guardar = guardarPersona && this.ofrecerGuardar() ? recibe : null;

    this.enviando.set(true);
    this.errores.set([]);
    this.service
      .aceptar({ id: doc.id, persona: recibe })
      .pipe(
        switchMap((respuesta) =>
          guardar && !respuesta.eventos.some((evento) => evento.estado === 'rechazado')
            ? this.configuracion
                .actualizar({ com_recepcion_recibe: guardar }, { errorToast: false })
                .pipe(
                  map((): PersonaGuardada => 'si'),
                  catchError(() => of<PersonaGuardada>('fallo')),
                  map((personaGuardada) => ({ respuesta, personaGuardada })),
                )
            : of({ respuesta, personaGuardada: 'no' as const }),
        ),
      )
      .subscribe({
        next: ({ respuesta, personaGuardada }) => {
          this.enviando.set(false);
          this.aceptada.emit({ tipo: 'respuesta', respuesta, personaGuardada });
          if (respuesta.completa) this.cerrar();
          else this.resultado.set(respuesta);
        },
        error: (err: unknown) => {
          this.enviando.set(false);
          if (err instanceof HttpErrorResponse && SIN_RESPUESTA.has(err.status)) {
            this.sinRespuesta.set(true);
            this.aceptada.emit({ tipo: 'sinRespuesta' });
            return;
          }
          const r = this.t().entities.documentoRecibido.registrarEvento;
          this.errores.set(parseRedEDocError(err, r.aceptacion.errorGenerico).mensajes);
        },
      });
  }

  /** Cierra y deja la ventana limpia para la próxima vez. */
  protected cerrar(): void {
    this.visible.set(false);
    this.errores.set([]);
    this.resultado.set(null);
    this.sinRespuesta.set(false);
    this.form.reset();
  }
}
