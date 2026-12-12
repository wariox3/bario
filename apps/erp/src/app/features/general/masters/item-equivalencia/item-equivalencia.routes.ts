import type { Route } from '@angular/router';

export const ITEM_EQUIVALENCIA_ROUTES: Route[] = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/item-equivalencias-list/item-equivalencias-list.component').then(
        (m) => m.ItemEquivalenciasListComponent,
      ),
  },
  {
    path: 'nuevo',
    loadComponent: () =>
      import('./pages/item-equivalencia-form/item-equivalencia-form.component').then(
        (m) => m.ItemEquivalenciaFormComponent,
      ),
  },
  {
    path: 'editar/:id',
    loadComponent: () =>
      import('./pages/item-equivalencia-form/item-equivalencia-form.component').then(
        (m) => m.ItemEquivalenciaFormComponent,
      ),
  },
  {
    path: 'detalle/:id',
    loadComponent: () =>
      import('./pages/item-equivalencia-detail/item-equivalencia-detail.component').then(
        (m) => m.ItemEquivalenciaDetailComponent,
      ),
  },
];
