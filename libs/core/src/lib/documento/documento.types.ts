import type { DetalleLoteRead } from './lote/lote.model';

/**
 * Contrato base de **Documento** (cross-app).
 *
 * Todos los documentos transaccionales del negocio —factura de venta, compra,
 * notas crédito/débito, contrato/pedido de servicio, factura POS…— se guardan en
 * la misma tabla (`/api/general/documento`, con líneas en
 * `/api/general/documento-detalle`) y se discriminan por `documento_tipo`. Lo que
 * cambia entre ellos es **qué campos usa cada familia**, no la tabla.
 *
 * Estas interfaces capturan **solo el esqueleto común** a cualquier documento.
 * Cada familia (ERP servicio, comercial, POS…) las **extiende** (`extends`)
 * agregando sus campos propios. Así un campo común nuevo en el backend se agrega
 * **una sola vez** aquí y todas las familias lo heredan.
 *
 * Son tipos puros: sin Angular, sin HTTP. La maquinaria de transporte y de
 * navegación (gateway, config, registry) es específica de cada app y vive fuera.
 *
 * Convención de tipos del backend: montos y horas viajan como `string` con cola
 * de decimales (`"18817299.435000"`, `"48.00"`); las fechas como `string`
 * (`yyyy-MM-dd`); los `*_nombre` etiquetan selectores al cargar en edición.
 */

/**
 * Acumulados que el backend calcula sobre **todas** las líneas guardadas. Llegan
 * en el listado y en la cabecera; `GET documento/<id>/detalle/` suma además el
 * desglose por impuesto. Son decimales en string.
 */
export interface DocumentoTotalesRead {
  readonly subtotal: string | null;
  readonly descuento: string | null;
  readonly total_bruto: string | null;
  readonly base_impuesto: string | null;
  readonly impuesto: string | null;
  readonly impuesto_retencion: string | null;
  /** Total del documento: ítems con sus impuestos, más débitos y menos créditos de las cuentas. */
  readonly total: string | null;
  /**
   * Suma de las líneas de cuenta contable (`tipo_registro = 'C'`) por naturaleza.
   * Opcionales: el backend las expone desde el 2026-10-22 y la fila del listado
   * puede no traerlas.
   */
  readonly debito?: string | null;
  readonly credito?: string | null;
  /**
   * Número de líneas del documento, ítems y cuentas (`Count('id')`), aunque el
   * backend la serialice como decimal. Llegó el 2026-10-22: sin ella, los
   * documentos que muestran «Total líneas» no paginan sus líneas.
   */
  readonly cantidad_detalles?: string | null;
  /**
   * Unidades del documento: suma de `cantidad` de las líneas de ítem (`tipo_registro
   * = 'I'`), sin cuentas. Decimal como string. Llegó el 2026-12-02 (fila «Total
   * cantidad» del resumen); sin ella se suman las líneas cargadas.
   */
  readonly cantidad_total?: string | null;
  /** Solo en `documento/<id>/detalle/` (`cabeceraConImpuestos`). */
  readonly documento_impuestos?: readonly DocumentoImpuestoAgrupadoRead[];
}

/**
 * Fila plana del listado `…/documento/lista/`. Trae los acumulados que calcula el
 * backend (montos, totales) y las banderas de estado; no trae `detalles`.
 */
export interface DocumentoListRowBase extends DocumentoTotalesRead {
  readonly id: number;
  readonly numero: string | null;
  readonly fecha: string | null;
  readonly fecha_contable: string | null;
  readonly fecha_vence: string | null;
  readonly fecha_desde: string | null;
  readonly fecha_hasta: string | null;
  readonly soporte: string | null;
  readonly orden_compra: string | null;
  readonly remision: string | null;
  readonly comentario: string | null;
  readonly documento_tipo: number;
  readonly documento_tipo_nombre: string | null;
  readonly contacto: number | null;
  readonly contacto_nombre_corto: string | null;
  readonly contacto_numero_identificacion: string | null;
  readonly resolucion: number | null;
  readonly plazo_pago: number | null;
  readonly asesor: number | null;
  readonly cuenta_banco: number | null;
  readonly comprobante: number | null;
  readonly cuenta: number | null;
  readonly documento_referencia: number | null;
  readonly estado_aprobado: boolean;
  readonly estado_anulado: boolean;
  readonly estado_contabilizado: boolean;
}

/**
 * Banderas de **estado** (ciclo de vida) comunes a cualquier documento. El
 * backend las devuelve tanto en la fila del listado como en el read del detalle.
 * Solo `estado_aprobado` es transversal a todo documento; el resto es opcional
 * porque no toda familia las usa (p. ej. las electrónicas solo aplican a los que
 * se emiten a la DIAN). La ficha de detalle las pinta como badges.
 */
export interface DocumentoEstados {
  readonly estado_aprobado: boolean;
  readonly estado_anulado?: boolean;
  readonly estado_contabilizado?: boolean;
  readonly estado_electronico?: boolean;
  readonly estado_electronico_enviado?: boolean;
  readonly estado_electronico_notificado?: boolean;
  readonly estado_generado?: boolean;
}

