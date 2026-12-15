import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { map } from 'rxjs';
import { I18nService } from '@reddoc/core';
import type { AppDict } from '@erp/i18n';
import { AccionesMatrizComponent } from '../../../../shared/acciones-matriz/acciones-matriz.component';
import {
  completarAcciones,
  filaDeModelo,
  opcionDeModelo,
} from '../../../../shared/acciones-matriz/acciones-matriz.fuentes';
import type { MatrizFuente } from '../../../../shared/acciones-matriz/acciones-matriz.types';
import { mapPagina } from '../../../../shared/pagina-remota/pagina-remota';
import { ACCIONES_MODELO } from '../../grupo.model';
import { SeguridadGruposService } from '../../grupos.service';

/**
 * Pestaña **Modelo** de la ficha del grupo (`gen_seguridad_grupo_modelo`): la
 * matriz compartida de Seguridad sobre las filas del grupo.
 */
@Component({
  selector: 'app-grupo-modelos-panel',
  standalone: true,
  imports: [AccionesMatrizComponent],
  template: `<app-acciones-matriz
    [fuente]="fuente()"
    [acciones]="acciones"
    [textos]="t().seguridad.grupos.detalle.modelos"
  />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GrupoModelosPanelComponent {
  private readonly service = inject(SeguridadGruposService);
  private readonly i18n = inject<I18nService<AppDict>>(I18nService);

  protected readonly t = this.i18n.t;
  protected readonly acciones = ACCIONES_MODELO;

  readonly grupoId = input.required<number>();

  /** Una fuente nueva por grupo: la matriz recarga al cambiar. */
  protected readonly fuente = computed<MatrizFuente>(() => {
    const grupo = this.grupoId();
    return {
      listar: (pagina) =>
        this.service
          .modelosDelGrupo(grupo, pagina)
          .pipe(map((res) => mapPagina(res, filaDeModelo))),
      catalogo: (consulta) =>
        this.service.catalogoModelos(consulta).pipe(map((res) => mapPagina(res, opcionDeModelo))),
      asignados: (items) =>
        this.service
          .modelosDelGrupo(grupo, 0, [{ field: 'modelo_id', operator: 'in', value: items }])
          .pipe(map((res) => res.results.map(filaDeModelo))),
      agregar: (modelo, acciones) =>
        this.service
          .agregarModelo({ grupo, modelo, ...completarAcciones(acciones, ACCIONES_MODELO) })
          .pipe(map(filaDeModelo)),
      actualizar: (id, cambios) =>
        this.service.actualizarModelo(id, cambios).pipe(map(filaDeModelo)),
      quitar: (id) => this.service.quitarModelo(id),
    };
  });
}
