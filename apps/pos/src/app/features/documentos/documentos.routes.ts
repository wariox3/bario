import type { Route } from '@angular/router';
import { configuracionUsuarioResolver } from '@reddoc/core';
import { unsavedChangesGuard } from '@reddoc/core/formulario';
import { DOCUMENTOS_POS } from './documentos.config';
import { documentoEditableResolver } from './documento-editable.resolver';

/**
 * Sección Documentos del POS. URL: `/t/:tenantSlug/documentos/<documento>` (listado)
 * y `…/<documento>/detalle/:id` (ficha). Las facturas suman `…/nuevo` y
 * `…/editar/:id` con el formulario de factura (el del ERP); las notas,
 * `…/nuevo?factura=<id>` (se crean devolviendo una factura desde su ficha) y
 * `…/editar/:id`.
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
        // Facturas: alta y edición con su formulario, como en el ERP. Editar solo
        // mientras no esté aprobada (el resolver redirige a la ficha) y avisando al
        // salir sin guardar.
        ...(documento.config.referencia
          ? []
          : [
              {
                path: 'nuevo',
                // Sede y almacén por defecto del usuario; casi siempre ya en memoria.
                resolve: { _configuracionUsuario: configuracionUsuarioResolver },
                loadComponent: () =>
                  import('./pages/factura-form/factura-form.component').then(
                    (m) => m.FacturaFormComponent,
                  ),
              },
              {
                path: 'editar/:id',
                resolve: { documentoEdit: documentoEditableResolver },
                canDeactivate: [unsavedChangesGuard],
                loadComponent: () =>
                  import('./pages/factura-form/factura-form.component').then(
                    (m) => m.FacturaFormComponent,
                  ),
              },
            ]),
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
