import type { AccionesFila, FilaMatriz } from './acciones-matriz.types';

/** Banda de la matriz: una aplicación con sus filas. */
export interface BandaMatriz {
  readonly grupo: string;
  readonly filas: readonly FilaMatriz[];
}

/**
 * Agrupa una página de filas por aplicación **en el orden en que llegan**: el
 * backend ya las manda por aplicación y nombre, y reordenar acá descuadraría las
 * bandas de una página con las de la siguiente.
 */
export function agruparFilas(filas: readonly FilaMatriz[]): BandaMatriz[] {
  const bandas = new Map<string, FilaMatriz[]>();
  for (const fila of filas) bandas.set(fila.grupo, [...(bandas.get(fila.grupo) ?? []), fila]);
  return [...bandas.entries()].map(([grupo, lista]) => ({ grupo, filas: lista }));
}

/** Cuántas de las acciones da la fila. */
export function accionesDadas(fila: AccionesFila, acciones: readonly string[]): number {
  return acciones.filter((accion) => fila[accion]).length;
}

/** Todas las acciones con el mismo valor: lo que manda el contador de la fila. */
export function todasLasAcciones(acciones: readonly string[], valor: boolean): AccionesFila {
  return Object.fromEntries(acciones.map((accion) => [accion, valor]));
}

/**
 * Solo las banderas de `acciones` que vengan en `fuente`. Sirve para sacarlas
 * de una fila del backend y para no pisar lo pintado si la respuesta no las trae.
 */
export function extraerAcciones(fuente: object | null, acciones: readonly string[]): AccionesFila {
  const out: Record<string, boolean> = {};
  if (!fuente) return out;
  const valores = fuente as Readonly<Record<string, unknown>>;
  for (const accion of acciones) {
    const valor = valores[accion];
    if (typeof valor === 'boolean') out[accion] = valor;
  }
  return out;
}
