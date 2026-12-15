import type { Route } from '@angular/router';
import { rutaContactos, rutaCuentasBanco } from '../masters-compartidos.routes';
import { erpModuleResolver, moduleIndexRoute } from '@erp/core/erp-modules';
import { activeModuleResolver } from '@erp/core/module-config';
import { TESORERIA_MODULE } from './tesoreria.module-descriptor';
import { PROCESO, withPermisoSeguridad, INFORME } from '@erp/core/permissions';

/**
 * Rutas del módulo Tesorería.
 *
 * Encadena dos resolvers ortogonales en la ruta raíz:
 *  - `erpModuleResolver('tesoreria')`: registra el módulo activo en
 *    `ActiveModuleStore` para que el topbar y el sidebar se sincronicen.
 *  - `activeModuleResolver('tesoreria')`: carga `TESORERIA_CONFIG` desde el
 *    registry y lo deja en `ModuleNavigationStore`, para que
 *    `activeDocumentResolver(...)` resuelva sus documentos dentro de
 *    `documentos/<doc>/<doc>.routes.ts`.
 */
export const TESORERIA_ROUTES: Route[] = [
  {
    path: '',
    resolve: {
      _navModule: erpModuleResolver('tesoreria'),
      _docModule: activeModuleResolver('tesoreria'),
    },
    children: [
      moduleIndexRoute(TESORERIA_MODULE),
      {
        // Inicio del módulo: ficha de saldo de las cuentas por pagar.
        path: 'inicio',
        loadComponent: () =>
          import('./inicio/tesoreria-inicio.component').then((m) => m.TesoreriaInicioComponent),
      },
      {
        path: 'egreso',
        loadChildren: () =>
          import('./documentos/egreso/egreso.routes').then((m) => m.EGRESO_ROUTES),
      },
      {
        path: 'saldo-inicial',
        loadChildren: () =>
          import('@erp/features/documentos/saldo-inicial/saldo-inicial.routes').then(
            (m) => m.SALDO_INICIAL_ROUTES,
          ),
      },
      // Masters compartidos (ver `masters-compartidos.routes.ts`).
      ...rutaContactos(),
      ...rutaCuentasBanco(),
      ...withPermisoSeguridad(PROCESO.validarTesoreria, {
        path: 'proceso/validar-saldos',
        loadChildren: () =>
          import('@erp/features/documentos/validar-saldos/validar-saldos.routes').then((m) =>
            m.validarSaldosRoutes('pagar'),
          ),
      }),
      {
        path: 'informes/cuenta-pagar',
        loadChildren: () =>
          import('./informes/cuenta-pagar/cuenta-pagar.routes').then((m) => m.CUENTA_PAGAR_ROUTES),
      },
      ...withPermisoSeguridad(INFORME.pagarCorte, {
        path: 'informes/cuenta-pagar-corte',
        loadChildren: () =>
          import('./informes/cuenta-pagar-corte/cuenta-pagar-corte.routes').then(
            (m) => m.CUENTA_PAGAR_CORTE_ROUTES,
          ),
      }),
    ],
  },
];
