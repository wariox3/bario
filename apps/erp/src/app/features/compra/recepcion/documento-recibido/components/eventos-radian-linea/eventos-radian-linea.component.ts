import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { I18nService } from '@reddoc/core';
import type { AppDict } from '@erp/i18n';
import {
  EVENTO_ACTION_ELIMINAR,
  EVENTO_ACTION_REENVIAR,
  EVENTO_ACTION_RESPUESTA,
  EVENTO_ACTION_XML,
} from '../../documento-recibido.constants';
import type {
  EventoRadianCodigo,
  EventoRadianEstado,
  EventoRadianRow,
} from '../../evento-radian.model';

/** Qué tan lejos llegó una etapa RADIAN, según sus eventos. */
type EtapaEstado = EventoRadianEstado | 'vacia';

/** Tono de cada estado: el punto de la etapa, el de la fila y la pill. */
const TONO: Record<
  EtapaEstado,
  { readonly punto: string; readonly pill: string; readonly icono: string }
> = {
  registrado: {
    punto: 'bg-emerald-500 text-white',
    pill: 'bg-emerald-50 text-emerald-700',
    icono: 'pi pi-check',
  },
  rechazado: {
    punto: 'bg-red-500 text-white',
    pill: 'bg-red-50 text-red-600',
    icono: 'pi pi-times',
  },
  error: {
    punto: 'bg-amber-500 text-white',
    pill: 'bg-amber-50 text-amber-700',
    icono: 'pi pi-exclamation-triangle',
  },
  pendiente: {
    punto: 'bg-[rgba(20,48,73,0.12)] text-brand-muted',
    pill: 'bg-[rgba(20,48,73,0.06)] text-brand-muted',
    icono: 'pi pi-clock',
  },
  vacia: {
    punto: 'border border-dashed border-[rgba(20,48,73,0.25)] bg-transparent text-transparent',
    pill: '',
    icono: '',
  },
};

/** Estados en que la DIAN no tomó el evento: su respuesta es el motivo. */
const SIN_REGISTRO: ReadonlySet<EventoRadianEstado> = new Set(['rechazado', 'error']);

const COPIADO_MS = 1500;

/** `MECHAN CHARRY` → `Mechan Charry`. */
function nombrePropio(texto: string): string {
  return texto
    .trim()
    .toLocaleLowerCase('es')
    .replace(
      /(^|\s)(\p{L})/gu,
      (_, espacio: string, letra: string) => espacio + letra.toLocaleUpperCase('es'),
    );
}

/** `REPRESENTANTE LEGAL` → `Representante legal`. */
function oracion(texto: string): string {
  const t = texto.trim().toLocaleLowerCase('es');
  return t ? t.charAt(0).toLocaleUpperCase('es') + t.slice(1) : '';
}

export interface EventoRadianAccion {
  readonly actionId: string;
  readonly evento: EventoRadianRow;
}

/**
 * Eventos RADIAN de un documento recibido como línea de tiempo: arriba, las
 * etapas (acuse → recibo → aceptación, o reclamo), hechas si alguno de sus
 * eventos quedó registrado; abajo, un renglón por evento en orden de registro. El motivo de un
 * rechazo queda a la vista; el CUDE, los intentos y el ambiente, plegados. Un
 * evento en `error` (la DIAN no respondió) ofrece reenviarlo, y uno `rechazado`,
 * eliminarlo.
 */
