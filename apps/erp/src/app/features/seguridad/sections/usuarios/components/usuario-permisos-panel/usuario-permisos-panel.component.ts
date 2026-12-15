import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { map } from 'rxjs';
import { I18nService } from '@reddoc/core';
import type { AppDict } from '@erp/i18n';
import { PermisosListaComponent } from '../../../../shared/permisos-lista/permisos-lista.component';
import type { PermisosFuente } from '../../../../shared/permisos-lista/permisos-fuente';
import { UsuarioSeguridadService } from '../../usuario-seguridad.service';

/**
 * Pestaña **Permisos** de la ficha del usuario (`gen_seguridad_usuario_permiso`):
 * la lista compartida de Seguridad sobre los permisos **propios** de la persona,
 * que se suman a los de sus grupos (lo heredado no se pinta aquí).
 *
 * `soloLectura` para soporte: el backend rechaza tocar sus permisos.
 */
@Component({
  selector: 'app-usuario-permisos-panel',
  standalone: true,
  imports: [PermisosListaComponent],
  template: `<app-permisos-lista
    [fuente]="fuente()"
    [textos]="t().seguridad.usuarios.detalle.permisos"
    [soloLectura]="soloLectura()"
  />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UsuarioPermisosPanelComponent {
  private readonly service = inject(UsuarioSeguridadService);
  private readonly i18n = inject<I18nService<AppDict>>(I18nService);

  protected readonly t = this.i18n.t;

  /** Id de `SegUsuario` (el `usuario_id` de la membresía, no su `id`). */
  readonly usuarioId = input.required<number>();
  readonly soloLectura = input(false);

  /** Una fuente nueva por usuario: la lista recarga al cambiar. */
  protected readonly fuente = computed<PermisosFuente>(() => {
    const usuarioId = this.usuarioId();
    return {
      listar: (pagina) =>
        this.service.permisosDelUsuario(usuarioId, pagina, [
          { field: 'permitir', operator: 'eq', value: true },
        ]),
      asignadas: (permisos) =>
        this.service
          .permisosDelUsuario(usuarioId, 0, [
            { field: 'permiso_id', operator: 'in', value: permisos },
          ])
          .pipe(map((res) => res.results)),
      dar: (permiso) => this.service.darPermiso({ usuario_id: usuarioId, permiso, permitir: true }),
      actualizar: (id, permitir) => this.service.actualizarPermiso(id, permitir),
      quitar: (id) => this.service.quitarPermiso(id),
    };
  });
}
