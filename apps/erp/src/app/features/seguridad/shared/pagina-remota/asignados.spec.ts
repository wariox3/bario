import { Subject, of } from 'rxjs';
import { Asignados } from './asignados';

interface Fila {
  readonly id: number;
  readonly item: number;
}

/** El dueño tiene los ítems pares; el id de la fila es otro número. */
const pares = (items: readonly number[]) =>
  of(items.filter((item) => item % 2 === 0).map((item) => ({ id: item + 100, item })));

const crear = (pedir = jest.fn(pares)) => ({
  pedir,
  asignados: new Asignados<Fila>((fila) => fila.item, pedir),
});

describe('Asignados', () => {
  it('si se tienen todas las filas no consulta', () => {
    const { pedir, asignados } = crear();
    asignados.reiniciar([{ id: 101, item: 1 }]);
    asignados.resolver([1, 2]).subscribe();
    expect(pedir).not.toHaveBeenCalled();
    expect(asignados.de(1)?.id).toBe(101);
    expect(asignados.de(2)).toBeUndefined();
  });

  it('pregunta solo por los ítems que no conoce', () => {
    const { pedir, asignados } = crear();
    asignados.reiniciar();
    asignados.resolver([1, 2]).subscribe();
    asignados.resolver([2, 1]).subscribe();
    asignados.resolver([2, 3, 4]).subscribe();
    expect(pedir.mock.calls).toEqual([[[1, 2]], [[3, 4]]]);
    expect([1, 2, 3, 4].filter((item) => asignados.de(item))).toEqual([2, 4]);
  });

  it('una consulta cancelada se vuelve a hacer', () => {
    const pedir = jest.fn(() => new Subject<readonly Fila[]>());
    const asignados = new Asignados<Fila>((fila) => fila.item, pedir);
    asignados.reiniciar();
    asignados.resolver([1]).subscribe().unsubscribe();
    asignados.resolver([1]).subscribe();
    expect(pedir).toHaveBeenCalledTimes(2);
  });

  it('recuerda lo recién agregado y lo olvida al reabrir', () => {
    const { pedir, asignados } = crear();
    asignados.reiniciar();
    asignados.agregar({ id: 103, item: 3 });
    asignados.resolver([3]).subscribe();
    expect(pedir).not.toHaveBeenCalled();
    expect(asignados.de(3)?.id).toBe(103);
    asignados.reiniciar();
    expect(asignados.de(3)).toBeUndefined();
  });
});
