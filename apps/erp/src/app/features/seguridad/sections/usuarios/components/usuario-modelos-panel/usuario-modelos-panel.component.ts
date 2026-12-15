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
import { ACCIONES_MODELO } from '../../../grupos/grupo.model';
import { SeguridadGruposService } from '../../../grupos/grupos.service';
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
  imports: [AccionesMatrizComponent],
  template: `<app-acciones-matriz
    [fuente]="fuente()"
    [acciones]="acciones"
    [textos]="t().seguridad.usuarios.detalle.modelos"
    [soloLectura]="soloLectura()"
  />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UsuarioModelosPanelComponent {
  private readonly service = inject(UsuarioSeguridadService);
  /** Solo para el catálogo de modelos, que es el mismo para todos. */
  private readonly catalogoService = inject(SeguridadGruposService);
  private readonly i18n = inject<I18nService<AppDict>>(I18nService);

  protected readonly t = this.i18n.t;
  protected readonly acciones = ACCIONES_MODELO;

  /** Id de `SegUsuario` (el `usuario_id` de la membresía, no su `id`). */
  readonly usuarioId = input.required<number>();
  readonly soloLectura = input(false);

  /** Una fuente nueva por usuario: la matriz recarga al cambiar. */
  protected readonly fuente = computed<MatrizFuente>(() => {
    const usuarioId = this.usuarioId();
    return {
      listar: (pagina) =>
        this.service
          .modelosDelUsuario(usuarioId, pagina)
          .pipe(map((res) => mapPagina(res, filaDeModelo))),
      catalogo: (consulta) =>
        this.catalogoService
          .catalogoModelos(consulta)
          .pipe(map((res) => mapPagina(res, opcionDeModelo))),
      asignados: (items) =>
        this.service
          .modelosDelUsuario(usuarioId, 0, [{ field: 'modelo_id', operator: 'in', value: items }])
          .pipe(map((res) => res.results.map(filaDeModelo))),
      agregar: (modelo, acciones) =>
        this.service
          .agregarModelo({
            usuario_id: usuarioId,
            modelo,
            ...completarAcciones(acciones, ACCIONES_MODELO),
          })
          .pipe(map(filaDeModelo)),
      actualizar: (id, cambios) =>
        this.service.actualizarModelo(id, cambios).pipe(map(filaDeModelo)),
      quitar: (id) => this.service.quitarModelo(id),
    };
  });
}
