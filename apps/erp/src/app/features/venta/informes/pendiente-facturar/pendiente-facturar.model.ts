/**
 * Fila del informe **Pendiente por facturar**
 * (`POST /venta/informe/pendiente-facturar/`).
 *
 * Es una línea de un pedido de cliente o de una remisión (`documento-detalle`) aplanada con datos
 * del documento padre y del ítem. Se declaran solo los campos que usa la pantalla;
 * el backend manda también los comunes a los informes de línea (puesto, horas…).
 * Convención del backend: los ids viajan como `number`; las cantidades y los
 * montos como `string` con cola de decimales (`"17114747.958000"`).
 */
export interface PendienteFacturar {
  readonly id: number;
  /** FK e identificación visible del documento padre. */
  readonly documento_id: number;
  readonly documento_numero: number | null;
  /** Fecha del documento (`yyyy-MM-dd`). */
  readonly documento_fecha: string | null;
  readonly documento_tipo_id: number | null;
  readonly documento_tipo_nombre: string | null;
  readonly contacto_id: number | null;
  readonly contacto_numero_identificacion: string | null;
  readonly contacto_nombre_corto: string | null;
  readonly item_id: number | null;
  readonly item_nombre: string | null;
  /** Unidades de la línea. */
  readonly cantidad: string | null;
  /** Unidades que ya tomó otro documento aprobado (factura o remisión). */
  readonly cantidad_afectada: string | null;
  /** Unidades que faltan (`cantidad - cantidad_afectada`); siempre mayor que cero. */
  readonly cantidad_pendiente: string | null;
  /** Precio unitario. */
  readonly precio: string | null;
  /** Total de la línea (con impuestos). */
  readonly total: string | null;
}
