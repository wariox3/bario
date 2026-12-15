import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { map } from 'rxjs';
import { I18nService } from '@reddoc/core';
import type { AppDict } from '@erp/i18n';
import { AccionesMatrizComponent } from '../../../../shared/acciones-matriz/acciones-matriz.component';
import {
  completarAcciones,
  filaDeDocumento,
  opcionDeDocumentoTipo,
} from '../../../../shared/acciones-matriz/acciones-matriz.fuentes';
import type { MatrizFuente } from '../../../../shared/acciones-matriz/acciones-matriz.types';
import { mapPagina } from '../../../../shared/pagina-remota/pagina-remota';
import { ACCIONES_DOCUMENTO } from '../../../grupos/grupo.model';
import { SeguridadGruposService } from '../../../grupos/grupos.service';
import { UsuarioSeguridadService } from '../../usuario-seguridad.service';

/**
 * Pestaña **Documentos** de la ficha del usuario
 * (`gen_seguridad_usuario_documento`): la matriz compartida de Seguridad con las
 * 6 acciones sobre los tipos de documento **propios** de la persona, que se
 * suman a los de sus grupos (lo heredado no se pinta aquí).
 *
 * `soloLectura` para soporte: el backend rechaza tocar sus permisos.
 */
@Component({
  selector: 'app-usuario-documentos-panel',
  standalone: true,
  imports: [AccionesMatrizComponent],
  template: `<app-acciones-matriz
    [fuente]="fuente()"
    [acciones]="acciones"
    [textos]="t().seguridad.usuarios.detalle.documentos"
    [soloLectura]="soloLectura()"
    icono="pi pi-file"
  />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UsuarioDocumentosPanelComponent {
  private readonly service = inject(UsuarioSeguridadService);
  /** Solo para el catálogo de tipos de documento, que es el mismo para todos. */
  private readonly catalogoService = inject(SeguridadGruposService);
  private readonly i18n = inject<I18nService<AppDict>>(I18nService);

  protected readonly t = this.i18n.t;
  protected readonly acciones = ACCIONES_DOCUMENTO;

  /** Id de `SegUsuario` (el `usuario_id` de la membresía, no su `id`). */
  readonly usuarioId = input.required<number>();
  readonly soloLectura = input(false);

  /** Una fuente nueva por usuario: la matriz recarga al cambiar. */
  protected readonly fuente = computed<MatrizFuente>(() => {
    const usuarioId = this.usuarioId();
    return {
      listar: (pagina) =>
        this.service
          .documentosDelUsuario(usuarioId, pagina)
          .pipe(map((res) => mapPagina(res, filaDeDocumento))),
      catalogo: (consulta) =>
        this.catalogoService
          .catalogoDocumentoTipos(consulta)
          .pipe(map((res) => mapPagina(res, opcionDeDocumentoTipo))),
      asignados: (items) =>
        this.service
          .documentosDelUsuario(usuarioId, 0, [
            { field: 'documento_tipo_id', operator: 'in', value: items },
          ])
          .pipe(map((res) => res.results.map(filaDeDocumento))),
      agregar: (documentoTipo, acciones) =>
        this.service
          .agregarDocumento({
            usuario_id: usuarioId,
            documento_tipo: documentoTipo,
            ...completarAcciones(acciones, ACCIONES_DOCUMENTO),
          })
          .pipe(map(filaDeDocumento)),
      actualizar: (id, cambios) =>
        this.service.actualizarDocumento(id, cambios).pipe(map(filaDeDocumento)),
      quitar: (id) => this.service.quitarDocumento(id),
    };
  });
}
