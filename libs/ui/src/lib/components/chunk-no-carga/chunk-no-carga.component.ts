import { ChangeDetectionStrategy, Component } from '@angular/core';
import { recargarPorBloqueDiferido } from '@reddoc/core';

/**
 * Va en el `@error` de un `@defer` que abre algo a pedido de la persona (un
 * diálogo): si su chunk no cargó —hubo deploy y la pestaña seguía con la
 * versión vieja— recarga la página una vez, igual que en una navegación.
 *
 * ```html
 * @defer (when visible()) { <app-dialogo /> } @error { <lib-chunk-no-carga /> }
 * ```
 */
@Component({
  selector: 'lib-chunk-no-carga',
  standalone: true,
  template: '',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChunkNoCargaComponent {
  constructor() {
    recargarPorBloqueDiferido();
  }
}
