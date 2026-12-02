import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { I18nService } from '@reddoc/core';
import type { AppDict } from '@erp/i18n';

/**
 * Aviso de un inicio de módulo cuando el usuario no tiene el permiso de ninguna
 * de sus tarjetas (`PermisosUsuarioService`).
 *
 * No es la página de acceso denegado: el usuario sí entra al módulo y trabaja
 * desde el menú; solo le faltan las cifras del inicio. Por eso va dentro de la
 * grilla, en el lugar de las tarjetas, y no la tapa entera.
 *
 * Misma familia que `inicio-invitacion` (chip de ícono + título + pista, radius
 * 12px) pero sin su atmósfera: allá hay algo disponible, acá no. El borde
 * punteado marca el hueco donde irían las tarjetas, y el chip es neutro, sin
 * sky ni rojo: no hay nada roto ni nada que celebrar.
 */
@Component({
  selector: 'app-inicio-sin-tarjetas',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  // Ocupa la fila entera de la grilla de cuatro columnas de los inicios.
  host: { class: 'sm:col-span-2 lg:col-span-4' },
  template: `
    @let tx = t().inicio.sinTarjetas;
    <section
      class="animate-fade-up flex items-start gap-4 rounded-xl border border-dashed border-[rgba(20,48,73,0.18)] px-5 py-4"
    >
      <span
        class="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[rgba(19,38,60,0.05)] text-brand-muted"
      >
        <i class="pi pi-th-large text-[1rem]" aria-hidden="true"></i>
      </span>
      <div class="min-w-0">
        <h2 class="m-0 text-[0.9rem] font-bold tracking-tight text-brand-text">{{ tx.title }}</h2>
        <p class="m-0 mt-0.5 max-w-[34rem] text-[0.8rem] leading-relaxed text-brand-muted">
          {{ tx.desc }}
        </p>
      </div>
    </section>
  `,
})
export class InicioSinTarjetasComponent {
  protected readonly t = inject<I18nService<AppDict>>(I18nService).t;
}
