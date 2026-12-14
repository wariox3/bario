import {
  lineaReferenciaToFormValue,
  toIsoDate,
  comercialDetalleToPayload,
  type ComercialDetalleFormRawValue,
  type ComercialDetallePayload,
  type ComercialDetalleRead,
  type DocumentEntityConfig,
  type DocumentoPayloadBase,
  type ErpSelectOption,
  type LoteLinea,
  type PagoFormRawValue,
  type PagoPayload,
} from '@reddoc/core';
import type { DocumentoPosRead } from '../documento-ficha/documento-ficha.model';

/**
 * Lógica pura de la devolución de una factura POS: la nota de ajuste POS (factura
 * electrónica) o la devolución POS (factura sin envío). Sin Angular ni HTTP.
 *
 * La nota nace igual a la factura: sus líneas, su cliente, su sede, su almacén y
 * su método de pago. En la caja solo se decide **cuánto** se devuelve de cada
 * línea; el reintegro sale por los mismos medios con que se cobró
 * (`recortarPagos`, `@reddoc/core`).
 */

/** Una línea de la factura y cuánto se facturó de ella: el tope de lo que se devuelve. */
export interface LineaDevolucion {
  /** La línea copiada como nueva de la nota (`lineaReferenciaToFormValue`). */
  readonly origen: ComercialDetalleFormRawValue;
  readonly facturado: number;
}

/** Lo que la persona decide en la pantalla, además de las cantidades. */
export interface ValoresDevolucion {
  readonly fecha: Date | null;
  readonly concepto: ErpSelectOption | null;
  readonly comentario: string | null;
}

/** Cuerpo del `POST /general/documento/` de la nota. */
export interface DevolucionPayload extends DocumentoPayloadBase {
  readonly documento_referencia: number;
  readonly sede: number | null;
  readonly almacen: number | null;
  readonly metodo_pago: number | null;
  readonly documento_concepto_correccion: number | null;
  readonly comentario: string | null;
  readonly detalles: readonly ComercialDetallePayload[];
}

const redondear = (valor: number): number => Math.round(valor * 100) / 100;

/** Las líneas de la factura que se pueden devolver: con ítem y cantidad positiva. */
export function lineasDesdeFactura(lineas: readonly ComercialDetalleRead[]): LineaDevolucion[] {
  return lineas
    .map(lineaReferenciaToFormValue)
    .filter((linea) => linea.item != null && (linea.cantidad ?? 0) > 0)
    .map((origen) => ({ origen, facturado: origen.cantidad ?? 0 }));
}

/** Cantidad válida a devolver: entre 0 y lo facturado. */
export function acotarCantidad(cantidad: number | null, facturado: number): number {
  if (cantidad == null || !Number.isFinite(cantidad) || cantidad < 0) return 0;
  return Math.min(cantidad, facturado);
}

/**
 * La línea de la nota para `cantidad` unidades. Los impuestos son proporcionales
 * a la cantidad, así que se escalan los montos de la factura en vez de volver a
 * pedir las tasas al catálogo; los lotes se toman en orden hasta cubrirla.
 */
export function lineaDevuelta(
  linea: LineaDevolucion,
  cantidad: number,
): ComercialDetalleFormRawValue {
  const devuelta = acotarCantidad(cantidad, linea.facturado);
  const factor = linea.facturado > 0 ? devuelta / linea.facturado : 0;
  return {
    ...linea.origen,
    cantidad: devuelta,
    impuestos_totales: linea.origen.impuestos_totales.map((imp) => ({
      ...imp,
      total: redondear(imp.total * factor),
    })),
    lotes: recortarLotes(linea.origen.lotes, devuelta),
  };
}

/**
 * Los lotes de la línea en orden, hasta sumar `cantidad`: el que la cruza se
 * recorta y los que sobran no entran. Una devolución total los deja como venían.
 */
export function recortarLotes(lotes: readonly LoteLinea[], cantidad: number): LoteLinea[] {
  const salida: LoteLinea[] = [];
  let restante = cantidad;
  for (const lote of lotes) {
    if (restante <= 0) break;
    const tomada = Math.min(lote.cantidad ?? 0, restante);
    if (tomada <= 0) continue;
    salida.push({ ...lote, cantidad: tomada });
    restante -= tomada;
  }
  return salida;
}

/** La nota completa: la cabecera de la factura con las líneas que se devuelven. */
export function devolucionToPayload(
  factura: DocumentoPosRead,
  config: DocumentEntityConfig,
  valores: ValoresDevolucion,
  lineas: readonly ComercialDetalleFormRawValue[],
): DevolucionPayload {
  const comentario = valores.comentario?.trim() ?? '';
  return {
    documento_tipo: config.documentTypeId,
    contacto: factura.contacto,
    fecha: toIsoDate(valores.fecha),
    documento_referencia: factura.id,
    sede: factura.sede,
    almacen: factura.almacen ?? null,
    metodo_pago: factura.metodo_pago,
    documento_concepto_correccion:
      config.conceptoCorreccionClaseId != null ? (valores.concepto?.id ?? null) : null,
    comentario: comentario || null,
    detalles: lineas
      .filter((linea) => (linea.cantidad ?? 0) > 0)
      .map((linea) => comercialDetalleToPayload(linea, config.lotes != null)),
  };
}

/** Los pagos del reintegro contra la nota recién creada. Los que tienen cuenta. */
export function reintegroToPayload(
  documentoId: number,
  pagos: readonly PagoFormRawValue[],
): PagoPayload[] {
  return pagos.flatMap((pago) =>
    pago.cuenta_banco != null && pago.pago > 0
      ? [{ documento: documentoId, cuenta_banco: pago.cuenta_banco.id, pago: pago.pago.toFixed(2) }]
      : [],
  );
}
