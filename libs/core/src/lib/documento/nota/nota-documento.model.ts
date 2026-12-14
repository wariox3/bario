/**
 * Contratos de datos de la **cabecera** de las notas de venta: nota crédito (2)
 * y nota débito (3).
 *
 * Camino A del enfoque híbrido: los documentos viven sobre el endpoint genérico
 * `/api/general/documento` discriminado por `documento_tipo`. Las interfaces
 * **extienden** el contrato base común (`Documento*Base` en `@reddoc/core`). La
 * cabecera es idéntica entre crédito y débito: lo único que los distingue es el
 * `documento_tipo`, que aporta el `DocumentEntityConfig` de cada uno.
 *
 * Una nota de venta ajusta una **factura de venta** (`documento_referencia`). La
 * cabecera es cliente, fecha, sede, método de pago y comentario. La nota crédito,
 * como el POS, además **se cobra en el acto**, pero sus pagos no viajan en el
 * documento: se registran aparte en `documento-pago` (la nota débito no tiene).
 */
import type {
  DocumentoPayloadBase,
  DocumentoReadBase,
  DocumentoTotalesRead,
} from '../documento.types';
import type { ComercialDetallePayload } from '../comercial/comercial-documento-detalle.model';

/** Read-model (GET `/documento/:id/`) de la cabecera de una nota de venta. */
export interface NotaVentaRead extends DocumentoReadBase, DocumentoTotalesRead {
  /** Número (consecutivo) del documento que asigna el backend. */
  readonly numero: string | null;
  /** FK al documento (factura de venta) que la nota ajusta. */
  readonly documento_referencia: number | null;
  /** Número del documento referenciado (para pintar el select en edición). */
  readonly documento_referencia_numero?: string | null;
  readonly sede: number | null;
  readonly sede_nombre?: string | null;
  /** Almacén general (solo la nota crédito lo muestra: `almacenGeneral` del config). */
  readonly almacen?: number | null;
  readonly almacen_nombre?: string | null;
  readonly metodo_pago: number | null;
  readonly metodo_pago_nombre?: string | null;
  /** Concepto de corrección (se muestra si el config declara `conceptoCorreccionClaseId`). */
  readonly documento_concepto_correccion?: number | null;
  readonly documento_concepto_correccion_nombre?: string | null;
  readonly comentario: string | null;
  /** CUE con el que la DIAN validó la nota electrónica; vacío hasta que se emite. */
  readonly cue?: string | null;
  /** Suma de los pagos no anulados (`documento-pago`). La mantiene el backend. */
  readonly pago?: string | null;
  /** Lo que queda por cobrar. El backend lo fija al aprobar (`total − pago`). */
  readonly pendiente?: string | null;
}

/** Body (POST/PATCH) de una nota de venta. */
export interface NotaVentaPayload extends DocumentoPayloadBase {
  readonly documento_referencia: number | null;
  readonly sede: number | null;
  readonly almacen: number | null;
  readonly metodo_pago: number | null;
  readonly documento_concepto_correccion: number | null;
  readonly comentario: string | null;
  /** Solo en alta: en edición las líneas transaccionan contra `documento-detalle`. */
  readonly detalles?: readonly ComercialDetallePayload[];
}
