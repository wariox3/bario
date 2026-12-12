import type { Route } from '@angular/router';
import type { RegenerarAfectadoModulo } from './regenerar-afectado.model';

/**
 * Rutas del proceso **Regenerar afectado**, montado por cada módulo con
 * documentos que se cruzan: Venta y Compra. El `modulo` viaja en la `data` de la
 * ruta y llega al componente como input (`withComponentInputBinding`).
 *
 * El componente se carga lazy para mantener su bundle separado del módulo.
 *
 * URL: `/t/:tenantSlug/<venta|compra>/proceso/regenerar-afectado`
 */
export function regenerarAfectadoRoutes(modulo: RegenerarAfectadoModulo): Route[] {
  return [
    {
      path: '',
      data: { modulo },
      loadComponent: () =>
        import('./pages/regenerar-afectado/regenerar-afectado.component').then(
          (m) => m.RegenerarAfectadoComponent,
        ),
    },
  ];
}
