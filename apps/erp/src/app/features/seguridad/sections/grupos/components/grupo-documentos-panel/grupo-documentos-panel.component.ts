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
import { ACCIONES_DOCUMENTO } from '../../grupo.model';
import { SeguridadGruposService } from '../../grupos.service';

/**
 * Pestaña **Documento** de la ficha del grupo (`gen_seguridad_grupo_documento`):
 * la matriz compartida de Seguridad con las 6 acciones sobre cada tipo de
 * documento que el grupo permite.
 */
@Component({
  selector: 'app-grupo-documentos-panel',
  standalone: true,
  imports: [AccionesMatrizComponent],
  template: `<app-acciones-matriz
    [fuente]="fuente()"
    [acciones]="acciones"
    [textos]="t().seguridad.grupos.detalle.documentos"
    icono="pi pi-file"
  />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GrupoDocumentosPanelComponent {
  private readonly service = inject(SeguridadGruposService);
  private readonly i18n = inject<I18nService<AppDict>>(I18nService);

  protected readonly t = this.i18n.t;
  protected readonly acciones = ACCIONES_DOCUMENTO;

  readonly grupoId = input.required<number>();

  /** Una fuente nueva por grupo: la matriz recarga al cambiar. */
  protected readonly fuente = computed<MatrizFuente>(() => {
    const grupo = this.grupoId();
    return {
      listar: (pagina) =>
        this.service
          .documentosDelGrupo(grupo, pagina)
          .pipe(map((res) => mapPagina(res, filaDeDocumento))),
      catalogo: (consulta) =>
        this.service
          .catalogoDocumentoTipos(consulta)
          .pipe(map((res) => mapPagina(res, opcionDeDocumentoTipo))),
      asignados: (items) =>
        this.service
          .documentosDelGrupo(grupo, 0, [
            { field: 'documento_tipo_id', operator: 'in', value: items },
          ])
          .pipe(map((res) => res.results.map(filaDeDocumento))),
      agregar: (documentoTipo, acciones) =>
        this.service
          .agregarDocumento({
            grupo,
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
