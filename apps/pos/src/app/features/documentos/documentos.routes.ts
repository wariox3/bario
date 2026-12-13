import type { Route } from '@angular/router';
import { DOCUMENTOS_POS } from './documentos.config';

/**
 * Sección Documentos del POS. URL: `/t/:tenantSlug/documentos/<documento>`.
 *
 * Un listado por documento, todos con el mismo componente: el documento llega
 * por `data.documento` (input del componente, `withComponentInputBinding`).
 */
export const DOCUMENTOS_ROUTES: Route[] = [
  { path: '', pathMatch: 'full', redirectTo: DOCUMENTOS_POS[0].config.id },
  ...DOCUMENTOS_POS.map(
    (documento): Route => ({
      path: documento.config.id,
      data: { documento },
      loadComponent: () =>
        import('./pages/documentos-list/documentos-list.component').then(
          (m) => m.DocumentosListComponent,
        ),
    }),
  ),
];
