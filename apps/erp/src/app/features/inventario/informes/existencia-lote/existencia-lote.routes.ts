import type { Route } from '@angular/router';

/**
 * Rutas del informe **Existencias por lote** del módulo Inventario.
 *
 * Una única página de listado, cargada lazy. Deriva el módulo activo del
 * `ActiveModuleStore`, igual que los demás informes.
 *
 * URL: `/t/:tenantSlug/inventario/informes/existencia-lote`
 */
export const EXISTENCIA_LOTE_ROUTES: Route[] = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/existencia-lote-list/existencia-lote-list.component').then(
        (m) => m.ExistenciaLoteListComponent,
      ),
  },
];
