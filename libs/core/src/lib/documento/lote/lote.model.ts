/**
 * Lotes de una línea de documento (`gen_documento_detalle_lote`).
 *
 * Un ítem que `maneja_lote` lleva su saldo por lote: toda línea que mueva
 * inventario o remisión reparte su cantidad en uno o varios lotes. No hay
 * maestro de lotes: el lote es su código, y nace al aprobar una entrada.
 *
 * Viajan **anidados en la línea** (`lotes: [...]`), en el `POST` del documento
 * con sus `detalles` y en el `POST`/`PATCH` de `documento-detalle`. En el PATCH
 * la lista **reemplaza** los lotes de la línea; si la clave no viaja, no se
 * tocan. Mandarla en un ítem sin lote o en un documento que no mueve
 * inventario da 400. Ver `docs/architecture/inventario-lotes.md`.
 */

/** Lote de una línea tal como llega en el read (`GenDocumentoDetalleLote`). */
export interface DetalleLoteRead {
  readonly id?: number;
  readonly lote: string;
  /** Decimal en string (`"6.000000"`). */
  readonly cantidad: string | number | null;
  /** ISO `yyyy-MM-dd`. Es lo digitado en la línea; la fecha vigente vive en la existencia. */
  readonly fecha_vence: string | null;
  readonly fecha_fabricacion: string | null;
}

/** Lote de una línea enviado al backend (`GenDocumentoDetalleLoteRequest`). */
export interface DetalleLotePayload {
  /** Obligatorio, máx. 50; el backend lo normaliza con `strip().upper()`. */
  readonly lote: string;
  /** Positiva. Con un solo lote puede omitirse y toma la de la línea. */
  readonly cantidad: number | null;
  readonly fecha_vence: string | null;
  readonly fecha_fabricacion: string | null;
}

/**
 * Lote como valor del formulario de la línea. Las fechas se guardan en ISO para
 * que el valor sea plano y comparable (los `Date` solo viven dentro del diálogo).
 */
export interface LoteLinea {
  readonly lote: string;
  readonly cantidad: number | null;
  readonly fecha_vence: string | null;
  readonly fecha_fabricacion: string | null;
}

/**
 * Cómo captura los lotes un documento:
 * - `entrada`: el lote se digita (código, cantidad y fechas). Compra, entrada de almacén.
 * - `salida`: el lote se elige entre los que tienen disponible. Factura, salida, remisión…
 */
export type ModoLotes = 'entrada' | 'salida';

/**
 * Estado de los lotes de una línea, para el chip de la fila:
 * - `no-aplica`: el ítem no maneja lote.
 * - `faltan`: maneja lote y la línea no tiene ninguno.
 * - `no-cuadra`: la suma de los lotes no es la cantidad de la línea.
 * - `ok`: cuadran.
 */
export type EstadoLotes = 'no-aplica' | 'faltan' | 'no-cuadra' | 'ok';

/**
 * Lote con saldo, de `GET /inventario/existencia-lote/seleccionar/`. Solo trae
 * los que tienen `disponible > 0`, primero el que vence antes (FEFO); cantidades
 * como decimal en string.
 */
export interface ExistenciaLoteDisponible {
  readonly id: number;
  readonly lote: string;
  readonly fecha_vence: string | null;
  readonly fecha_fabricacion: string | null;
  readonly almacen_id: number;
  readonly almacen_nombre: string | null;
  readonly existencia: string | number | null;
  readonly remision: string | number | null;
  readonly disponible: string | number | null;
}

/**
 * Lo que le queda a cada lote de una línea **aprobada** por devolver o descargar
 * (`GET /general/documento-detalle/<id>/lotes-pendientes/`). Lo usa la línea que
 * la afecta (`documento_detalle_afectado`): solo puede tomar de esos lotes y
 * hasta su `pendiente`. Sin paginar, primero el que vence antes.
 */
export interface LotePendiente {
  readonly lote: string;
  readonly cantidad: string | number;
  readonly afectado: string | number;
  readonly pendiente: string | number;
  readonly fecha_vence: string | null;
  readonly fecha_fabricacion: string | null;
}

/** Un lote del que la línea puede tomar, con el máximo que admite. */
export interface LoteOpcion {
  readonly lote: string;
  /** Lo que se puede tomar: el `disponible` del lote o el `pendiente` de la línea afectada. */
  readonly maximo: number;
  readonly fecha_vence: string | null;
  readonly fecha_fabricacion: string | null;
  /** Almacén del saldo (solo en lotes con disponible). */
  readonly almacen_nombre?: string | null;
}
