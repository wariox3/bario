import type { ErpSelectOption } from '@reddoc/core';
import type { MedioPagoId } from './medios-pago';

/**
 * Un pago del cobro: por qué medio, cuánto entra y a qué cuenta. Una venta lleva
 * varios cuando se paga una parte en efectivo y otra por transferencia. En
 * efectivo el monto es lo que se queda la caja, sin el cambio.
 */
export interface PagoCobro {
  readonly medio: MedioPagoId;
  readonly cuentaBanco: ErpSelectOption;
  readonly monto: number;
}
