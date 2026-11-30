import type { LoteOpcion } from '@reddoc/core';
import type { LineaCarrito } from '../carrito/carrito.model';
import { LotesInsuficientesError, asignarLotesFefo } from './lotes-cobro';

function linea(itemId: number, cantidad: number, manejaLote = true): LineaCarrito {
  return {
    item: { id: itemId, nombre: `Ítem ${itemId}`, precio: 1, maneja_lote: manejaLote },
    cantidad,
    lotes: [],
  } as unknown as LineaCarrito;
}

const opcion = (lote: string, maximo: number): LoteOpcion => ({
  lote,
  maximo,
  fecha_vence: null,
  fecha_fabricacion: null,
});

describe('asignarLotesFefo', () => {
  const disponibles = new Map([[7, [opcion('VENCE-ANTES', 3), opcion('VENCE-DESPUES', 10)]]]);

  it('reparte desde el lote que vence antes', () => {
    const [resultado] = asignarLotesFefo([linea(7, 5)], disponibles);
    expect(resultado.lotes.map((l) => [l.lote, l.cantidad])).toEqual([
      ['VENCE-ANTES', 3],
      ['VENCE-DESPUES', 2],
    ]);
  });

  it('dos líneas del mismo ítem no toman dos veces lo mismo', () => {
    const [, segunda] = asignarLotesFefo([linea(7, 2), linea(7, 4)], disponibles);
    expect(segunda.lotes.map((l) => [l.lote, l.cantidad])).toEqual([
      ['VENCE-ANTES', 1],
      ['VENCE-DESPUES', 3],
    ]);
  });

  it('las líneas sin lote salen como llegaron', () => {
    const sinLote = linea(9, 1, false);
    expect(asignarLotesFefo([sinLote], disponibles)[0]).toBe(sinLote);
  });

  it('si no alcanza, detiene el cobro', () => {
    expect(() => asignarLotesFefo([linea(7, 20)], disponibles)).toThrow(LotesInsuficientesError);
  });

  it('un ítem con lote sin lotes disponibles tampoco se cobra', () => {
    expect(() => asignarLotesFefo([linea(8, 1)], disponibles)).toThrow(LotesInsuficientesError);
  });
});
