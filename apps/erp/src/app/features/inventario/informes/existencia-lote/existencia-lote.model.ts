/**
 * Fila del informe **Existencias por lote**
 * (`POST /inventario/informe/lista/`, `informe: 'existencia_lote'`).
 *
 * Grano **ítem × almacén × lote**, sobre `InvExistenciaLote`: el desglose de
 * `existencia_almacen` para los ítems que manejan lote (el backend fija
 * `item__maneja_lote=True`). Incluye los lotes agotados: la fila en cero se
 * conserva porque guarda las fechas del lote.
 *
 * Contrato tomado del serializer y del schema (2026-11-30), sin verificar aún
 * contra una respuesta real. Cantidades como `string` decimal (`"12.000000"`),
 * fechas como ISO `YYYY-MM-DD`.
 */
export interface ExistenciaLote {
  readonly id: number;
  readonly item_id: number;
  readonly item_codigo: string | null;
  readonly item_nombre: string | null;
  readonly item_referencia: string | null;
  readonly almacen_id: number;
  readonly almacen_nombre: string | null;
  /** Código del lote, normalizado por el backend en mayúsculas. */
  readonly lote: string;
  readonly fecha_vence: string | null;
  readonly fecha_fabricacion: string | null;
  /** Unidades del lote en ese almacén. */
  readonly existencia: string | null;
  /** Unidades del lote comprometidas en remisiones. */
  readonly remision: string | null;
  /** Existencia menos remisión. */
  readonly disponible: string | null;
}

/**
 * Body de `PATCH /inventario/existencia-lote/corregir-fechas/`.
 *
 * Corrige las fechas del lote **en todos los almacenes** donde esté. `item_id` y
 * `lote` son obligatorios aunque el schema (`Patched…`) los muestre opcionales.
 * Debe viajar al menos una fecha; solo cambia la que viaja y `null` la borra.
 */
export interface CorregirFechasLotePayload {
  readonly item_id: number;
  readonly lote: string;
  readonly fecha_vence?: string | null;
  readonly fecha_fabricacion?: string | null;
}

/** Respuesta de `corregir-fechas/`: cuántas filas (almacenes) se actualizaron. */
export interface CorregirFechasLoteResponse {
  readonly actualizados: number;
}
