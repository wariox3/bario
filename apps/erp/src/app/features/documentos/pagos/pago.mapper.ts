import { PagoSinCuentaBancoError } from './pago.errors';
import type { PagoPayload } from '@reddoc/core';
import type { PagoFormRawValue } from '@reddoc/core';

/**
 * Fila del formulario → body de `POST`/`PATCH /general/documento-pago/`. La cuenta es
 * obligatoria en el backend; una fila sin ella es inválida y no debería llegar aquí.
 */
export function pagoToPayload(raw: PagoFormRawValue, documentoId: number): PagoPayload {
  const cuentaBanco = raw.cuenta_banco?.id;
  if (cuentaBanco == null) throw new PagoSinCuentaBancoError();
  return {
    documento: documentoId,
    cuenta_banco: cuentaBanco,
    pago: (raw.pago ?? 0).toFixed(2),
  };
}
