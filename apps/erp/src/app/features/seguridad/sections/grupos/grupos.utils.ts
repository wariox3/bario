import { HttpErrorResponse } from '@angular/common/http';
import {
  ACCIONES_MODELO,
  TIPOS_PERMISO,
  type GrupoModeloAcciones,
  type ModeloFila,
  type PermisoCatalogo,
  type TipoPermiso,
} from './grupo.model';

/** Banda de la matriz de modelos: una app con sus filas, ordenadas por nombre. */
export interface ModelosPorApp<T extends ModeloFila = ModeloFila> {
  readonly app: string;
  readonly filas: readonly T[];
}

/** Agrupa las filas por app (alfabético) y, dentro, por nombre del modelo. */
export function agruparModelosPorApp<T extends ModeloFila>(
  filas: readonly T[],
): ModelosPorApp<T>[] {
  const porApp = new Map<string, T[]>();
  for (const fila of filas) {
    // El serializer los declara nullable; la FK no lo es, así que vacío no debería llegar.
    const app = fila.modelo_app ?? '';
    const lista = porApp.get(app) ?? [];
    lista.push(fila);
    porApp.set(app, lista);
  }
  return [...porApp.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([app, lista]) => ({
      app,
      filas: [...lista].sort((a, b) =>
        (a.modelo_nombre ?? '').localeCompare(b.modelo_nombre ?? ''),
      ),
    }));
}

/** Cuántas de las 4 acciones da la fila. */
export function accionesDadas(fila: GrupoModeloAcciones): number {
  return ACCIONES_MODELO.filter((accion) => fila[accion]).length;
}

/** Las 4 acciones con el mismo valor: lo que manda el contador de la fila. */
export function todasLasAcciones(valor: boolean): GrupoModeloAcciones {
  return { leer: valor, crear: valor, editar: valor, eliminar: valor };
}

/** Banda de la pestaña Permiso: una app y, dentro, un bloque por tipo. */
export interface PermisosPorApp {
  readonly app: string;
  readonly tipos: readonly { readonly tipo: TipoPermiso; readonly permisos: PermisoCatalogo[] }[];
}

/**
 * Agrupa el catálogo por app y tipo, respetando el orden del backend
 * (`app`, `tipo`, `orden`): las apps en el orden en que llegan, los tipos en el
 * de `TIPOS_PERMISO` y los permisos por `orden`.
 */
export function agruparPermisos(catalogo: readonly PermisoCatalogo[]): PermisosPorApp[] {
  const porApp = new Map<string, Map<TipoPermiso, PermisoCatalogo[]>>();
  for (const permiso of catalogo) {
    const tipos = porApp.get(permiso.app) ?? new Map<TipoPermiso, PermisoCatalogo[]>();
    const lista = tipos.get(permiso.tipo) ?? [];
    lista.push(permiso);
    tipos.set(permiso.tipo, lista);
    porApp.set(permiso.app, tipos);
  }
  return [...porApp.entries()].map(([app, tipos]) => ({
    app,
    tipos: TIPOS_PERMISO.filter((tipo) => tipos.has(tipo)).map((tipo) => ({
      tipo,
      permisos: [...(tipos.get(tipo) ?? [])].sort((a, b) => a.orden - b.orden),
    })),
  }));
}

/**
 * ¿Es un error de validación? Las lecturas van con el toast del interceptor,
 * que avisa red, 403, 404 y 5xx pero no 400/422: esos los avisa la pantalla.
 */
export function esErrorDeValidacion(err: unknown): boolean {
  return err instanceof HttpErrorResponse && (err.status === 400 || err.status === 422);
}

/** Minúsculas y sin tildes, para que «telefono» encuentre «Teléfono» al buscar. */
export function normalizarBusqueda(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}
