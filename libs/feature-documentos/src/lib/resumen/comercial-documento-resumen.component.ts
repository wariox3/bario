import { Component, computed, inject, input } from '@angular/core';
import {
  I18nService,
  formatCantidad,
  formatCop,
  type ResumenDocumento,
  type ResumenPagos,
} from '@reddoc/core';
import type { FichaDocumentoTranslationsHost } from '../i18n';

/** Débitos y créditos de las cuentas contables que acompañan a los ítems. */
export interface ResumenCuentasDocumento {
  readonly debitos: number;
  readonly creditos: number;
}

/**
 * Aside de **resumen** de un documento comercial: pie de conteo (líneas · unidades, si se declaran),
 * subtotal, descuento (si aplica), desglose por impuesto, total de impuestos y
 * total. Con `cuentas` suma los débitos y créditos de las líneas contables (el
 * `total` que llega ya los incluye). Con `pagos` suma lo recibido y el saldo
 * pendiente. Componente tonto compartido por los formularios y las fichas de
 * detalle, para que el bloque viva en un solo lugar.
 */
@Component({
  selector: 'lib-comercial-documento-resumen',
  standalone: true,
  templateUrl: './comercial-documento-resumen.component.html',
})
export class ComercialDocumentoResumenComponent {
  private readonly i18n = inject<I18nService<FichaDocumentoTranslationsHost>>(I18nService);
  protected readonly t = this.i18n.t;

  readonly resumen = input.required<ResumenDocumento>();

  /**
   * Número de líneas del documento. Va con las unidades en el pie de conteo, arriba de la
   * caja y fuera de la cuenta de plata: son datos de las líneas, no montos. `null` lo omite.
   */
  readonly lineas = input<number | null>(null);

  /** Unidades del documento (suma de cantidades de los ítems). `null` (default) las omite. */
  readonly cantidad = input<number | null>(null);

  protected readonly mostrarLineas = computed(() => (this.lineas() ?? 0) > 0);
  protected readonly mostrarCantidad = computed(() => (this.cantidad() ?? 0) > 0);

  /**
   * Débitos y créditos de las cuentas contables del documento. `null` (default)
   * oculta las filas; cada una se pinta solo si tiene valor, como el legacy.
   */
  readonly cuentas = input<ResumenCuentasDocumento | null>(null);

  /**
   * El subtotal se pinta siempre, salvo en un documento con cuentas sin ítems:
   * ahí sería un «$0» que no dice nada (el legacy lo ocultaba en cero).
   */
  protected readonly mostrarSubtotal = computed(
    () => this.cuentas() === null || this.resumen().subtotal !== 0,
  );

  /** Recibido y saldo del documento. `null` (default) oculta el bloque de pagos. */
  readonly pagos = input<ResumenPagos | null>(null);

  /** Suma de los impuestos (con signo: las retenciones restan). */
  protected readonly totalImpuestos = computed(() =>
    this.resumen().impuestos.reduce((acc, imp) => acc + imp.total, 0),
  );

  protected readonly formatMoney = formatCop;
  protected readonly formatCantidad = formatCantidad;
}
