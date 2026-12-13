import type { AccionesFila, FilaMatriz, OpcionMatriz } from './acciones-matriz.types';

/** Banda de la matriz: una aplicación con sus filas, ordenadas por nombre. */
export interface BandaMatriz {
  readonly grupo: string;
  readonly filas: readonly FilaMatriz[];
}

/** Orden de bandas y pills: el de la aplicación y, a igual orden, el nombre. */
function porGrupo(a: Pick<FilaMatriz, 'grupo' | 'grupoOrden'>, b: typeof a): number {
  return a.grupoOrden - b.grupoOrden || a.grupo.localeCompare(b.grupo);
}

/** Agrupa las filas por aplicación y, dentro, por nombre. */
export function agruparFilas(filas: readonly FilaMatriz[]): BandaMatriz[] {
  const bandas = new Map<string, { grupoOrden: number; filas: FilaMatriz[] }>();
  for (const fila of filas) {
    const banda = bandas.get(fila.grupo) ?? { grupoOrden: fila.grupoOrden, filas: [] };
    banda.filas.push(fila);
    bandas.set(fila.grupo, banda);
  }
  return [...bandas.entries()]
    .map(([grupo, banda]) => ({ grupo, ...banda }))
    .sort(porGrupo)
    .map(({ grupo, filas: lista }) => ({
      grupo,
      filas: [...lista].sort((a, b) => a.nombre.localeCompare(b.nombre)),
    }));
}

/** Las aplicaciones del catálogo, sin repetir y en el orden de las bandas. */
export function gruposDelCatalogo(catalogo: readonly OpcionMatriz[]): string[] {
  const grupos = new Map<string, OpcionMatriz>();
  for (const opcion of catalogo) if (!grupos.has(opcion.grupo)) grupos.set(opcion.grupo, opcion);
  return [...grupos.values()].sort(porGrupo).map((opcion) => opcion.grupo);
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

/** Sin `aplicacion_id` (backend anterior) la banda va al final. */
export const GRUPO_SIN_ORDEN = Number.MAX_SAFE_INTEGER;