/** Cabecera de un documento leída desde la API en edición (`GET …/documento/:id/`). */
export interface DocumentoReadBase extends DocumentoEstados {
  readonly id: number;
  readonly contacto: number | null;
  /**
   * Nombre corto del contacto, para etiquetar el autocomplete al cargar en
   * edición. Es `nombre_corto` en el master; el documento lo serializa con el
   * prefijo del FK, igual que `contacto_numero_identificacion`.
   */
  readonly contacto_nombre_corto?: string | null;
  /**
   * Identificación del contacto. Completa la etiqueta del autocomplete en
   * edición (`identificación - nombre`, ver `documentoContactoToOption`).
   */
  readonly contacto_numero_identificacion?: string | null;
  /**
   * Lista de precios pactada con el contacto. Es el mismo dato que
   * `contacto/seleccionar/` expone como `precio_id`; el documento lo serializa
   * con el prefijo del FK. Al editar, la tabla de líneas lo necesita para
   * cotizar un ítem nuevo contra la lista del cliente sin re-elegir el contacto
   * (ver `documentoContactoToOption` y `precioListaDeContacto`).
   */
  readonly contacto_precio_id?: number | null;
  /** Nombre de esa lista de precios (`"mundialista"`). Informativo. */
  readonly contacto_precio_nombre?: string | null;
  /** Fecha en formato `yyyy-MM-dd`. */
  readonly fecha: string | null;
}

/** Cuerpo común enviado en `POST`/`PATCH` de la cabecera de un documento. */
export interface DocumentoPayloadBase {
  readonly documento_tipo: number;
  readonly contacto: number | null;
  readonly fecha: string | null;
}

/** Línea de detalle común leída desde la API en edición. */
export interface DocumentoDetalleReadBase {
  /** Id de la línea (para distinguir existente vs nueva al editar). */
  readonly id?: number | null;
  /** Documento al que pertenece la línea. */
  readonly documento?: number | null;
  /**
   * Discriminador de familia de línea que comparte la tabla `documento-detalle`:
   * `'I'` (ítem de inventario), `'C'` (cuenta contable), etc. Permite separar las
   * líneas al cargar un documento en edición. Ausente en backends que no lo envíen.
   */
  readonly tipo_registro?: string | null;
  readonly item: number | null;
  readonly item_nombre?: string | null;
  readonly cantidad: string | number | null;
  readonly precio: string | number | null;
  readonly impuestos?: readonly DocumentoDetalleImpuestoRead[] | null;
  /**
   * El ítem de la línea maneja lote. Con él la línea sabe, al cargar en
   * edición, si debe pedir lotes sin volver a leer el ítem.
   */
  readonly item_maneja_lote?: boolean | null;
  /** Reparto de la cantidad en lotes (vacío si el ítem no maneja lote). */
  readonly lotes?: readonly DetalleLoteRead[] | null;
}

/** Cuerpo común de una línea de detalle enviada en `POST`/`PATCH`. */
export interface DocumentoDetallePayloadBase {
  readonly item: number | null;
  readonly cantidad: number | null;
  /** Precio como string con 2 decimales (`"1000000.00"`). */
  readonly precio: string;
  readonly impuestos_ids: readonly number[];
}

/**
 * Un renglón de `documento_impuestos` (`GET documento/<id>/detalle/`): un
 * impuesto con la suma de todas las líneas del documento. Primero los que se
 * cobran y después las retenciones. Los montos llegan como decimal en string.
 */
export interface DocumentoImpuestoAgrupadoRead {
  readonly impuesto_id: number;
  readonly impuesto_nombre: string;
  readonly impuesto_nombre_extendido: string;
  /** `1` suma, `-1` resta (retención). */
  readonly impuesto_operacion: number;
  readonly base: string;
  /** Monto sin signo. */
  readonly total: string;
  /** Monto con el signo de la operación: es el que suma al total del documento. */
  readonly total_operado: string;
}

/** Impuesto de una línea tal como lo devuelve el read-model. Genérico a cualquier documento. */
export interface DocumentoDetalleImpuestoRead {
  /** Id del impuesto (FK), p.ej. 1 = IVA 19%. Es lo que espera el multiselector. */
  readonly impuesto: number;
  /** Nombre corto (`"IVA"`). Para mostrar se prefiere `impuesto_nombre_extendido`. */
  readonly impuesto_nombre?: string | null;
  /**
   * Nombre para mostrar (`"IVA 19% ventas"`). **El backend aún no lo serializa
   * en la línea del documento** (sí en los impuestos del ítem y en el catálogo
   * `impuesto/seleccionar/`): mientras no llegue, los mappers caen a
   * `impuesto_nombre` y la tabla de edición reetiqueta contra el catálogo.
   */
  readonly impuesto_nombre_extendido?: string | null;
  /** Porcentaje del impuesto, e.g. `"19.000000"`. */
  readonly porcentaje?: string | null;
  /** Porcentaje de la base sobre la que aplica, e.g. `"100.000000"` o `"10.000000"` para AIU. */
  readonly porcentaje_base?: string | null;
  /** Monto ya calculado por el backend, e.g. `"796537.456000"`. */
  readonly total?: string | null;
  /**
   * Operación sobre el total: `1` suma, `-1` resta (retención). `total` llega
   * sin signo, así que es este campo el que decide si una retención resta: los
   * mappers le aplican el signo al leer la línea. Opcional por si un serializer
   * no lo mandara — sin él la magnitud queda como vino y el signo lo corrige la
   * tabla de edición contra el catálogo de impuestos.
   */
  readonly impuesto_operacion?: number | null;
}
