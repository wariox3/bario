import { inject } from '@angular/core';
import { RedirectCommand, Router, type ResolveFn } from '@angular/router';
import { type Observable, catchError, map, of } from 'rxjs';
import {
  ENTITY_DATA_GATEWAY,
  I18nService,
  TenantService,
  ToastService,
  type EditableRowContext,
} from '@reddoc/core';
import type { AppDict } from '@pos/i18n';
import type { DocumentoPos } from './documentos.config';

/**
 * Puerta de `…/editar/:id`, igual que la del ERP (`editableDocumentResolver`):
 *
 *  1. **Bloqueo:** si el documento no es editable según su `canEditRow` (ya
 *     aprobado), avisa y redirige a la ficha; el formulario nunca se monta, ni
 *     entrando por la URL.
 *  2. **Pre-fetch:** si es editable, entrega la cabecera ya leída para que el
 *     formulario no la vuelva a pedir (input `documentoEdit`).
 *
 * Si la lectura falla vuelve al listado: el error ya lo avisó el interceptor y el
 * formulario tampoco podría cargar el documento.
 */
export const documentoEditableResolver: ResolveFn<unknown> = (
  route,
): Observable<unknown | RedirectCommand> => {
  const gateway = inject(ENTITY_DATA_GATEWAY);
  const router = inject(Router);
  const tenant = inject(TenantService);
  const toast = inject(ToastService);
  const i18n = inject<I18nService<AppDict>>(I18nService);

  const documento = route.data['documento'] as DocumentoPos | undefined;
  const id = route.paramMap.get('id');
  if (!documento || !id) return of(null);
  const { config } = documento;

  return gateway.getById(config, id).pipe(
    map((read) => {
      if (!config.canEditRow || config.canEditRow(read as EditableRowContext)) return read;
      const aviso = i18n.t().documentos.formulario.editBloqueado;
      toast.warn(aviso.title, aviso.desc);
      const slug = tenant.currentSlug() ?? '';
      return new RedirectCommand(
        router.createUrlTree(['/t', slug, ...config.routes.detail.split('/'), id]),
      );
    }),
    // Si no se pudo leer, el interceptor ya avisó (404, 5xx, red…): se vuelve al
    // listado en vez de abrir un formulario que tampoco podría cargarlo.
    catchError(() => {
      const slug = tenant.currentSlug() ?? '';
      return of(
        new RedirectCommand(router.createUrlTree(['/t', slug, ...config.routes.list.split('/')])),
      );
    }),
  );
};
