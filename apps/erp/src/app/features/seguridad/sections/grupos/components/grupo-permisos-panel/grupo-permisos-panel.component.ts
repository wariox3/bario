import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { I18nService } from '@reddoc/core';
import type { AppDict } from '@erp/i18n';
import { PermisosListaComponent } from '../../../../shared/permisos-lista/permisos-lista.component';
import type { PermisosFuente } from '../../../../shared/permisos-lista/permisos-fuente';
import { SeguridadGruposService } from '../../grupos.service';

/**
 * Pestaña **Permiso** de la ficha del grupo (`gen_seguridad_grupo_permiso`): la
 * lista compartida de Seguridad sobre las filas del grupo.
 */
@Component({
  selector: 'app-grupo-permisos-panel',
  standalone: true,
  imports: [PermisosListaComponent],
  template: `<app-permisos-lista
    [fuente]="fuente()"
    [textos]="t().seguridad.grupos.detalle.permisos"
  />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GrupoPermisosPanelComponent {
  private readonly service = inject(SeguridadGruposService);
  private readonly i18n = inject<I18nService<AppDict>>(I18nService);

  protected readonly t = this.i18n.t;

  readonly grupoId = input.required<number>();

  /** Una fuente nueva por grupo: la lista recarga al cambiar. */
  protected readonly fuente = computed<PermisosFuente>(() => {
    const grupo = this.grupoId();
    return {
      listar: () => this.service.permisosDelGrupo(grupo),
      dar: (permiso) => this.service.darPermiso({ grupo, permiso, permitir: true }),
      actualizar: (id, permitir) => this.service.actualizarPermiso(id, permitir),
      quitar: (id) => this.service.quitarPermiso(id),
    };
  });
}
