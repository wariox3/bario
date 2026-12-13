import type { Route } from '@angular/router';
import { RECEPCION_TAB } from './recepcion.constants';

/**
 * Rutas de **Recepción** (Compra › Utilidad): lo que los proveedores mandan al
 * buzón del emisor en RedEDoc, en dos pestañas.
 *
 * - `/t/:tenantSlug/compra/utilidades/recepcion/documentos` (por defecto)
 * - `/t/:tenantSlug/compra/utilidades/recepcion/correos`
 * - `/t/:tenantSlug/compra/utilidades/recepcion/documentos/detalle/:id`: la ficha,
 *   página aparte, fuera de las pestañas.
 */
export const RECEPCION_ROUTES: Route[] = [
  {
    path: `${RECEPCION_TAB.documentos}/detalle/:id`,
    loadComponent: () =>
      import('./documento-recibido/pages/documento-recibido-detail/documento-recibido-detail.component').then(
        (m) => m.DocumentoRecibidoDetailComponent,
      ),
  },
  {
    path: '',
    loadComponent: () =>
      import('./pages/recepcion/recepcion.component').then((m) => m.RecepcionComponent),
    children: [
      { path: '', pathMatch: 'full', redirectTo: RECEPCION_TAB.documentos },
      {
        path: RECEPCION_TAB.documentos,
        loadComponent: () =>
          import('./documento-recibido/pages/documentos-recibidos-tab/documentos-recibidos-tab.component').then(
            (m) => m.DocumentosRecibidosTabComponent,
          ),
      },
      {
        path: RECEPCION_TAB.correos,
        loadComponent: () =>
          import('./correo-recibido/pages/correos-recibidos-tab/correos-recibidos-tab.component').then(
            (m) => m.CorreosRecibidosTabComponent,
          ),
      },
    ],
  },
];
