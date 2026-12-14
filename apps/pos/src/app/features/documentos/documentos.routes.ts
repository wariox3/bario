import type { Route } from '@angular/router';
import { DOCUMENTOS_POS } from './documentos.config';

/**
 * Sección Documentos del POS. URL: `/t/:tenantSlug/documentos/<documento>` (listado)
 * y `…/<documento>/detalle/:id` (ficha). Las notas suman `…/nuevo?factura=<id>` (se
 * crean devolviendo una factura desde su ficha) y `…/editar/:id`.
 *
 * Los cuatro documentos usan el mismo listado y la misma ficha: el documento
 * llega por `data.documento`, que los hijos heredan (input del componente,
 * `withComponentInputBinding`).
 */
export const DOCUMENTOS_ROUTES: Route[] = [
  { path: '', pathMatch: 'full', redirectTo: DOCUMENTOS_POS[0].config.id },
  ...DOCUMENTOS_POS.map(
    (documento): Route => ({
      path: documento.config.id,
      data: { documento },
      children: [
        {
          path: '',
          loadComponent: () =>
            import('./pages/documentos-list/documentos-list.component').then(
              (m) => m.DocumentosListComponent,
            ),
        },
        // Solo las notas: nacen de una factura (`nuevo?factura=<id>`) y se editan
        // mientras no estén aprobadas. Las dos rutas usan la misma pantalla.
        ...(documento.config.referencia
          ? ['nuevo', 'editar/:id'].map(
              (path): Route => ({
                path,
                loadComponent: () =>
                  import('./pages/devolucion-form/devolucion-form.component').then(
                    (m) => m.DevolucionFormComponent,
                  ),
              }),
            )
          : []),
        {
          path: 'detalle/:id',
          loadComponent: () =>
            import('./pages/documento-ficha/documento-ficha.component').then(
              (m) => m.DocumentoFichaComponent,
            ),
        },
      ],
    }),
  ),
];
