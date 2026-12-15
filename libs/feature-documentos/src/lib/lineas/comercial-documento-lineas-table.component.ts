import { Component, computed, inject, input, output } from '@angular/core';
import {
  I18nService,
  formatCop,
  type ImpuestoLinea,
  lineBruto,
  lineNeto,
  type ComercialDetalleFormRawValue,
} from '@reddoc/core';
import type { FichaDocumentoTranslationsHost } from '../i18n';
import { LotesLineaResumenComponent } from './lotes-linea-resumen.component';

/**
 * Tabla **tonta** (solo lectura) de las líneas de un documento comercial.
 *
 * Gemela read-only de `ComercialDocumentoDetallesComponent` (que es editable inline):
 * misma estructura visual, pero celdas de texto y sin acciones. La usa la ficha de
 * detalle (y cualquier documento comercial que necesite mostrar sus líneas sin
 * editar). El cálculo por línea reusa las funciones puras del mapper comercial.
 */
@Component({
  selector: 'lib-comercial-documento-lineas-table',
  standalone: true,
  imports: [LotesLineaResumenComponent],
  templateUrl: './comercial-documento-lineas-table.component.html',
  styleUrl: './comercial-documento-lineas-table.component.scss',
})
export class ComercialDocumentoLineasTableComponent {
  private readonly i18n = inject<I18nService<FichaDocumentoTranslationsHost>>(I18nService);
  protected readonly t = this.i18n.t;

  /** Líneas a renderizar (read mapeado a la forma del front). */
  readonly lines = input.required<readonly ComercialDetalleFormRawValue[]>();

  /**
   * Hace clickeables las columnas # y REF para consultar la afectación de la línea.
   * Solo el detail lo activa; en el form quedan como texto plano.
   */
  readonly linkable = input<boolean>(false);

  /**
   * Muestra la columna **Almacén** (el almacén por línea), a la derecha de ítem.
   * Default `false`: solo la declara el documento que la necesita, igual que en
   * la tabla editable — y ambas deberían coincidir para que la ficha muestre lo
   * mismo que se editó.
   */
  readonly almacenEnabled = input<boolean>(false);

  /**
   * Muestra la columna **Centro de costo** de la línea. Va encendida donde la
   * tabla editable también la enciende (los documentos de compra).
   */
  readonly centroCostoEnabled = input<boolean>(false);

  /**
   * Muestra la columna **REF** (`documento_detalle_afectado`, la línea origen de
   * la que se importó). Default `true`; la apaga el documento cuyo form no
   * importa líneas desde otro documento (p. ej. las recurrentes), donde quedaría
   * siempre vacía.
   */
  readonly refEnabled = input<boolean>(true);

  /**
   * Muestra la columna **Detalle** (la nota libre por línea). Default `true`; la
   * apaga el documento que también la apaga en su tabla editable (la remisión),
   * para que la ficha no muestre una columna que el form no deja llenar.
   */
  readonly detalleEnabled = input<boolean>(true);

  /**
   * Las líneas vienen en camino: en vez del estado vacío se ve «Cargando
   * líneas…», y con líneas ya pintadas el aviso va al final de la tabla.
   */
  readonly cargando = input<boolean>(false);

  /**
   * Id del **detalle base** a consultar en el modal de afectación: la propia línea
   * (clic en #) o su `documento_detalle_afectado` (clic en REF).
   */
  readonly verAfectacion = output<number>();

  protected readonly formatMoney = formatCop;

  /** Columnas de la tabla, para el `colspan` del estado vacío: 8 fijas más las opcionales. */
  protected readonly columnCount = computed(
    () =>
      8 +
      (this.refEnabled() ? 1 : 0) +
      (this.almacenEnabled() ? 1 : 0) +
      (this.centroCostoEnabled() ? 1 : 0) +
      (this.detalleEnabled() ? 1 : 0),
  );

  /** Subtotal bruto de una línea por índice. */
  protected subtotalOf(index: number): number {
    const line = this.lines()[index];
    return line ? lineBruto(line) : 0;
  }

  /** Neto de una línea por índice. */
  protected netoOf(index: number): number {
    const line = this.lines()[index];
    return line ? lineNeto(line) : 0;
  }

  /** Impuestos de la línea (id, nombre, monto) para los badges. */
  protected impuestosOf(index: number): readonly ImpuestoLinea[] {
    return this.lines()[index]?.impuestos_totales ?? [];
  }
}
