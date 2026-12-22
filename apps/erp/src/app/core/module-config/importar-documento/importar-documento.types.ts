/**
 * Tipos de la feature **importar desde documento** (camino A — ERP).
 *
 * Permite traer líneas pendientes de otros documentos hacia el `FormArray` de
 * detalles del documento actual. Ver `docs/architecture/importar-desde-documento.md`.
 */

/**
 * Impuesto de una línea pendiente. Mismo shape que `ItemImpuesto`: porcentajes
 * como string (`"19.00"`), sin monto precalculado (el front lo calcula con el
 * kernel `@reddoc/core/calculo`).
 */
export interface LineaPendienteImpuesto {
  /** Id del impuesto (FK). */
  readonly impuesto: number;
  /** Nombre corto (`"IVA"`). Para mostrar se prefiere `impuesto_nombre_extendido`. */
  readonly impuesto_nombre?: string | null;
  /** Nombre para mostrar (`"IVA 19% ventas"`), si el serializador lo manda. */
  readonly impuesto_nombre_extendido?: string | null;
  /** Porcentaje del impuesto, e.g. `"19.00"`. */
  readonly impuesto_porcentaje?: string | null;
  /** Porcentaje de la base sobre la que aplica, e.g. `"100.00"`. */
  readonly impuesto_porcentaje_base?: string | null;
  /**
   * Operación sobre el total: `1` suma, `-1` resta (retención). El serializador
   * de `pendiente/` la manda (verificado contra la respuesta real el
   * 2026-09-10; el OpenAPI documenta ahí otro serializer y no sirve para esto).
   * Opcional por prudencia: sin ella el mapper asume `1` y una retención
   * importada no restaría.
   */
  readonly impuesto_operacion?: number | null;
}

/**
 * De dónde salen las líneas pendientes del modal:
 *
 * - `'pendiente'`: `/general/documento-detalle/pendiente/`, líneas de cualquier
 *   documento con saldo en **valor**, sin mirar si está aprobado.
 * - `'pendiente-facturar'`: `/venta/informe/pendiente-facturar/`, el informe
 *   «Pendiente por facturar»: pedidos de cliente y remisiones aprobados con
 *   **unidades** por facturar. Exige el permiso de ese informe.
 */
export type ImportarDocumentoOrigen = 'pendiente' | 'pendiente-facturar';

/**
 * Línea pendiente, igual para los dos orígenes (el servicio adapta los nombres de
 * campo del informe a los de `documento-detalle/pendiente/`).
 *
 * Trae **todo** lo necesario para construir la línea del formulario sin lecturas
 * extra: `item_id`, `precio`, `cantidad` e `impuestos`. Se usa tanto para la UI
 * de selección del modal como para armar la línea importada.
 *
 * Convención del backend: los montos viajan como `string` con cola de decimales
 * (`"16456457.000000"`); la fecha como `string` `yyyy-MM-dd`.
 */
export interface LineaPendienteApi {
  /** Id de la **línea origen** (`documento_detalle`) → futuro `documento_detalle_afectado`. */
  readonly id: number;
  /** Id del documento (cabecera) origen. */
  readonly documento: number;
  /** Número del documento origen (puede venir `null`). */
  readonly documento_numero: number | null;
  /** Fecha del documento origen, `yyyy-MM-dd`. */
  readonly documento_fecha: string;
  /** Nombre del tipo del documento origen (`"REMISION"`). */
  readonly documento_documento_tipo_nombre?: string | null;
  readonly contacto_id: number;
  readonly contacto_nombre_corto: string;
  /** Id del ítem de la línea origen. */
  readonly item_id: number;
  /** Nombre del ítem. */
  readonly item_nombre: string;
  /** El ítem maneja lote: la línea importada tendrá que repartir su cantidad en lotes. */
  readonly item_maneja_lote?: boolean | null;
  /** Cantidad de la línea origen (decimal como string). */
  readonly cantidad: string;
  /**
   * Unidades que faltan por facturar: son las que se importan. Solo las manda
   * `'pendiente-facturar'`; sin ellas se importa la `cantidad` completa.
   */
  readonly cantidad_pendiente?: string | null;
  /** Precio unitario de la línea origen (decimal como string). */
  readonly precio: string;
  /**
   * Porcentaje de descuento de la línea origen (`"10.000000"`): es lo que la
   * línea importada hereda. Opcional por prudencia: sin él nace en 0.
   */
  readonly porcentaje_descuento?: string | null;
  /** Monto del descuento que calculó el backend; solo de lectura, no se hereda. */
  readonly descuento?: string | null;
  /** Valor total de la línea origen (decimal como string). */
  readonly total: string;
  /** Valor ya facturado/afectado (decimal como string). */
  readonly afectado: string;
  /** Valor pendiente = total − afectado (decimal como string). */
  readonly pendiente: string;
  /** Impuestos de la línea origen (para reconstruir los montos en el front). */
  readonly impuestos: readonly LineaPendienteImpuesto[];
}

/**
 * Datos de entrada del modal (`DynamicDialogConfig.data`). El consumidor (la
 * tabla de detalles) pasa el contacto del documento actual para acotar las
 * líneas pendientes a ese contacto.
 */
export interface ImportarDocumentoModalData {
  /** Contacto del documento actual; filtra las pendientes. `null` = sin filtro. */
  readonly contactoId: number | null;
  /** Endpoint del que salen las líneas. */
  readonly origen: ImportarDocumentoOrigen;
  /**
   * Tipo del documento origen (`DOCUMENT_TYPE_ID`), p. ej. la remisión solo trae
   * pedidos de cliente. `null` = todos los del origen.
   */
  readonly documentoTipoId: number | null;
}

/**
 * Fila cruda de `POST /venta/informe/pendiente-facturar/`: la misma línea, con otro
 * nombre para el id y el tipo del documento.
 */
export interface LineaPendienteFacturarApi extends Omit<
  LineaPendienteApi,
  'documento' | 'documento_documento_tipo_nombre'
> {
  readonly documento_id: number;
  readonly documento_tipo_nombre: string | null;
}
