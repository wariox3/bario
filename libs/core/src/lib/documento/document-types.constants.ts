/**
 * IDs del catálogo `documento_tipo` del backend.
 *
 * El endpoint genérico `general/documento/` discrimina cada tipo de documento
 * por su `documento_tipo_id`. Centralizamos los ids aquí para que ningún
 * `DocumentEntityConfig` use magic numbers — cada documento del framework
 * referencia su tipo por nombre semántico desde este mapa.
 *
 * Catálogo completo de tipos del backend (1..36). Tener un id aquí no implica
 * que el documento esté implementado en el front: solo los que tienen su
 * `DocumentEntityConfig` aparecen en la UI. El nombre semántico evita magic
 * numbers al referenciarlos.
 */
export const DOCUMENT_TYPE_ID = {
  /** Factura electrónica de venta. */
  FACTURA_VENTA: 1,
  NOTA_CREDITO_VENTA: 2,
  NOTA_DEBITO_VENTA: 3,
  PAGO: 4,
  /** Factura de compra. */
  COMPRA: 5,
  NOTA_CREDITO_COMPRA: 6,
  NOTA_DEBITO_COMPRA: 7,
  EGRESO: 8,
  ENTRADA_ALMACEN: 9,
  SALIDA_ALMACEN: 10,
  DOCUMENTO_SOPORTE: 11,
  NOTA_AJUSTE: 12,
  ASIENTO: 13,
  NOMINA: 14,
  NOMINA_ELECTRONICA: 15,
  FACTURA_VENTA_RECURRENTE: 16,
  CUENTA_COBRO: 17,
  SALDO_INICIAL_CXC: 18,
  SALDO_INICIAL_CXP: 19,
  PRIMA: 20,
  CESANTIA: 21,
  SEGURIDAD_SOCIAL: 22,
  DEPRECIACION: 23,
  FACTURA_POS_ELECTRONICO: 24,
  CIERRE_CONTABLE: 25,
  PEDIDO_CLIENTE: 26,
  FACTURA_POS: 27,
  LIQUIDACION: 28,
  REMISION: 29,
  DEVOLUCION_REMISION: 30,
  TRASLADO_ALMACEN: 31,
  FACTURA_COMPRA_RECURRENTE: 32,
  INTERES_CESANTIA: 33,
  /** Contrato de servicio (movimiento de venta). */
  CONTRATO_SERVICIO: 34,
  /** Pedido de servicio (movimiento de venta; misma familia que contrato servicio). */
  PEDIDO_SERVICIO: 35,
  /** Nota de ajuste POS: ajusta una factura POS electrónica ante la DIAN. */
  NOTA_AJUSTE_POS: 36,
  /** Devolución POS: devuelve una factura POS que la DIAN no tiene; no se emite. */
  DEVOLUCION_POS: 37,
} as const satisfies Readonly<Record<string, number>>;

/** Nombre semántico (clave) de un tipo de documento registrado. */
export type DocumentTypeKey = keyof typeof DOCUMENT_TYPE_ID;

/** Valor numérico (id del backend) de un tipo de documento registrado. */
export type DocumentTypeId = (typeof DOCUMENT_TYPE_ID)[DocumentTypeKey];

/**
 * IDs del catálogo `documento_clase` del backend: la clase agrupa tipos de
 * documento (p. ej. la factura electrónica y la POS son tipos distintos de una
 * misma familia). La piden los endpoints que filtran por familia, como
 * `documento/seleccionar-referencia/` (`documento_clase_id`).
 *
 * Solo están las clases que el front usa; el resto se suma al necesitarlas.
 */
export const DOCUMENTO_CLASE_ID = {
  FACTURA_VENTA: 100,
  NOTA_CREDITO_VENTA: 101,
  NOTA_DEBITO_VENTA: 102,
  /** Factura POS, electrónica (24) y no electrónica (27). */
  FACTURA_POS: 105,
  NOTA_AJUSTE_POS: 111,
  DEVOLUCION_POS: 112,
  FACTURA_COMPRA: 300,
  DOCUMENTO_SOPORTE: 303,
  NOTA_AJUSTE: 304,
  /** Nómina, prima, cesantía, intereses de cesantía y liquidación. */
  NOMINA: 701,
} as const;

/**
 * Largo máximo del `detalle` (texto libre) de una línea de documento: es el
 * `max_length` de `GenDocumentoDetalle.detalle` en el backend. Lo comparten la
 * línea comercial y la contable, que viajan al mismo modelo.
 */
export const DOCUMENTO_DETALLE_DETALLE_MAX = 150;
