import type { Route } from '@angular/router';

/**
 * Rutas del proceso **Actualizar salario mínimo** de Humano.
 *
 * URL: `/t/:tenantSlug/humano/proceso/actualizar-salario-minimo`
 */
export const ACTUALIZAR_SALARIO_MINIMO_ROUTES: Route[] = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/actualizar-salario-minimo/actualizar-salario-minimo.component').then(
        (m) => m.ActualizarSalarioMinimoComponent,
      ),
  },
];
