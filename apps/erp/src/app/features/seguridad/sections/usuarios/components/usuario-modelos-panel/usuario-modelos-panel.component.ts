import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { I18nService } from '@reddoc/core';
import type { AppDict } from '@erp/i18n';
import { ModelosMatrizComponent } from '../../../../shared/modelos-matriz/modelos-matriz.component';
import type { ModelosFuente } from '../../../../shared/modelos-matriz/modelos-fuente';
import { UsuarioSeguridadService } from '../../usuario-seguridad.service';

/**
 * Pestaña **Modelos** de la ficha del usuario (`gen_seguridad_usuario_modelo`):
 * la matriz compartida de Seguridad sobre los modelos **propios** de la
 * persona, que se suman a los de sus grupos (lo heredado no se pinta aquí).
 *
 * `soloLectura` para soporte: el backend rechaza tocar sus permisos.
 */
@Component({
  selector: 'app-usuario-modelos-panel',
  standalone: true,
  imports: [ModelosMatrizComponent],
  template: `<app-modelos-matriz
    [fuente]="fuente()"
    [textos]="t().seguridad.usuarios.detalle.modelos"
    [soloLectura]="soloLectura()"
  />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UsuarioModelosPanelComponent {
  private readonly service = inject(UsuarioSeguridadService);
  private readonly i18n = inject<I18nService<AppDict>>(I18nService);

  protected readonly t = this.i18n.t;

  /** Id de `SegUsuario` (el `usuario_id` de la membresía, no su `id`). */
  readonly usuarioId = input.required<number>();
  readonly soloLectura = input(false);

  /** Una fuente nueva por usuario: la matriz recarga al cambiar. */
  protected readonly fuente = computed<ModelosFuente>(() => {
    const usuarioId = this.usuarioId();
    return {
      listar: () => this.service.modelosDelUsuario(usuarioId),
      agregar: (modelo, acciones) =>
        this.service.agregarModelo({ usuario_id: usuarioId, modelo, ...acciones }),
      actualizar: (id, cambios) => this.service.actualizarModelo(id, cambios),
      quitar: (id) => this.service.quitarModelo(id),
    };
  });
}
