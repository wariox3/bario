import { inject } from '@angular/core';
import { Router, type CanActivateFn, type Route } from '@angular/router';
import { ENVIRONMENT } from '@reddoc/core';

/**
 * Documentos que salieron de Venta y se gestionan en el POS (sección Documentos).
 * El id es el mismo en las dos apps.
 */
export const DOCUMENTOS_EN_POS = [
  'factura-pos',
  'factura-pos-electronica',
  'nota-ajuste-pos',
  'devolucion-pos',
] as const;

/**
 * URL del POS que corresponde a una URL vieja del ERP de uno de esos documentos,
 * o `null` si la URL no es de ninguno. Conserva la pantalla: el listado
 * (`…/list` o nada), `nuevo`, `editar/:id` y `detalle/:id`, y la query.
 *
 * `/t/acme/venta/factura-pos/detalle/5` → `<pos>/t/acme/documentos/factura-pos/detalle/5`
 */
export function urlEnPos(posUrl: string, erpUrl: string): string | null {
  const [ruta, query] = erpUrl.split('?', 2);
  const match = /^\/t\/([^/]+)\/venta\/([^/]+)(?:\/(.*))?$/.exec(ruta.replace(/\/+$/, ''));
  if (!match) return null;
  const [, slug, documento, resto = ''] = match;
  if (!(DOCUMENTOS_EN_POS as readonly string[]).includes(documento)) return null;
  const pantalla = resto === 'list' ? '' : resto;
  const base = posUrl.replace(/\/+$/, '');
  const destino = `${base}/t/${slug}/documentos/${documento}${pantalla ? `/${pantalla}` : ''}`;
  return query ? `${destino}?${query}` : destino;
}

/**
 * Lleva un enlace viejo (favorito, historial, enlace compartido) al mismo
 * documento en el POS. Si el entorno no declara `posUrl` o la URL no es de un
 * documento del POS, cae al inicio de Venta.
 */
export const irAlPosGuard: CanActivateFn = (_route, state) => {
  const destino = urlEnPos(inject(ENVIRONMENT).posUrl ?? '', state.url);
  if (destino && /^https?:\/\//.test(destino)) {
    window.location.assign(destino);
    return false;
  }
  const slug = /^\/t\/([^/?]+)/.exec(state.url)?.[1];
  return inject(Router).createUrlTree(slug ? ['/t', slug, 'venta'] : ['/']);
};

/** Una ruta por documento que atrapa cualquier pantalla suya y la manda al POS. */
export const DOCUMENTOS_EN_POS_ROUTES: Route[] = DOCUMENTOS_EN_POS.map((path) => ({
  path,
  children: [{ path: '**', canActivate: [irAlPosGuard], children: [] }],
}));
