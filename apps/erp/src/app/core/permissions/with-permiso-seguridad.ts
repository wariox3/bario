import { inject } from '@angular/core';
import type { CanMatchFn, Route } from '@angular/router';
import { accessDeniedTwin, assertTwinnablePath } from './access-denied-route';
import { PermisosUsuarioService, type PermisoRuta } from './permisos-usuario.service';

/** Clave bajo la que `withPermisoSeguridad` deja el permiso en el `data` de la ruta. */
export const PERMISO_SEGURIDAD_ROUTE_DATA_KEY = 'permisoSeguridad';

/**
 * Bloquea una pantalla cuyo permiso el usuario no tiene: el del catálogo, o una
 * acción sobre un modelo (`{ modelo, accion }`). Es para las
 * que no consultan nada al entrar y por eso no reciben un 403 que las bloquee:
 * se pregunta antes, en el `canMatch`.
 */
export const permisoSeguridadGuard: CanMatchFn = (route: Route) => {
  const permiso = route.data?.[PERMISO_SEGURIDAD_ROUTE_DATA_KEY] as PermisoRuta | undefined;
  if (permiso === undefined) return true;

  return inject(PermisosUsuarioService).puedeAbrir(permiso);
};

/**
 * Protege la ruta de un informe, un proceso o una utilidad, devolviendo el par de rutas (real +
 * gemela de acceso denegado), igual que `withPermission`.
 *
 * @throws {ProtectedRouteError} si la ruta no declara `path`, o si es comodín.
 */
export function withPermisoSeguridad(permiso: PermisoRuta, route: Route): Route[] {
  const nombre =
    'modelo' in permiso
      ? `${permiso.modelo}:${permiso.accion}`
      : `${permiso.app}:${permiso.codigo}`;
  const path = assertTwinnablePath(route.path, `withPermisoSeguridad("${nombre}")`);

  return [
    {
      ...route,
      canMatch: [...(route.canMatch ?? []), permisoSeguridadGuard],
      data: { ...route.data, [PERMISO_SEGURIDAD_ROUTE_DATA_KEY]: permiso },
    },
    accessDeniedTwin(path, 'permiso'),
  ];
}
