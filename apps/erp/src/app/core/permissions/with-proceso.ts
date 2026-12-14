import { inject } from '@angular/core';
import type { CanMatchFn, Route } from '@angular/router';
import { accessDeniedTwin, assertTwinnablePath } from './access-denied-route';
import { PermisosUsuarioService, type Proceso } from './permisos-usuario.service';

/** Clave bajo la que `withProceso` deja el proceso en el `data` de la ruta. */
export const PROCESO_ROUTE_DATA_KEY = 'proceso';

/**
 * Bloquea la pantalla de un proceso que el usuario no puede ejecutar. La
 * pantalla no consulta nada al entrar, así que no hay un 403 que la bloquee:
 * se pregunta antes, en el `canMatch`.
 */
export const procesoGuard: CanMatchFn = (route: Route) => {
  const proceso = route.data?.[PROCESO_ROUTE_DATA_KEY] as Proceso | undefined;
  if (proceso === undefined) return true;

  return inject(PermisosUsuarioService).puedeEjecutar(proceso);
};

/**
 * Protege la ruta de un proceso, devolviendo el par de rutas (real + gemela de
 * acceso denegado), igual que `withPermission`.
 *
 * @throws {ProtectedRouteError} si la ruta no declara `path`, o si es comodín.
 */
export function withProceso(proceso: Proceso, route: Route): Route[] {
  const path = assertTwinnablePath(route.path, `withProceso("${proceso.app}:${proceso.codigo}")`);

  return [
    {
      ...route,
      canMatch: [...(route.canMatch ?? []), procesoGuard],
      data: { ...route.data, [PROCESO_ROUTE_DATA_KEY]: proceso },
    },
    accessDeniedTwin(path, 'permiso'),
  ];
}
