import {
  posDocumentoToPayload,
  redondearMoneda,
  type ErpSelectOption,
  type PagoPayload,
  type PagoRead,
  type PosDocumentoPayload,
} from '@reddoc/core';
import type { SolicitudCobro } from './cobro.model';
import type { PagoCobro } from './pago-cobro.model';

/**
 * Método de pago de todo documento POS, sea cual sea el medio: va fijo, sin
 * consultar el catálogo del tenant (decisión de producto). El medio real del
 * cobro queda en la cuenta del pago.
 */
export const METODO_PAGO_POS_ID = 1;

/**
 * Solicitud de cobro → documento POS listo para `POST documento/`.
 *
 * Una venta de caja se factura y vence hoy, a contado, con el método de pago
 * fijo (`METODO_PAGO_POS_ID`). Todas las líneas salen
 * del almacén configurado en la caja al momento de cobrar (no del que había al
 * agregarlas), y viajan embebidas con sus impuestos. El documento queda en el
 * turno abierto de quien cobra.
 */
export function solicitudToPayload(
  solicitud: SolicitudCobro,
  plazoContado: ErpSelectOption,
  hoy: Date,
): PosDocumentoPayload {
  const { venta, almacen } = solicitud;
  const documento = posDocumentoToPayload(
    {
      contacto: venta.contacto,
      fecha: hoy,
      fecha_vence: hoy,
      plazo_pago: plazoContado,
      sede: solicitud.sede,
      almacen,
      metodo_pago: { id: METODO_PAGO_POS_ID, nombre: '' },
      asesor: solicitud.asesor,
      orden_compra: null,
      comentario: solicitud.comentario,
      detalles: venta.lineas.map((linea) => ({ ...linea, almacen })),
    },
    solicitud.documentoTipoId,
    true,
    // Las facturas POS mueven inventario: los lotes de las líneas con lote viajan.
    true,
  );
  return { ...documento, soporte: solicitud.soporte, turno: solicitud.turno };
}

/** Pagos del cobro → cuerpos de `POST documento-pago/` contra el documento creado. */
export function pagosToPayload(documentoId: number, pagos: readonly PagoCobro[]): PagoPayload[] {
  return pagos.map((p) => ({
    documento: documentoId,
    cuenta_banco: p.cuentaBanco.id,
    pago: p.monto.toFixed(2),
  }));
}

/** Lo que suman los pagos del cobro, en centavos. */
export function totalPagos(pagos: readonly PagoCobro[]): number {
  return redondearMoneda(pagos.reduce((acc, p) => acc + p.monto, 0));
}

/**
 * Los pagos ajustados al total con que quedó guardado el documento. Los montos
 * salen del total del carrito; si el backend calculó otro, la diferencia va al
 * último pago: el backend no aprueba un documento con pagos por encima de su
 * total, y por debajo lo dejaría con saldo pendiente. El efectivo va de último
 * para que la diferencia no altere una transferencia, que ya entró por su valor.
 * Un pago que quedaría en cero no se registra: su diferencia pasa al anterior.
 */
export function ajustarPagos(pagos: readonly PagoCobro[], total: number): readonly PagoCobro[] {
  const diferencia = redondearMoneda(total - totalPagos(pagos));
  if (diferencia === 0 || pagos.length === 0) return pagos;
  const ultimo = pagos[pagos.length - 1];
  const monto = redondearMoneda(ultimo.monto + diferencia);
  if (monto <= 0 && pagos.length > 1) return ajustarPagos(pagos.slice(0, -1), total);
  return [...pagos.slice(0, -1), { ...ultimo, monto }];
}

/**
 * Los pagos del cobro que todavía no están en el documento, comparando por cuenta
 * y monto uno a uno (dos transferencias iguales son dos pagos). `null` si el
 * documento tiene alguno que no es del cobro. Los anulados no cuentan.
 */
export function pagosFaltantes(
  pagos: readonly PagoCobro[],
  registrados: readonly PagoRead[],
): readonly PagoCobro[] | null {
  const faltan = [...pagos];
  for (const registrado of registrados) {
    if (registrado.estado_anulado) continue;
    const monto = montoRegistrado(registrado);
    const indice = faltan.findIndex(
      (p) => p.cuentaBanco.id === registrado.cuenta_banco && redondearMoneda(p.monto) === monto,
    );
    if (indice < 0) return null;
    faltan.splice(indice, 1);
  }
  return faltan;
}

/** Lo que suman los pagos vigentes que ya tiene el documento. */
export function totalRegistrado(registrados: readonly PagoRead[]): number {
  return redondearMoneda(
    registrados.filter((p) => !p.estado_anulado).reduce((acc, p) => acc + montoRegistrado(p), 0),
  );
}

function montoRegistrado(pago: PagoRead): number {
  return redondearMoneda(Number(pago.pago ?? 0));
}
