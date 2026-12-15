import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { PopoverModule } from 'primeng/popover';
import { I18nService, formatFechaCorta, type LoteLinea } from '@reddoc/core';
import type { FichaDocumentoTranslationsHost } from '../i18n';

/** Chips que se pintan bajo el ítem antes de resumir el resto en «Ver n más». */
const LOTES_VISIBLES = 3;

/**
 * Lotes de una línea en **solo lectura**, bajo el nombre del ítem en la ficha
 * del documento: `L01 × 6 · vence 05/03/2027`. Sin lotes no pinta nada.
 *
 * Con más de {@link LOTES_VISIBLES} lotes, los demás quedan tras «Ver n más»,
 * que abre la lista completa en un `p-popover`: la celda no crece sin límite y
 * la lista se consulta sin salir de la ficha.
 */
@Component({
  selector: 'lib-lotes-linea-resumen',
  standalone: true,
  imports: [PopoverModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let r = t().fichaDocumento.lotes;
    @if (lotes().length > 0) {
      <ul class="m-0 mt-1 flex list-none flex-wrap gap-1.5 p-0">
        @for (lote of visibles(); track lote.lote) {
          <li
            class="inline-flex items-center gap-1 rounded-md bg-[rgba(20,48,73,0.05)] px-1.5 py-0.5 text-[0.72rem] font-normal text-brand-text"
          >
            <i class="pi pi-tags text-[0.64rem] text-brand-muted" aria-hidden="true"></i>
            <span class="font-medium">{{ lote.lote }}</span>
            <span class="tabular-nums">× {{ lote.cantidad }}</span>
            @if (lote.fecha_vence) {
              <span class="text-brand-muted"> · {{ r.vence }} {{ fecha(lote.fecha_vence) }} </span>
            }
          </li>
        }
        @if (ocultos() > 0) {
          <li>
            <button
              type="button"
              class="inline-flex cursor-pointer items-center gap-1 rounded-md border-0 bg-sky-50 px-1.5 py-0.5 text-[0.72rem] font-medium text-sky-700 transition-colors hover:bg-sky-100"
              aria-haspopup="dialog"
              (click)="panel.toggle($event)"
            >
              <i class="pi pi-tags text-[0.64rem]" aria-hidden="true"></i>
              {{ r.verMas.replace('{n}', '' + ocultos()) }}
            </button>
          </li>
        }
      </ul>

      <p-popover #panel>
        <div class="flex w-80 flex-col gap-2">
          <p class="m-0 text-[0.78rem] font-semibold text-brand-text">
            {{ r.titulo.replace('{n}', '' + lotes().length) }}
          </p>
          <div class="max-h-72 overflow-y-auto">
            <table class="w-full border-collapse text-[0.76rem]">
              <thead>
                <tr
                  class="sticky top-0 bg-brand-surface text-left text-[0.64rem] font-bold uppercase tracking-[0.04em] text-brand-muted shadow-[inset_0_-1px_0_rgba(20,48,73,0.08)]"
                >
                  <th class="px-1.5 py-1">{{ r.lote }}</th>
                  <th class="px-1.5 py-1 text-right">{{ r.cantidad }}</th>
                  <th class="px-1.5 py-1">{{ r.venceColumna }}</th>
                </tr>
              </thead>
              <tbody>
                @for (lote of lotes(); track lote.lote) {
                  <tr class="border-b border-[rgba(20,48,73,0.05)] last:border-b-0">
                    <td class="px-1.5 py-1 font-medium text-brand-text">{{ lote.lote }}</td>
                    <td class="px-1.5 py-1 text-right tabular-nums">{{ lote.cantidad }}</td>
                    <td class="px-1.5 py-1 tabular-nums text-brand-muted">
                      {{ fecha(lote.fecha_vence) }}
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </div>
      </p-popover>
    }
  `,
})
export class LotesLineaResumenComponent {
  private readonly i18n = inject<I18nService<FichaDocumentoTranslationsHost>>(I18nService);
  protected readonly t = this.i18n.t;

  readonly lotes = input<readonly LoteLinea[]>([]);

  protected readonly visibles = computed(() => this.lotes().slice(0, LOTES_VISIBLES));
  protected readonly ocultos = computed(() => Math.max(0, this.lotes().length - LOTES_VISIBLES));

  protected fecha(iso: string | null): string {
    return formatFechaCorta(iso, '');
  }
}
