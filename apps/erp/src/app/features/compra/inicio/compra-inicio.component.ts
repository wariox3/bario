import { Component, inject } from '@angular/core';
import { InicioSinTarjetasComponent } from '@erp/core/components/inicio-sin-tarjetas/inicio-sin-tarjetas.component';
import { PermisosUsuarioService, TARJETA } from '@erp/core/permissions';
import { ComercialResumenComponent } from '@erp/features/documentos/comercial-resumen/comercial-resumen.component';

/**
 * Inicio del módulo Compra: la gráfica de compras del período. Es el landing
 * del módulo, así que puede crecer; lo que venga entra en la grilla.
 */
@Component({
  selector: 'app-compra-inicio',
  standalone: true,
  imports: [InicioSinTarjetasComponent, ComercialResumenComponent],
  // Grilla de cuatro columnas, la misma de los demás inicios: la gráfica ocupa
  // la fila entera.
  template: `
    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      @switch (verTarjeta()) {
        @case (true) {
          <app-comercial-resumen tipo="compra" />
        }
        @case (false) {
          <app-inicio-sin-tarjetas />
        }
      }
    </div>
  `,
  host: { class: 'mx-auto flex w-full max-w-[1200px] flex-col gap-4' },
})
export class CompraInicioComponent {
  /** Sin el permiso de la tarjeta no se pide: el backend respondería 403. */
  protected readonly verTarjeta = inject(PermisosUsuarioService).puedeVerTarjeta(TARJETA.compra);
}
