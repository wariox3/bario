import type { Routes } from '@angular/router';

/**
 * Rutas de la sección **Grupos** de Seguridad.
 * URL: `/t/:tenantSlug/seguridad/grupos` (+ `nuevo`, `editar/:id`, `detalle/:id`).
 */
export const SEGURIDAD_GRUPOS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/grupos-list/grupos-list.component').then(
        (m) => m.SeguridadGruposListComponent,
      ),
  },
  {
    path: 'nuevo',
    loadComponent: () =>
      import('./pages/grupo-form/grupo-form.component').then((m) => m.SeguridadGrupoFormComponent),
  },
  {
    path: 'editar/:id',
    loadComponent: () =>
      import('./pages/grupo-form/grupo-form.component').then((m) => m.SeguridadGrupoFormComponent),
  },
  {
    path: 'detalle/:id',
    loadComponent: () =>
      import('./pages/grupo-detail/grupo-detail.component').then(
        (m) => m.SeguridadGrupoDetailComponent,
      ),
  },
];
