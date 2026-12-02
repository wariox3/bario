import { Component, inject } from '@angular/core';
import { InicioSinTarjetasComponent } from '@erp/core/components/inicio-sin-tarjetas/inicio-sin-tarjetas.component';
import { PermisosUsuarioService, TARJETA } from '@erp/core/permissions';
import { CarteraResumenComponent } from '@erp/features/documentos/cartera-resumen/cartera-resumen.component';

/**
 * Inicio del módulo Tesorería: la ficha de saldo de las cuentas por pagar. Es el
 * landing del módulo, así que puede crecer; lo que venga se apila en la grilla.
 */
@Component({
  selector: 'app-tesoreria-inicio',
  standalone: true,
  imports: [InicioSinTarjetasComponent, CarteraResumenComponent],
  // Grilla de cuatro columnas: la ficha ocupa una y deja lugar a lo que se sume.
  template: `
    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      @switch (verTarjeta()) {
        @case (true) {
          <app-cartera-resumen tipo="pagar" />
        }
        @case (false) {
          <app-inicio-sin-tarjetas />
        }
      }
    </div>
  `,
  // Mismo ancho acotado que los demás inicios: no es una tabla, se lee en columna.
  host: { class: 'mx-auto flex w-full max-w-[1200px] flex-col' },
})
export class TesoreriaInicioComponent {
  /** Sin el permiso de la tarjeta no se pide: el backend respondería 403. */
  protected readonly verTarjeta = inject(PermisosUsuarioService).puedeVerTarjeta(TARJETA.tesoreria);
}
