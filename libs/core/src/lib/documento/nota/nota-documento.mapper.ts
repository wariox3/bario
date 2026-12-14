import { documentoContactoToOption } from '../documento-contacto';
import { fromIsoDate, toIsoDate } from '../../utils/date.utils';
import { comercialDetalleToPayload } from '../comercial/comercial-documento-detalle.mapper';
import type { NotaVentaPayload, NotaVentaRead } from './nota-documento.model';
import type { NotaVentaFormRawValue } from './nota-documento-form.types';

/**
 * Read-model (GET) → valores **escalares** de cabecera del formulario (edición).
 * No incluye `detalles` ni `pagos`: ambos viven en `FormArray` y se reconstruyen
 * aparte (los detalles vía `documento-detalle`, los pagos vía `documento-pago`).
 */
export function notaVentaToFormValue(
  read: NotaVentaRead,
): Partial<Omit<NotaVentaFormRawValue, 'detalles' | 'pagos'>> {
  return {
    contacto: documentoContactoToOption(read),
    fecha: fromIsoDate(read.fecha),
    documento_referencia:
      read.documento_referencia != null
        ? { id: read.documento_referencia, nombre: read.documento_referencia_numero ?? '' }
        : null,
    sede: read.sede != null ? { id: read.sede, nombre: read.sede_nombre ?? '' } : null,
    almacen: read.almacen != null ? { id: read.almacen, nombre: read.almacen_nombre ?? '' } : null,
    metodo_pago:
      read.metodo_pago != null
        ? { id: read.metodo_pago, nombre: read.metodo_pago_nombre ?? '' }
        : null,
    documento_concepto_correccion:
      read.documento_concepto_correccion != null
        ? {
            id: read.documento_concepto_correccion,
            nombre: read.documento_concepto_correccion_nombre ?? '',
          }
        : null,
    comentario: read.comentario ?? null,
  };
}

/**
 * Valores del formulario → payload de la API.
 *
 * `documento_tipo` proviene del `documentTypeId` del `DocumentEntityConfig`.
 * En **edición** se omiten los detalles (`includeDetalles=false`): transaccionan
 * en vivo contra `documento-detalle`. En **alta** viajan embebidos. Los pagos nunca
 * viajan en el documento: se registran aparte en `documento-pago`.
 */
export function notaVentaFormToPayload(
  raw: NotaVentaFormRawValue,
  documentTypeId: number,
  includeDetalles = true,
  /** Config `lotes`: viajan los lotes de las líneas cuyo ítem los maneja. */
  capturaLotes = false,
): NotaVentaPayload {
  const comentario = raw.comentario?.trim() ?? '';

  return {
    documento_tipo: documentTypeId,
    contacto: raw.contacto?.id ?? null,
    fecha: toIsoDate(raw.fecha),
    documento_referencia: raw.documento_referencia?.id ?? null,
    sede: raw.sede?.id ?? null,
    almacen: raw.almacen?.id ?? null,
    metodo_pago: raw.metodo_pago?.id ?? null,
    documento_concepto_correccion: raw.documento_concepto_correccion?.id ?? null,
    comentario: comentario ? comentario : null,
    ...(includeDetalles
      ? {
          detalles: raw.detalles.map((detalle) => comercialDetalleToPayload(detalle, capturaLotes)),
        }
      : {}),
  };
}
