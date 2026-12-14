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
  type PagoRead,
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

/** Cabecera de la nota: el cuerpo del `PATCH` al editarla. */
export interface DevolucionCabeceraPayload extends DocumentoPayloadBase {
  readonly documento_referencia: number;
  readonly sede: number | null;
  readonly almacen: number | null;
  readonly metodo_pago: number | null;
  readonly documento_concepto_correccion: number | null;
  readonly comentario: string | null;
}

/** Cuerpo del `POST /general/documento/`: la cabecera con sus líneas. */
export interface DevolucionPayload extends DevolucionCabeceraPayload {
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

/**
 * La cabecera de la nota: la de la factura, con lo que se decidió en pantalla.
 * Al editar es todo lo que viaja; las líneas van aparte (`cambiosLineas`).
 */
export function devolucionCabeceraToPayload(
  factura: DocumentoPosRead,
  config: DocumentEntityConfig,
  valores: ValoresDevolucion,
): DevolucionCabeceraPayload {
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
  };
}

/** La nota completa al crearla: la cabecera con las líneas que se devuelven. */
export function devolucionToPayload(
  factura: DocumentoPosRead,
  config: DocumentEntityConfig,
  valores: ValoresDevolucion,
  lineas: readonly ComercialDetalleFormRawValue[],
): DevolucionPayload {
  return {
    ...devolucionCabeceraToPayload(factura, config, valores),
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

// ── Edición de una nota sin aprobar ─────────────────────────────────────────

/** Lo que la pantalla necesita para editar: cantidades y qué línea de la nota es cuál. */
export interface NotaEnFactura {
  /** Cantidad devuelta por cada línea de la factura, en su orden. */
  readonly cantidades: readonly number[];
  /** Id de la línea de la nota que corresponde a cada línea de la factura (`null` si ninguna). */
  readonly lineasNota: readonly (number | null)[];
  /**
   * Líneas de la nota sin pareja en la factura (otro ítem, o más líneas de un
   * ítem que las facturadas). La pantalla no las toca: no se pierden al guardar.
   */
  readonly sinPareja: number;
}

/**
 * Ubica las líneas de la nota sobre las de la factura. La nota no guarda de qué
 * línea vino cada una (`documento_detalle_afectado` va vacío, como en el ERP),
 * así que se emparejan por ítem en orden: la primera línea de la nota con ese
 * ítem va con la primera de la factura, y así.
 */
export function notaSobreFactura(
  lineas: readonly LineaDevolucion[],
  nota: readonly ComercialDetalleRead[],
): NotaEnFactura {
  const usadas = new Set<number>();
  const cantidades: number[] = [];
  const lineasNota: (number | null)[] = [];
  for (const linea of lineas) {
    const pareja = nota.find(
      (detalle, i) =>
        !usadas.has(i) && detalle.id != null && detalle.item === linea.origen.item?.id,
    );
    if (!pareja) {
      cantidades.push(0);
      lineasNota.push(null);
      continue;
    }
    usadas.add(nota.indexOf(pareja));
    cantidades.push(acotarCantidad(Number(pareja.cantidad ?? 0), linea.facturado));
    lineasNota.push(pareja.id ?? null);
  }
  return { cantidades, lineasNota, sinPareja: nota.length - usadas.size };
}

/** Lo que hay que hacer con las líneas de la nota para dejarlas como en pantalla. */
export interface CambiosLineas {
  readonly crear: readonly ComercialDetallePayload[];
  readonly actualizar: readonly {
    readonly id: number;
    readonly payload: ComercialDetallePayload;
  }[];
  readonly eliminar: readonly number[];
}

/**
 * Diff entre la nota guardada y la pantalla: una línea con pareja se actualiza
 * si cambió su cantidad o se elimina si quedó en cero; una sin pareja se crea si
 * ahora se devuelve algo. Lo demás no se toca.
 */
export function cambiosLineas(
  lineas: readonly LineaDevolucion[],
  cantidades: readonly number[],
  guardada: NotaEnFactura,
  capturaLotes: boolean,
): CambiosLineas {
  const crear: ComercialDetallePayload[] = [];
  const actualizar: { id: number; payload: ComercialDetallePayload }[] = [];
  const eliminar: number[] = [];
  lineas.forEach((linea, i) => {
    const cantidad = acotarCantidad(cantidades[i] ?? 0, linea.facturado);
    const id = guardada.lineasNota[i] ?? null;
    const payload = () => comercialDetalleToPayload(lineaDevuelta(linea, cantidad), capturaLotes);
    if (id == null) {
      if (cantidad > 0) crear.push(payload());
    } else if (cantidad === 0) {
      eliminar.push(id);
    } else if (cantidad !== guardada.cantidades[i]) {
      actualizar.push({ id, payload: payload() });
    }
  });
  return { crear, actualizar, eliminar };
}

/**
 * ¿El reintegro guardado ya es el de la pantalla? Mismas cuentas y montos, en
 * el mismo orden, sin contar los anulados. Si no, se reemplaza entero.
 */
export function mismoReintegro(
  guardados: readonly PagoRead[],
  nuevos: readonly PagoFormRawValue[],
): boolean {
  const vigentes = guardados.filter((pago) => !pago.estado_anulado);
  return (
    vigentes.length === nuevos.length &&
    vigentes.every(
      (pago, i) =>
        pago.cuenta_banco === nuevos[i].cuenta_banco?.id &&
        redondear(Number(pago.pago ?? 0)) === redondear(nuevos[i].pago),
    )
  );
}
