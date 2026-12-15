import type { Route } from '@angular/router';
import { configuracionUsuarioResolver } from '@reddoc/core';
import { unsavedChangesGuard } from '@reddoc/core/formulario';
import { DOCUMENTOS_POS, type DocumentoPos } from './documentos.config';
import { documentoEditableResolver } from './documento-editable.resolver';

/**
 * Sección Documentos del POS. URL: `/t/:tenantSlug/documentos/<documento>`
 * (listado), `…/nuevo`, `…/editar/:id` y `…/detalle/:id` (ficha).
 *
 * Los cuatro documentos usan el mismo listado y la misma ficha: el documento
 * llega por `data.documento`, que los hijos heredan (input del componente,
 * `withComponentInputBinding`). El formulario es el del ERP para cada familia:
 * el de factura para las facturas y el de notas para la nota de ajuste y la
 * devolución, que además se abre desde «Devolver» con `nuevo?factura=<id>`.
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
        {
          path: 'nuevo',
          // Sede y almacén por defecto del usuario; casi siempre ya en memoria.
          resolve: { _configuracionUsuario: configuracionUsuarioResolver },
          loadComponent: formulario(documento),
        },
        {
          path: 'editar/:id',
          // Un documento aprobado no se edita: el resolver avisa y lleva a la ficha.
          resolve: { documentoEdit: documentoEditableResolver },
          canDeactivate: [unsavedChangesGuard],
          loadComponent: formulario(documento),
        },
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

/** El formulario de su familia: las notas (con `referencia`) o las facturas. */
function formulario(documento: DocumentoPos): NonNullable<Route['loadComponent']> {
  return documento.config.referencia
    ? () => import('./pages/nota-form/nota-form.component').then((m) => m.NotaFormComponent)
    : () =>
        import('./pages/factura-form/factura-form.component').then((m) => m.FacturaFormComponent);
}
