import type { Route } from '@angular/router';
import { DOCUMENTOS_POS } from './documentos.config';

/**
 * Sección Documentos del POS. URL: `/t/:tenantSlug/documentos/<documento>` (listado)
 * y `…/<documento>/detalle/:id` (ficha).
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
