import {
  documentoContactoToOption,
  fromIsoDate,
  toIsoDate,
  comercialDetalleToPayload,
} from '@reddoc/core';
import type { PedidoClienteRead, PedidoClientePayload } from './pedido-cliente.model';
import type { PedidoClienteFormRawValue } from './pedido-cliente-form.types';

/**
 * Read-model (GET) → valores de cabecera del formulario (edición).
 * No incluye `detalles` (se poblan aparte en el `FormArray`).
 */
export function pedidoClienteToFormValue(
  read: PedidoClienteRead,
): Partial<Omit<PedidoClienteFormRawValue, 'detalles'>> {
  return {
    contacto: documentoContactoToOption(read),
    fecha: fromIsoDate(read.fecha),
    sede: read.sede != null ? { id: read.sede, nombre: read.sede_nombre ?? '' } : null,
  };
}

/**
 * Valores del formulario → payload de la API.
 *
 * `documento_tipo` proviene del `documentTypeId` del `DocumentEntityConfig`.
 * En **edición** se omiten los detalles (`includeDetalles=false`): transaccionan
 * en vivo contra `documento-detalle`. En **alta** viajan embebidos.
 */
export function formValueToPayload(
  raw: PedidoClienteFormRawValue,
  documentTypeId: number,
  includeDetalles = true,
): PedidoClientePayload {
  return {
    documento_tipo: documentTypeId,
    contacto: raw.contacto?.id ?? null,
    fecha: toIsoDate(raw.fecha),
    sede: raw.sede?.id ?? null,
    ...(includeDetalles
      ? { detalles: raw.detalles.map((detalle) => comercialDetalleToPayload(detalle)) }
      : {}),
  };
}
