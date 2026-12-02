import { Component, inject } from '@angular/core';
import { InicioSinTarjetasComponent } from '@erp/core/components/inicio-sin-tarjetas/inicio-sin-tarjetas.component';
import { PermisosUsuarioService, TARJETA } from '@erp/core/permissions';
import { AsistenteInvitacionComponent } from '@erp/features/asistente-electronico/components/asistente-invitacion/asistente-invitacion.component';
import { ComercialResumenComponent } from '@erp/features/documentos/comercial-resumen/comercial-resumen.component';

/**
 * Inicio del módulo Venta: la invitación a facturar electrónicamente como tira
 * arriba y, debajo, la grilla del inicio con la gráfica de ventas (la misma del
 * inicio de General). Lo que se sume entra en la grilla.
 */
@Component({
  selector: 'app-venta-inicio',
  standalone: true,
  imports: [InicioSinTarjetasComponent, AsistenteInvitacionComponent, ComercialResumenComponent],
  template: `
    <!-- empty:hidden: sin invitación, la grilla no hereda el hueco del gap -->
    <app-asistente-invitacion class="empty:hidden" variante="venta" />
    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      @switch (verTarjeta()) {
        @case (true) {
          <app-comercial-resumen tipo="venta" />
        }
        @case (false) {
          <app-inicio-sin-tarjetas />
        }
      }
    </div>
  `,
  // Mismo ancho acotado que Configuración: no es una tabla, se lee mejor en una
  // columna. Las listas del ERP sí van a todo el ancho.
  host: { class: 'mx-auto flex w-full max-w-[1200px] flex-col gap-4' },
})
export class VentaInicioComponent {
  /** Sin el permiso de la tarjeta no se pide: el backend respondería 403. */
  protected readonly verTarjeta = inject(PermisosUsuarioService).puedeVerTarjeta(TARJETA.venta);
}
