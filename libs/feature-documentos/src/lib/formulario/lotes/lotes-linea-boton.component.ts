import { Component, computed, inject, input, output } from '@angular/core';
import { TooltipModule } from 'primeng/tooltip';
import { I18nService, estadoLotes, type LoteLinea } from '@reddoc/core';
import type { FormularioDocumentoTranslationsHost } from '../../i18n';

/**
 * Botón de la fila que dice **cómo están los lotes** de la línea y abre su
 * diálogo. Solo se pinta para ítems que manejan lote (`no-aplica` ⇒ nada).
 *
 * El color dice si la línea aprobaría: ámbar si faltan lotes, rojo si no
 * cuadran con la cantidad y neutro si están completos. Así la persona ve antes
 * de aprobar qué líneas le va a rechazar el backend.
 */
@Component({
  selector: 'lib-lotes-linea-boton',
  standalone: true,
  imports: [TooltipModule],
  template: `
    @if (estado() !== 'no-aplica') {
      <button
        type="button"
        class="inline-flex max-w-full cursor-pointer items-center gap-1 rounded-md border px-2 py-0.5 text-[0.72rem] font-medium whitespace-nowrap transition-colors"
        [class]="clases()"
        [pTooltip]="t().formularioDocumento.lotesLinea.boton.tooltip"
        [attr.aria-label]="t().formularioDocumento.lotesLinea.boton.tooltip + ': ' + etiqueta()"
        (click)="abrir.emit()"
      >
        <i class="pi pi-tags text-[0.68rem]"></i>
        <span class="truncate">{{ etiqueta() }}</span>
      </button>
    }
  `,
})
export class LotesLineaBotonComponent {
  private readonly i18n = inject<I18nService<FormularioDocumentoTranslationsHost>>(I18nService);
  protected readonly t = this.i18n.t;

  readonly manejaLote = input(false);
  readonly cantidad = input<number | null>(null);
  readonly lotes = input<readonly LoteLinea[]>([]);

  readonly abrir = output<void>();

  protected readonly estado = computed(() =>
    estadoLotes(this.manejaLote(), this.cantidad(), this.lotes()),
  );

  protected readonly etiqueta = computed(() => {
    const labels = this.t().formularioDocumento.lotesLinea.boton;
    const lotes = this.lotes();
    switch (this.estado()) {
      case 'faltan':
        return labels.faltan;
      case 'no-cuadra':
        return labels.noCuadra;
      default:
        return lotes.length === 1
          ? lotes[0].lote
          : labels.varios.replace('{n}', String(lotes.length));
    }
  });

  protected readonly clases = computed(() => {
    switch (this.estado()) {
      case 'faltan':
        return 'border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100';
      case 'no-cuadra':
        return 'border-red-300 bg-red-50 text-red-700 hover:bg-red-100';
      default:
        return 'border-[rgba(20,48,73,0.15)] bg-white text-brand-text hover:bg-[rgba(20,48,73,0.04)]';
    }
  });
}
