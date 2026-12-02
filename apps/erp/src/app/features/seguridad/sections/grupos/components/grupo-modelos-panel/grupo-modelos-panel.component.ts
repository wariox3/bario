import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { I18nService } from '@reddoc/core';
import type { AppDict } from '@erp/i18n';
import { ModelosMatrizComponent } from '../../../../shared/modelos-matriz/modelos-matriz.component';
import type { ModelosFuente } from '../../../../shared/modelos-matriz/modelos-fuente';
import { SeguridadGruposService } from '../../grupos.service';

/**
 * Pestaña **Modelo** de la ficha del grupo (`gen_seguridad_grupo_modelo`): la
 * matriz compartida de Seguridad sobre las filas del grupo.
 */
@Component({
  selector: 'app-grupo-modelos-panel',
  standalone: true,
  imports: [ModelosMatrizComponent],
  template: `<app-modelos-matriz
    [fuente]="fuente()"
    [textos]="t().seguridad.grupos.detalle.modelos"
  />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GrupoModelosPanelComponent {
  private readonly service = inject(SeguridadGruposService);
  private readonly i18n = inject<I18nService<AppDict>>(I18nService);

  protected readonly t = this.i18n.t;

  readonly grupoId = input.required<number>();

  /** Una fuente nueva por grupo: la matriz recarga al cambiar. */
  protected readonly fuente = computed<ModelosFuente>(() => {
    const grupo = this.grupoId();
    return {
      listar: () => this.service.modelosDelGrupo(grupo),
      agregar: (modelo, acciones) => this.service.agregarModelo({ grupo, modelo, ...acciones }),
      actualizar: (id, cambios) => this.service.actualizarModelo(id, cambios),
      quitar: (id) => this.service.quitarModelo(id),
    };
  });
}
