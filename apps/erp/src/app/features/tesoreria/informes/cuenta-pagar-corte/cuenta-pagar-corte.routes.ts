import type { Route } from '@angular/router';

/**
 * Rutas del informe **Cuentas por pagar corte** del módulo Tesorería.
 *
 * Informe de solo lectura (una página). El componente se carga lazy para
 * mantener su bundle separado del resto del módulo. Module-agnostic: deriva el
 * módulo activo del `ActiveModuleStore` para migas y navegación, por si se
 * comparte con otros módulos más adelante.
 *
 * URL: `/t/:tenantSlug/tesoreria/informes/cuenta-pagar-corte`
 */
export const CUENTA_PAGAR_CORTE_ROUTES: Route[] = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/cuenta-pagar-corte-list/cuenta-pagar-corte-list.component').then(
        (m) => m.CuentaPagarCorteListComponent,
      ),
  },
];
