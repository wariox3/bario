import { signal } from '@angular/core';
import { map, of, type Observable } from 'rxjs';

/**
 * Qué ítems del catálogo ya tiene el dueño (usuario o grupo), para que un modal
 * de agregar los marque. Pregunta solo por los que no conoce y los recuerda
 * mientras el modal esté abierto.
 */
export class Asignados<T> {
  private readonly filas = signal<ReadonlyMap<number, T>>(new Map());
  private readonly consultados = new Set<number>();
  /** Ya se conocen todas las filas del dueño: no hay nada que preguntar. */
  private completo = false;

  /**
   * @param idDe Id del ítem del catálogo al que corresponde una fila.
   * @param pedir Las filas del dueño para esos ítems. Como máximo una página: hay
   *   una sola fila por ítem, así que la respuesta siempre cabe en otra.
   */
  constructor(
    private readonly idDe: (fila: T) => number,
    private readonly pedir: (items: readonly number[]) => Observable<readonly T[]>,
  ) {}

  /** Al abrir el modal. Con `todas` (cuando se tienen todas) no hará falta consultar. */
  reiniciar(todas: readonly T[] | null = null): void {
    this.consultados.clear();
    this.completo = todas !== null;
    this.filas.set(new Map((todas ?? []).map((fila) => [this.idDe(fila), fila])));
  }

  /** Averigua los ítems que falten; emite una vez, cuando ya se conocen todos. */
  resolver(items: readonly number[]): Observable<void> {
    const faltan = this.completo ? [] : items.filter((item) => !this.consultados.has(item));
    if (faltan.length === 0) return of(undefined);
    return this.pedir(faltan).pipe(
      map((filas) => {
        for (const item of faltan) this.consultados.add(item);
        this.sumar(filas);
      }),
    );
  }

  /** Una fila recién guardada. */
  agregar(fila: T): void {
    this.consultados.add(this.idDe(fila));
    this.sumar([fila]);
  }

  de(item: number): T | undefined {
    return this.filas().get(item);
  }

  private sumar(filas: readonly T[]): void {
    this.filas.update(
      (actual) => new Map([...actual, ...filas.map((fila) => [this.idDe(fila), fila] as const)]),
    );
  }
}
