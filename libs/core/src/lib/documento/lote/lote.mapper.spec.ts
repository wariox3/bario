import {
  estadoLotes,
  lotesConCantidad,
  lotesDelPayload,
  lotesDesdeRead,
  lotesToPayload,
  lotesSugeridos,
  repartirFefo,
  sumaLotes,
} from './lote.mapper';
import type { LoteLinea } from './lote.model';

const lote = (codigo: string, cantidad: number | null): LoteLinea => ({
  lote: codigo,
  cantidad,
  fecha_vence: null,
  fecha_fabricacion: null,
});

describe('lotesDesdeRead', () => {
  it('pasa la cantidad decimal a número y conserva las fechas', () => {
    expect(
      lotesDesdeRead([
        {
          id: 1,
          lote: 'L01',
          cantidad: '6.000000',
          fecha_vence: '2027-03-05',
          fecha_fabricacion: null,
        },
      ]),
    ).toEqual([{ lote: 'L01', cantidad: 6, fecha_vence: '2027-03-05', fecha_fabricacion: null }]);
  });

  it('sin lotes devuelve una lista vacía', () => {
    expect(lotesDesdeRead(undefined)).toEqual([]);
  });
});

describe('lotesToPayload', () => {
  it('normaliza el código como lo guarda el backend', () => {
    expect(lotesToPayload([lote('  l01 ', 2)])[0].lote).toBe('L01');
  });
});

describe('estadoLotes', () => {
  it('no aplica si el ítem no maneja lote', () => {
    expect(estadoLotes(false, 5, [])).toBe('no-aplica');
  });

  it('faltan si maneja lote y no hay ninguno', () => {
    expect(estadoLotes(true, 5, [])).toBe('faltan');
  });

  it('cuadra cuando la suma es la cantidad, sin errores de coma flotante', () => {
    expect(estadoLotes(true, 0.3, [lote('A', 0.1), lote('B', 0.2)])).toBe('ok');
  });

  it('no cuadra cuando la suma difiere', () => {
    expect(estadoLotes(true, 10, [lote('A', 4), lote('B', 5)])).toBe('no-cuadra');
  });
});

describe('sumaLotes', () => {
  it('trata la cantidad vacía como cero', () => {
    expect(sumaLotes([lote('A', 3), lote('B', null)])).toBe(3);
  });
});

describe('lotesConCantidad', () => {
  it('un solo lote sigue la cantidad de la línea', () => {
    expect(lotesConCantidad([lote('A', 3)], 7)).toEqual([lote('A', 7)]);
  });

  it('con varios lotes no adivina el reparto', () => {
    const lotes = [lote('A', 3), lote('B', 4)];
    expect(lotesConCantidad(lotes, 10)).toBe(lotes);
  });
});

describe('lotesDelPayload', () => {
  it('manda los lotes solo si el documento los captura y el ítem los maneja', () => {
    expect(lotesDelPayload(true, true, [lote('A', 1)])).toEqual({
      lotes: [{ lote: 'A', cantidad: 1, fecha_vence: null, fecha_fabricacion: null }],
    });
    expect(lotesDelPayload(false, true, [lote('A', 1)])).toEqual({});
    expect(lotesDelPayload(true, false, [])).toEqual({});
  });

  it('un ítem con lote sin lotes manda la lista vacía (los borra)', () => {
    expect(lotesDelPayload(true, true, [])).toEqual({ lotes: [] });
  });
});

describe('repartirFefo', () => {
  const opciones = [
    { lote: 'VENCE-ANTES', maximo: 4 },
    { lote: 'VENCE-DESPUES', maximo: 10 },
  ];

  it('toma primero del que vence antes y completa con el siguiente', () => {
    expect([...repartirFefo(6, opciones)]).toEqual([
      ['VENCE-ANTES', 4],
      ['VENCE-DESPUES', 2],
    ]);
  });

  it('si alcanza con el primero no toca los demás', () => {
    expect([...repartirFefo(3, opciones)]).toEqual([['VENCE-ANTES', 3]]);
  });

  it('si no alcanza reparte lo que hay', () => {
    expect([...repartirFefo(20, opciones)]).toEqual([
      ['VENCE-ANTES', 4],
      ['VENCE-DESPUES', 10],
    ]);
  });

  it('sin cantidad no reparte nada', () => {
    expect(repartirFefo(null, opciones).size).toBe(0);
  });
});

describe('lotesSugeridos', () => {
  it('arma los lotes del reparto con las fechas de cada lote', () => {
    expect(
      lotesSugeridos(5, [
        { lote: 'A', maximo: 3, fecha_vence: '2027-01-01', fecha_fabricacion: null },
        { lote: 'B', maximo: 9, fecha_vence: '2027-06-01', fecha_fabricacion: null },
        { lote: 'C', maximo: 9, fecha_vence: null, fecha_fabricacion: null },
      ]),
    ).toEqual([
      { lote: 'A', cantidad: 3, fecha_vence: '2027-01-01', fecha_fabricacion: null },
      { lote: 'B', cantidad: 2, fecha_vence: '2027-06-01', fecha_fabricacion: null },
    ]);
  });
});
