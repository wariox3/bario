import { HttpErrorResponse } from '@angular/common/http';
import type { PermisoCatalogo, PermisoFila, TipoPermiso } from './grupo.model';

/** Banda de la pestaña Permiso: una app y, dentro, un bloque por tipo. */
export interface PermisosPorApp {
  readonly app: string;
  readonly tipos: readonly { readonly tipo: TipoPermiso; readonly permisos: PermisoFila[] }[];
}

/**
 * Agrupa una página de permisos por app y tipo **en el orden en que llegan**: el
 * backend ya los manda por app, tipo y orden, y reordenar acá descuadraría las
 * bandas de una página con las de la siguiente.
 */
export function agruparPermisos(filas: readonly PermisoFila[]): PermisosPorApp[] {
  const porApp = new Map<string, Map<TipoPermiso, PermisoFila[]>>();
  for (const fila of filas) {
    const app = fila.permiso_aplicacion_nombre || fila.permiso_app;
    const tipos = porApp.get(app) ?? new Map<TipoPermiso, PermisoFila[]>();
    tipos.set(fila.permiso_tipo, [...(tipos.get(fila.permiso_tipo) ?? []), fila]);
    porApp.set(app, tipos);
  }
  return [...porApp.entries()].map(([app, tipos]) => ({
    app,
    tipos: [...tipos.entries()].map(([tipo, permisos]) => ({ tipo, permisos })),
  }));
}

/** Filtros del modal de permisos; `null` = todos. */
export interface FiltroPermisos {
  readonly busqueda: string;
  readonly tipo: TipoPermiso | null;
  readonly aplicacionId: number | null;
}

/** Lo que el modal muestra del catálogo. La búsqueda no distingue tildes ni mayúsculas. */
export function filtrarPermisos(
  catalogo: readonly PermisoCatalogo[],
  { busqueda, tipo, aplicacionId }: FiltroPermisos,
): readonly PermisoCatalogo[] {
  const termino = normalizarBusqueda(busqueda.trim());
  return catalogo.filter(
    (permiso) =>
      (tipo === null || permiso.tipo === tipo) &&
      (aplicacionId === null || permiso.aplicacion === aplicacionId) &&
      normalizarBusqueda(permiso.nombre).includes(termino),
  );
}

/** Minúsculas y sin tildes, para que «telefono» encuentre «Teléfono» al buscar. */
export function normalizarBusqueda(texto: string): string {
  return texto.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
}

/**
 * ¿Es un error de validación? Las lecturas van con el toast del interceptor,
 * que avisa red, 403, 404 y 5xx pero no 400/422: esos los avisa la pantalla.
 */
export function esErrorDeValidacion(err: unknown): boolean {
  return err instanceof HttpErrorResponse && (err.status === 400 || err.status === 422);
}
