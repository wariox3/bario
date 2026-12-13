import { HttpErrorResponse } from '@angular/common/http';
import { TIPOS_PERMISO, type PermisoCatalogo, type TipoPermiso } from './grupo.model';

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
