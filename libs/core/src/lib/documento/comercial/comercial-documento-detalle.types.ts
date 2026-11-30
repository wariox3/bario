import type { ImpuestoLinea, TasaImpuesto } from '../../calculo';
import type { ErpSelectOption } from '../../data';
import type { ItemOption } from '../../item/item-option';
import type { LoteLinea } from '../lote/lote.model';

/**
 * Valores crudos de una línea de detalle **comercial** (`form.getRawValue()` de
 * cada `FormGroup` del `FormArray`). Compartido por todos los documentos
 * comerciales (factura venta/compra, notas). El mapper los normaliza al payload.
 *
 * Cálculo por línea (front autoritativo, vía `@reddoc/core/calculo`):
 *   subtotal = cantidad × precio · descuento = subtotal × desc%/100
 *   base = subtotal − descuento · impuesto = base × tasas · neto = base + impuesto
 */
export interface ComercialDetalleFormRawValue {
  /** Id de la línea persistida (`null` mientras no exista en backend). */
  readonly id: number | null;
  readonly item: ItemOption | null;
  readonly cantidad: number | null;
  readonly precio: number | null;
  /** Porcentaje de descuento (0–100). */
  readonly descuento: number | null;
  readonly impuestos_ids: number[];
  /** Montos por impuesto, calculados en el front para el desglose del resumen. */
  readonly impuestos_totales: readonly ImpuestoLinea[];
  /**
   * Pool de tasas de venta del catálogo (cache interna para recalcular el monto
   * de cualquier impuesto seleccionado). El recompute lo intersecta con
   * `impuestos_ids`. No se renderiza ni viaja al backend.
   */
  readonly impuestos_disponibles: readonly TasaImpuesto[];
  /** Nota libre de la línea. */
  readonly detalle: string | null;
  /**
   * Almacén de la línea. Solo lo piden los documentos que declaran la columna
   * (`almacenEnabled`); en el resto queda en `null` y no se renderiza.
   */
  readonly almacen: ErpSelectOption | null;
  /**
   * Centro de costo de la línea (el «grupo» del ERP anterior). Lo muestran los
   * documentos de compra (`centroCostoEnabled`), que lo heredan de la cabecera:
   * la contabilización lo exige cuando la cuenta del ítem lo pide. En el resto
   * conserva el valor que trajo la línea, o `null`.
   */
  readonly centro_costo: ErpSelectOption | null;
  /**
   * Id de la línea origen que esta línea **afecta** (descuenta su pendiente),
   * cuando proviene de "importar desde documento". `null` en líneas normales.
   * No se renderiza; viaja al backend en el payload para conservar el vínculo.
   */
  readonly documento_detalle_afectado: number | null;
  /**
   * Reparto de la cantidad en lotes. Solo viaja si el documento captura lotes
   * (config `lotes`) y el ítem los maneja (`item.maneja_lote`).
   */
  readonly lotes: readonly LoteLinea[];
}
