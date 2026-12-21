import { repartir } from './reparto';

describe('repartir', () => {
  it('efectivo de más: cubre el total y el resto es cambio', () => {
    expect(repartir([{ medio: 'efectivo', monto: 50_000 }], 47_600)).toEqual({
      porCubrir: 47_600,
      recibido: 50_000,
      efectivo: 47_600,
      faltante: 0,
      cambio: 2_400,
      exceso: 0,
    });
  });

  it('con transferencia, el efectivo solo cubre el resto y el cambio sale de él', () => {
    expect(
      repartir(
        [
          { medio: 'efectivo', monto: 30_000 },
          { medio: 'transferencia', monto: 20_000 },
        ],
        47_600,
      ),
    ).toMatchObject({ porCubrir: 27_600, efectivo: 27_600, cambio: 2_400, faltante: 0 });
  });

  it('lo que no alcanza queda como faltante; un monto vacío vale cero', () => {
    expect(
      repartir(
        [
          { medio: 'efectivo', monto: 30_000 },
          { medio: 'transferencia', monto: null },
        ],
        47_600,
      ),
    ).toMatchObject({ faltante: 17_600, cambio: 0 });
  });

  it('una transferencia por encima del total es exceso, no cambio', () => {
    expect(repartir([{ medio: 'transferencia', monto: 50_000 }], 47_600)).toMatchObject({
      exceso: 2_400,
      cambio: 0,
      faltante: 0,
    });
  });

  it('suma en centavos sin arrastrar error de coma flotante', () => {
    expect(
      repartir(
        [
          { medio: 'transferencia', monto: 0.1 },
          { medio: 'transferencia', monto: 0.2 },
        ],
        0.3,
      ),
    ).toMatchObject({ faltante: 0, exceso: 0 });
  });
});
