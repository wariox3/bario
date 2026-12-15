import type { PagoFormRawValue, PagoRead } from './pago.model';

/** Read-model de un pago → fila del formulario (edición) o de la ficha. */
export function pagoReadToFormValue(read: PagoRead): PagoFormRawValue {
  return {
    id: read.id,
    cuenta_banco: { id: read.cuenta_banco, nombre: read.cuenta_banco_nombre ?? '' },
    pago: Number(read.pago ?? 0),
    estado_anulado: read.estado_anulado,
  };
}

/**
 * Pagos vigentes de un documento como filas **nuevas** de otro, sin pasar de
 * `total`: se toman en orden y el que cruza el total se recorta; los que sobran
 * no entran. Lo usan las devoluciones POS, que reintegran por el mismo medio con
 * que se cobró la factura: una devolución parcial no nace con pagos que exceden
 * la nota.
 */
export function recortarPagos(
  pagos: readonly PagoRead[],
  total: number,
): readonly PagoFormRawValue[] {
  const filas: PagoFormRawValue[] = [];
  let restante = Math.round(total * 100) / 100;
  for (const pago of pagos) {
    if (pago.estado_anulado || restante <= 0) continue;
    const fila = pagoReadToFormValue(pago);
    const monto = Math.min(fila.pago, restante);
    if (monto <= 0) continue;
    filas.push({ ...fila, id: null, pago: monto });
    restante = Math.round((restante - monto) * 100) / 100;
  }
  return filas;
}
