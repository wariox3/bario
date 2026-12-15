import { TestBed } from '@angular/core/testing';
import { Subject, of, throwError, type Observable } from 'rxjs';
import type { PaginatedResponse } from '@reddoc/core';
import { PaginaRemota } from './pagina-remota';

interface Fila {
  readonly id: number;
}

const pagina = (ids: readonly number[], count: number): PaginatedResponse<Fila> => ({
  count,
  next: null,
  previous: null,
  results: ids.map((id) => ({ id })),
});

const crear = (
  pedir: (pagina: number) => Observable<PaginatedResponse<Fila>>,
  alFallar: (err: unknown) => void = () => undefined,
) => TestBed.runInInjectionContext(() => new PaginaRemota<Fila>(pedir, alFallar));

describe('PaginaRemota', () => {
  it('guarda la página pedida y el total del backend', () => {
    const lista = crear((n) => of(pagina([n * 10], 60)));
    lista.reiniciar();
    lista.cargar(2);
    expect(lista.filas()).toEqual([{ id: 20 }]);
    expect(lista.total()).toBe(60);
    expect(lista.pagina()).toBe(2);
  });

  it('no repite la petición de la página visible', () => {
    const pedir = jest.fn((n: number) => of(pagina([n], 60)));
    const lista = crear(pedir);
    lista.reiniciar();
    lista.onPageChange({ page: 0 });
    expect(pedir).toHaveBeenCalledTimes(1);
  });

  it('descarta la respuesta de una página que ya no se espera', () => {
    const lenta = new Subject<PaginatedResponse<Fila>>();
    const lista = crear((n) => (n === 1 ? lenta : of(pagina([n], 60))));
    lista.reiniciar();
    lista.cargar(1);
    lista.cargar(2);
    lenta.next(pagina([99], 60));
    expect(lista.filas()).toEqual([{ id: 2 }]);
    expect(lista.cargando()).toBe(false);
  });

  it('si falla, conserva la página que estaba a la vista y avisa', () => {
    const alFallar = jest.fn();
    const lista = crear(
      (n) => (n === 1 ? throwError(() => new TypeError('red')) : of(pagina([7], 60))),
      alFallar,
    );
    lista.reiniciar();
    lista.cargar(1);
    expect(lista.pagina()).toBe(0);
    expect(lista.filas()).toEqual([{ id: 7 }]);
    expect(alFallar).toHaveBeenCalledTimes(1);
  });

  it('está completa solo si todas las filas caben en lo cargado', () => {
    const todas = crear(() => of(pagina([1, 2], 2)));
    expect(todas.completa()).toBe(false);
    todas.reiniciar();
    expect(todas.completa()).toBe(true);

    const parte = crear(() => of(pagina([1, 2], 30)));
    parte.reiniciar();
    expect(parte.completa()).toBe(false);

    const fallida = crear(() => throwError(() => new TypeError('red')));
    fallida.reiniciar();
    expect(fallida.completa()).toBe(false);
  });

  it('al quitar la última fila de una página se va a la anterior', () => {
    const pedir = jest.fn((n: number) => of(pagina(n === 1 ? [26] : [1], n === 1 ? 26 : 25)));
    const lista = crear(pedir);
    lista.reiniciar();
    lista.cargar(1);
    lista.quitar(26);
    expect(pedir).toHaveBeenLastCalledWith(0);
    expect(lista.pagina()).toBe(0);
    expect(lista.total()).toBe(25);
  });
});
