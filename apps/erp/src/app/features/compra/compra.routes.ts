import type { Route } from '@angular/router';
import {
  rutaAlmacenes,
  rutaContactos,
  rutaFormasPago,
  rutaItems,
  rutaResoluciones,
} from '../masters-compartidos.routes';
import { erpModuleResolver, moduleIndexRoute } from '@erp/core/erp-modules';
import { activeModuleResolver } from '@erp/core/module-config';
import { PROCESO, withPermisoSeguridad } from '@erp/core/permissions';
import { COMPRA_MODULE } from './compra.module-descriptor';

/**
 * Rutas del módulo Compra.
 *
 * Encadena dos resolvers ortogonales en la ruta raíz:
 *  - `erpModuleResolver('compra')`: registra el módulo activo en
 *    `ActiveModuleStore` para sincronizar topbar y sidebar.
 *  - `activeModuleResolver('compra')`: carga `COMPRA_CONFIG` desde el registry
 *    y lo deja en `ModuleNavigationStore`, para que `activeDocumentResolver(...)`
 *    resuelva los documentos dentro de `documentos/<doc>/<doc>.routes.ts`.
 *
 * Expone masters compartidos de general (item, contacto, resolución) reusados
 * vía `loadChildren`: son module-agnostic (derivan el módulo activo del
 * `ActiveModuleStore`), así que su navegación se queda en Compra. La resolución
 * además fija el flag con `data: { tipo: 'compra' }`. `formas-pago` también es
 * un master module-agnostic de general reusado aquí.
 */
export const COMPRA_ROUTES: Route[] = [
  {
    path: '',
    resolve: {
      _navModule: erpModuleResolver('compra'),
      _docModule: activeModuleResolver('compra'),
    },
    children: [
      moduleIndexRoute(COMPRA_MODULE),
      {
        // Inicio del módulo: la gráfica de compras del período.
        path: 'inicio',
        loadComponent: () =>
          import('./inicio/compra-inicio.component').then((m) => m.CompraInicioComponent),
      },
      {
        path: 'factura-compra',
        loadChildren: () =>
          import('./documentos/factura-compra/factura-compra.routes').then(
            (m) => m.FACTURA_COMPRA_ROUTES,
          ),
      },
      {
        path: 'documento-soporte',
        loadChildren: () =>
          import('./documentos/documento-soporte/documento-soporte.routes').then(
            (m) => m.DOCUMENTO_SOPORTE_ROUTES,
          ),
      },
      {
        path: 'nota-credito-compra',
        loadChildren: () =>
          import('./documentos/nota-credito-compra/nota-credito-compra.routes').then(
            (m) => m.NOTA_CREDITO_COMPRA_ROUTES,
          ),
      },
      {
        path: 'nota-debito-compra',
        loadChildren: () =>
          import('./documentos/nota-debito-compra/nota-debito-compra.routes').then(
            (m) => m.NOTA_DEBITO_COMPRA_ROUTES,
          ),
      },
      {
        path: 'factura-compra-recurrente',
        loadChildren: () =>
          import('./documentos/factura-compra-recurrente/factura-compra-recurrente.routes').then(
            (m) => m.FACTURA_COMPRA_RECURRENTE_ROUTES,
          ),
      },
      {
        path: 'nota-ajuste',
        loadChildren: () =>
          import('./documentos/nota-ajuste/nota-ajuste.routes').then((m) => m.NOTA_AJUSTE_ROUTES),
      },
      {
        path: 'utilidades/recepcion',
        loadChildren: () =>
          import('./utilidades/recepcion/recepcion.routes').then((m) => m.RECEPCION_ROUTES),
      },
      // Recepción vivía en `recepcion/documentos` y `recepcion/correos`: los enlaces
      // guardados (también los de una ficha) siguen llegando. Lo que sigue a
      // `recepcion` y los query params se conservan al redirigir.
      { path: 'recepcion', redirectTo: 'utilidades/recepcion' },
      ...withPermisoSeguridad(PROCESO.regenerarAfectadoCompra, {
        path: 'proceso/regenerar-afectado',
        loadChildren: () =>
          import('@erp/features/documentos/regenerar-afectado/regenerar-afectado.routes').then(
            (m) => m.regenerarAfectadoRoutes('compra'),
          ),
      }),
      {
        path: 'utilidades/documento-electronico',
        loadChildren: () =>
          import('./utilidades/documento-electronico/documento-electronico.routes').then(
            (m) => m.DOCUMENTO_ELECTRONICO_ROUTES,
          ),
      },
      {
        // Informe compartido: el código vive en tesoreria/informes/cuenta-pagar,
        // pero es module-agnostic (deriva el módulo activo del `ActiveModuleStore`,
        // fijado por el `erpModuleResolver('compra')` de la ruta raíz), así que su
        // navegación se queda dentro de Compra. Reusado igual en tesoreria y general.
        path: 'informes/cuenta-pagar',
        loadChildren: () =>
          import('../tesoreria/informes/cuenta-pagar/cuenta-pagar.routes').then(
            (m) => m.CUENTA_PAGAR_ROUTES,
          ),
      },
      // Masters compartidos (ver `masters-compartidos.routes.ts`).
      ...rutaItems(),
      ...rutaContactos(),
      ...rutaResoluciones({ tipo: 'compra' }),
      ...rutaFormasPago(),
      ...rutaAlmacenes(),
    ],
  },
];