@Component({
  selector: 'app-eventos-radian-linea',
  standalone: true,
  templateUrl: './eventos-radian-linea.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EventosRadianLineaComponent {
  private readonly document = inject(DOCUMENT);
  protected readonly t = inject<I18nService<AppDict>>(I18nService).t;

  readonly eventos = input.required<readonly EventoRadianRow[]>();
  readonly loading = input(false);
  /** Id del evento que se está reenviando: su botón gira y los demás esperan. */
  readonly reenviando = input<string | null>(null);
  /** Id del evento que se está eliminando: su botón gira y los demás esperan. */
  readonly eliminando = input<string | null>(null);
  readonly accion = output<EventoRadianAccion>();

  /**
   * El backend todavía no tiene endpoint para bajar el XML ni la respuesta de
   * un evento: los botones quedan ocultos hasta que exista.
   */
  protected readonly descargasDisponibles = false;
  protected readonly actionXml = EVENTO_ACTION_XML;
  protected readonly actionRespuesta = EVENTO_ACTION_RESPUESTA;
  protected readonly actionReenviar = EVENTO_ACTION_REENVIAR;
  protected readonly actionEliminar = EVENTO_ACTION_ELIMINAR;
  /** Mientras se reenvía o se elimina un evento, las acciones de los demás esperan. */
  protected readonly ocupado = computed(
    () => this.reenviando() !== null || this.eliminando() !== null,
  );

  /** Ids de los eventos con el detalle abierto. */
  private readonly abiertos = signal<ReadonlySet<string>>(new Set());
  /** Id del evento cuyo CUDE se acaba de copiar. */
  protected readonly copiado = signal<string | null>(null);
  private copiadoTimer?: ReturnType<typeof setTimeout>;

  /**
   * Tres etapas: 030, 032 y la última, que es la aceptación (033) salvo que
   * haya un reclamo (031), que la reemplaza. Hecha si algún evento del código
   * quedó registrado; si no, el estado del último.
   */
  protected readonly etapas = computed(() => {
    const eventos = this.eventos();
    // Un evento registrado basta: los reintentos posteriores que la DIAN
    // rechaza (`Documento procesado anteriormente`) no deshacen la etapa. Sin
    // ninguno registrado, manda el último intento.
    const ultimo = (codigo: EventoRadianCodigo): EtapaEstado => {
      const delCodigo = eventos.filter((e) => e.codigo === codigo);
      if (delCodigo.some((e) => e.estado === 'registrado')) return 'registrado';
      return delCodigo.length ? delCodigo[delCodigo.length - 1].estado : 'vacia';
    };
    const reclamo = ultimo('031');
    const cierre: EventoRadianCodigo = reclamo === 'vacia' ? '033' : '031';
    return (['030', '032', cierre] as const).map((codigo) => {
      const estado = ultimo(codigo);
      return { codigo, estado, tono: TONO[estado], reclamo: codigo === '031' };
    });
  });

  protected readonly filas = computed(() => {
    const abiertos = this.abiertos();
    return this.eventos().map((evento) => ({
      evento,
      tono: TONO[evento.estado],
      persona: [
        nombrePropio(evento.persona_nombre),
        oracion(evento.persona_cargo ?? ''),
        oracion(evento.persona_area ?? ''),
      ]
        .filter(Boolean)
        .join(' · '),
      motivo:
        SIN_REGISTRO.has(evento.estado) && evento.respuesta_descripcion
          ? evento.respuesta_descripcion
          : null,
      abierto: abiertos.has(evento.id),
    }));
  });

  protected toggle(id: string): void {
    this.abiertos.update((actual) => {
      const siguiente = new Set(actual);
      if (!siguiente.delete(id)) siguiente.add(id);
      return siguiente;
    });
  }

  protected emitir(actionId: string, evento: EventoRadianRow): void {
    this.accion.emit({ actionId, evento });
  }

  protected copiarCude(evento: EventoRadianRow): void {
    const clipboard = this.document.defaultView?.navigator.clipboard;
    if (!clipboard) return;
    // Si el navegador niega el portapapeles no hay nada que avisar: el CUDE
    // sigue a la vista para copiarlo a mano.
    clipboard.writeText(evento.cude).then(
      () => {
        this.copiado.set(evento.id);
        clearTimeout(this.copiadoTimer);
        this.copiadoTimer = setTimeout(() => this.copiado.set(null), COPIADO_MS);
      },
      () => undefined,
    );
  }
}
