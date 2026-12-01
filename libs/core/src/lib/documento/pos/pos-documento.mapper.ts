import { fromIsoDate, toIsoDate } from '../../utils/date.utils';
import { documentoContactoToOption } from '../documento-contacto';
import { comercialDetalleToPayload } from '../comercial/comercial-documento-detalle.mapper';
import type {
  PosDocumentoPayload,
  PosDocumentoRead,
  PosDocumentoValores,
} from './pos-documento.model';

/**
 * Read-model (GET) → valores **escalares** de cabecera del formulario (edición).
 * No incluye `detalles` ni `pagos`: ambos viven en `FormArray` y se reconstruyen
 * aparte (los detalles vía `documento-detalle`, los pagos vía `documento-pago`).
 */
export function posDocumentoToFormValue(
  read: PosDocumentoRead,
): Partial<Omit<PosDocumentoValores, 'detalles'>> {
  return {
    contacto: documentoContactoToOption(read),
    fecha: fromIsoDate(read.fecha),
    fecha_vence: fromIsoDate(read.fecha_vence),
    plazo_pago:
      read.plazo_pago != null
        ? { id: read.plazo_pago, nombre: read.plazo_pago_nombre ?? '' }
        : null,
    sede: read.sede != null ? { id: read.sede, nombre: read.sede_nombre ?? '' } : null,
    almacen: read.almacen != null ? { id: read.almacen, nombre: read.almacen_nombre ?? '' } : null,
    metodo_pago:
      read.metodo_pago != null
        ? { id: read.metodo_pago, nombre: read.metodo_pago_nombre ?? '' }
        : null,
    asesor: read.asesor != null ? { id: read.asesor, nombre: read.asesor_nombre ?? '' } : null,
    orden_compra: read.orden_compra ?? null,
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
export function posDocumentoToPayload(
  raw: PosDocumentoValores,
  documentTypeId: number,
  includeDetalles = true,
  /** Config `lotes` del ERP: viajan los lotes de las líneas cuyo ítem los maneja. */
  capturaLotes = false,
): PosDocumentoPayload {
  const comentario = raw.comentario?.trim() ?? '';
  const ordenCompra = raw.orden_compra?.trim() ?? '';

  return {
    documento_tipo: documentTypeId,
    contacto: raw.contacto?.id ?? null,
    fecha: toIsoDate(raw.fecha),
    fecha_vence: toIsoDate(raw.fecha_vence),
    plazo_pago: raw.plazo_pago?.id ?? null,
    sede: raw.sede?.id ?? null,
    almacen: raw.almacen?.id ?? null,
    metodo_pago: raw.metodo_pago?.id ?? null,
    asesor: raw.asesor?.id ?? null,
    orden_compra: ordenCompra ? ordenCompra : null,
    comentario: comentario ? comentario : null,
    ...(includeDetalles
      ? {
          detalles: raw.detalles.map((detalle) => comercialDetalleToPayload(detalle, capturaLotes)),
        }
      : {}),
  };
}
