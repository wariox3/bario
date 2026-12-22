import type { ErpSelectOption } from '@reddoc/core';
import type { Carrito } from '../carrito/carrito.model';
import type { PosDocumentoTipoId } from '../../configuracion/configuracion-caja.model';
import type { PagoCobro } from './pago-cobro.model';

/** Todo lo que el cobro necesita, ya validado por el diálogo. */
export interface SolicitudCobro {
  readonly venta: Carrito;
  /** El turno abierto de quien cobra: toda venta del POS queda en un turno. */
  readonly turno: number;
  readonly documentoTipoId: PosDocumentoTipoId;
  /** Uno por medio y cuenta, con el efectivo de último (ver `ajustarPagos`). */
  readonly pagos: readonly PagoCobro[];
  readonly almacen: ErpSelectOption;
  readonly sede: ErpSelectOption | null;
  readonly asesor: ErpSelectOption | null;
  readonly soporte: string | null;
  /** Lo que escribió quien cobra, más la referencia de las transferencias. */
  readonly comentario: string | null;
}

/** Paso del cobro en curso, para el estado del botón y los mensajes. */
export type FaseCobro = 'preparando' | 'guardando' | 'pagando' | 'aprobando';

export type EventoCobro =
  | { readonly tipo: 'fase'; readonly fase: FaseCobro }
  | {
      readonly tipo: 'listo';
      readonly documentoId: number;
      /**
       * El total con que quedó guardado el documento, contra el que se pagó.
       * `null` si el cobro retomado ya traía el pago y no hizo falta leerlo.
       */
      readonly total: number | null;
    };

/**
 * Falla de un paso del cobro. Lleva la fase y, si el documento ya se creó, su
 * id: con eso la venta queda marcada para retomar en vez de duplicar la factura.
 */
export class CobroError extends Error {
  constructor(
    readonly fase: FaseCobro,
    readonly documentoId: number | null,
    readonly pagado: boolean,
    readonly causa: unknown,
  ) {
    super(`El cobro falló en la fase ${fase}`);
    this.name = 'CobroError';
  }
}

/**
 * Al retomar, el documento tiene pagos que no son los del cobro (se tocaron por
 * fuera de la caja). No se completan ni se borran a ciegas: aprobar con pagos de
 * menos dejaría la venta con saldo en cartera sin que nadie lo sepa.
 */
export class PagosDistintosError extends Error {
  override readonly name = 'PagosDistintosError';

  constructor(readonly documentoId: number) {
    super(`Los pagos del documento ${documentoId} no son los del cobro`);
  }
}

/** El tenant no tiene el plazo de contado (0 días) que el cobro necesita. */
export class CatalogoCobroError extends Error {
  constructor(readonly falta: 'plazoContado') {
    super(`Falta en el catálogo del tenant: ${falta}`);
    this.name = 'CatalogoCobroError';
  }
}

/**
 * El backend guardó el documento con otro total que el del carrito. El cobro
 * sigue (los pagos se ajustan a su total), pero se reporta: front y backend
 * calculan igual, así que una diferencia es un error de cálculo por corregir.
 */
export class TotalDescuadradoError extends Error {
  override readonly name = 'TotalDescuadradoError';

  constructor(
    readonly documentoId: number,
    readonly totalCarrito: number,
    readonly totalDocumento: number,
  ) {
    super(
      `El documento ${documentoId} quedó con total ${totalDocumento} y el carrito ` +
        `cobraba ${totalCarrito}`,
    );
  }
}
