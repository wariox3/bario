import type { ResumenPeriodo } from '@erp/features/documentos/resumen-periodo/resumen-periodo';

/**
 * Un punto de la serie: un día (`mes`) o un mes (`anio`, con `fecha` en su
 * día 1). Montos como string decimal (`"150.000000"`).
 */
export interface ResultadoResumenPunto {
  readonly fecha: string;
  /** Subtotal neto de las ventas: los documentos de `venta/tarjeta/resumen/`. */
  readonly ingreso: string;
  /**
   * Subtotal neto de las compras (`compra/tarjeta/resumen/`) más el gasto de
   * personal: nómina, prestaciones, liquidaciones y la parte de la empresa en
   * la seguridad social.
   */
  readonly egreso: string;
}

export interface ResultadoResumenTotales {
  readonly ingreso: string;
  readonly egreso: string;
  /** `ingreso - egreso`. */
  readonly diferencia: string;
}

/**
 * Ingresos contra egresos del período en curso, **antes de impuestos** (el IVA
 * no es ingreso ni gasto): la parte de resultado de
 * `GET general/tarjeta/resumen-negocio/?periodo=` (ver `ResumenNegocio`).
 */
export interface ResultadoResumen {
  readonly periodo: ResumenPeriodo;
  readonly fecha_desde: string;
  readonly fecha_hasta: string;
  readonly serie: readonly ResultadoResumenPunto[];
  readonly totales: ResultadoResumenTotales;
}
