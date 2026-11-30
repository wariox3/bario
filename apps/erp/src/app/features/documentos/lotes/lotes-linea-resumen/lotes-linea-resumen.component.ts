import { Component, inject, input } from '@angular/core';
import { I18nService, formatFechaCorta, type LoteLinea } from '@reddoc/core';
import type { AppDict } from '@erp/i18n';

/**
 * Lotes de una línea en **solo lectura**, bajo el nombre del ítem en la ficha
 * del documento: `L01 × 6 · vence 05/03/2027`. Sin lotes no pinta nada.
 */
@Component({
  selector: 'app-lotes-linea-resumen',
  standalone: true,
  template: `
    @if (lotes().length > 0) {
      <ul class="m-0 mt-1 flex list-none flex-wrap gap-1.5 p-0">
        @for (lote of lotes(); track lote.lote) {
          <li
            class="inline-flex items-center gap-1 rounded-md bg-[rgba(20,48,73,0.05)] px-1.5 py-0.5 text-[0.72rem] font-normal text-brand-text"
          >
            <i class="pi pi-tags text-[0.64rem] text-brand-muted"></i>
            <span class="font-medium">{{ lote.lote }}</span>
            <span class="tabular-nums">× {{ lote.cantidad }}</span>
            @if (lote.fecha_vence) {
              <span class="text-brand-muted">
                · {{ t().entities.lotesLinea.resumen.vence }}
                {{ fecha(lote.fecha_vence) }}
              </span>
            }
          </li>
        }
      </ul>
    }
  `,
})
export class LotesLineaResumenComponent {
  private readonly i18n = inject<I18nService<AppDict>>(I18nService);
  protected readonly t = this.i18n.t;

  readonly lotes = input<readonly LoteLinea[]>([]);

  protected fecha(iso: string): string {
    return formatFechaCorta(iso, '');
  }
}
