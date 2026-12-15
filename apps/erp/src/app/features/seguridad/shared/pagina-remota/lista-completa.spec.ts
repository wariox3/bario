import { TestBed } from '@angular/core/testing';
import { Subject, of, throwError, type Observable } from 'rxjs';
import { ListaCompleta } from './lista-completa';

interface Fila {
  readonly id: number;
  readonly visible: boolean;
}

const filas = (n: number, visible = true): Fila[] =>
  Array.from({ length: n }, (_, i) => ({ id: i + 1, visible }));

const crear = (pedir: () => Observable<readonly Fila[]>, alFallar = jest.fn()) =>
  TestBed.runInInjectionContext(
    () => new ListaCompleta<Fila>(pedir, alFallar, (fila) => fila.visible),
  );

describe('ListaCompleta', () => {
  it('pagina sin volver a pedir', () => {
    const pedir = jest.fn(() => of(filas(30)));
    const lista = crear(pedir);
    lista.reiniciar();
    expect(lista.filas()).toHaveLength(25);
    lista.onPageChange({ page: 1 });
    expect(lista.filas().map((f) => f.id)).toEqual([26, 27, 28, 29, 30]);
    expect(pedir).toHaveBeenCalledTimes(1);
  });

  it('cuenta solo las que se muestran, pero las conserva todas', () => {
    const lista = crear(() => of([...filas(2), { id: 9, visible: false }]));
    lista.reiniciar();
    expect(lista.total()).toBe(2);
    expect(lista.todas()).toHaveLength(3);
  });

  it('al quitar la última fila de una página va a la anterior sin pedir', () => {
    const pedir = jest.fn(() => of(filas(26)));
    const lista = crear(pedir);
    lista.reiniciar();
    lista.onPageChange({ page: 1 });
    lista.quitar(26);
    expect(lista.pagina()).toBe(0);
    expect(lista.filas()).toHaveLength(25);
    expect(pedir).toHaveBeenCalledTimes(1);
  });

  it('agregar una fila que ya existía la reemplaza', () => {
    const recarga = new Subject<readonly Fila[]>();
    const pedir = jest
      .fn<Observable<readonly Fila[]>, []>()
      .mockReturnValueOnce(of([{ id: 1, visible: false }]))
      .mockReturnValue(recarga);
    const lista = crear(pedir);
    lista.reiniciar();
    lista.agregar({ id: 1, visible: true });
    expect(lista.todas()).toEqual([{ id: 1, visible: true }]);
    expect(lista.sinCargar()).toBe(false);
  });

  it('quitar durante una recarga descarta la respuesta vieja', () => {
    const vieja = new Subject<readonly Fila[]>();
    const pedir = jest
      .fn<Observable<readonly Fila[]>, []>()
      .mockReturnValueOnce(of(filas(2)))
      .mockReturnValueOnce(vieja)
      .mockReturnValue(of(filas(1)));
    const lista = crear(pedir);
    lista.reiniciar();
    lista.cargar();
    lista.quitar(2);
    vieja.next(filas(2));
    expect(lista.filas().map((f) => f.id)).toEqual([1]);
  });

  it('si falla avisa y no dice que está vacía de verdad', () => {
    const alFallar = jest.fn();
    const lista = crear(() => throwError(() => new TypeError('red')), alFallar);
    expect(lista.sinCargar()).toBe(true);
    lista.reiniciar();
    expect(alFallar).toHaveBeenCalledTimes(1);
    expect(lista.todas()).toBeNull();
    expect(lista.sinCargar()).toBe(false);
  });
});
