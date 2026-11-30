import { lotesSugeridos, sumaLotes, type LoteLinea, type LoteOpcion } from '@reddoc/core';
import type { LineaCarrito } from '../carrito/carrito.model';

/**
 * Lo que tiene un ítem con lote no alcanza para lo que se quiere vender. El
 * cobro se detiene antes de crear la factura: el backend la rechazaría al
 * aprobar, y la venta quedaría a medio cobrar.
 */
export class LotesInsuficientesError extends Error {
  constructor(
    readonly item: string,
    readonly disponible: number,
    readonly cantidad: number,
  ) {
    super(`Los lotes de ${item} no alcanzan: hay ${disponible}, se piden ${cantidad}`);
    this.name = 'LotesInsuficientesError';
  }
}

/** La línea pide lotes: su ítem los maneja. */
export function pideLotes(linea: LineaCarrito): boolean {
  return linea.item.maneja_lote === true;
}

/**
 * Asigna los lotes de cada línea con el reparto **FEFO** —primero el que vence
 * antes— sobre los lotes con disponible de cada ítem en el almacén de la caja.
 *
 * Si un ítem aparece en varias líneas, la segunda toma de lo que dejó la
 * primera. Las líneas sin lote salen como llegaron.
 *
 * @throws LotesInsuficientesError si lo que hay de un ítem no cubre su línea.
 */
export function asignarLotesFefo(
  lineas: readonly LineaCarrito[],
  disponiblesPorItem: ReadonlyMap<number, readonly LoteOpcion[]>,
): LineaCarrito[] {
  const restantes = new Map<number, LoteOpcion[]>();
  for (const [itemId, opciones] of disponiblesPorItem) restantes.set(itemId, [...opciones]);

  return lineas.map((linea) => {
    if (!pideLotes(linea)) return linea;
    const opciones = restantes.get(linea.item.id) ?? [];
    const lotes: LoteLinea[] = lotesSugeridos(linea.cantidad, opciones);
    const asignado = sumaLotes(lotes);
    if (asignado < linea.cantidad) {
      throw new LotesInsuficientesError(linea.item.nombre, asignado, linea.cantidad);
    }
    const usado = new Map(lotes.map((l) => [l.lote, l.cantidad ?? 0]));
    restantes.set(
      linea.item.id,
      opciones.map((o) => ({ ...o, maximo: o.maximo - (usado.get(o.lote) ?? 0) })),
    );
    return { ...linea, lotes };
  });
}
