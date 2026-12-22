import { redondearMoneda } from '@reddoc/core';
import type { MedioPagoId } from './medios-pago';

/** Lo que se escribió en una fila del cobro. En efectivo, lo recibido en mano. */
export interface MontoMedio {
  readonly medio: MedioPagoId;
  readonly monto: number | null;
}

/** Cómo cubren el total los pagos escritos. */
export interface Reparto {
  /** Lo que le toca al efectivo: el total menos lo que entra por otros medios. */
  readonly porCubrir: number;
  /** Efectivo recibido en mano. */
  readonly recibido: number;
  /** Efectivo que se queda la caja: lo recibido sin el cambio. */
  readonly efectivo: number;
  readonly faltante: number;
  readonly cambio: number;
  /** Lo que los demás medios se pasan del total: de una transferencia no se da cambio. */
  readonly exceso: number;
}

/**
 * Reparte el total entre los pagos escritos. Los medios distintos al efectivo
 * entran por su valor exacto; el efectivo cubre el resto y solo de él sale cambio.
 */
export function repartir(montos: readonly MontoMedio[], total: number): Reparto {
  const sumar = (esDelGrupo: (medio: MedioPagoId) => boolean): number =>
    redondearMoneda(
      montos.filter((m) => esDelGrupo(m.medio)).reduce((acc, m) => acc + (m.monto ?? 0), 0),
    );
  const recibido = sumar((medio) => medio === 'efectivo');
  const otros = sumar((medio) => medio !== 'efectivo');
  const porCubrir = redondearMoneda(Math.max(total - otros, 0));
  return {
    porCubrir,
    recibido,
    efectivo: Math.min(recibido, porCubrir),
    faltante: redondearMoneda(Math.max(porCubrir - recibido, 0)),
    cambio: redondearMoneda(Math.max(recibido - porCubrir, 0)),
    exceso: redondearMoneda(Math.max(otros - total, 0)),
  };
}
