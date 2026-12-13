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
