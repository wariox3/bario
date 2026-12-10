/**
 * Registrar como compra una factura recibida.
 *
 * `GET recepcion/documento-preparar/?id=` lee el XML y propone la compra (tipo 5)
 * con la forma de `POST /general/documento/`, sin grabar nada. La persona
 * resuelve lo que falta (proveedor, ítem de cada línea, almacén) y
 * `POST recepcion/documento-compra-crear/` la graba en borrador, amarrada a la
 * factura por su CUFE. El OpenAPI declara las dos respuestas como objeto
 * genérico: la forma sale de una respuesta real.
 */

/** La factura de RedEDoc de la que sale la compra. */
export interface CompraRecepcion {
  readonly id: string;
  readonly cufe: string;
  readonly numero: string;
  /** AAAA-MM-DD. */
  readonly fecha_emision: string;
  readonly total_a_pagar: string;
}

/** Lo que el XML dice de la línea original; viaja de vuelta tal cual. */
export interface CompraLineaXml {
  readonly numero: string;
  /** Código del proveedor; con él el backend aprende la equivalencia con el ítem. */
  readonly codigo: string;
  readonly descripcion: string;
  readonly unidad: string;
  readonly subtotal: string;
}

/** Una línea de la compra propuesta. */
export interface CompraPropuestaDetalle {
  readonly tipo_registro: string;
  /** Id del ítem por equivalencia; `null` si el código no la tiene. */
  readonly item: number | null;
  readonly cantidad: string;
  /** Hasta seis decimales (`925.926667`). */
  readonly precio: string;
  readonly porcentaje_descuento: string;
  readonly detalle: string;
  readonly almacen: number | null;
  readonly xml: CompraLineaXml;
  readonly impuestos_ids: readonly number[];
  /** Lo que hay que revisar de la línea (`linea_sin_item`, `impuesto_sin_equivalente`…). */
  readonly errores?: readonly CompraAviso[];
  /** Lo que solo se informa (`linea_con_cargo`, `impuesto_no_llevado`). */
  readonly advertencias?: readonly CompraAviso[];
}

/** La compra propuesta: lo que se corrige y se devuelve en `documento-compra-crear/`. */
export interface CompraPropuesta {
  readonly documento_tipo: number;
  /** Contacto con el NIT del proveedor; `null` si no existe en el ERP. */
  readonly contacto: number | null;
  /** Número de la factura del proveedor. */
  readonly soporte: string;
  readonly fecha: string;
  readonly fecha_contable: string;
  readonly fecha_vence: string;
  readonly plazo_pago: number | null;
  readonly metodo_pago: number | null;
  readonly almacen: number | null;
  readonly detalles: readonly CompraPropuestaDetalle[];
}

/** El proveedor como lo trae el XML, con los ids del ERP ya resueltos: para crearlo. */
export interface CompraProveedorXml {
  readonly numero_identificacion: string;
  readonly digito_verificacion: string | null;
  /** Id de `GenIdentificacion`. */
  readonly identificacion: number | null;
  /** `1` jurídica, `2` natural. */
  readonly tipo_persona: number | null;
  readonly nombre_corto: string;
  /** Id de `GenCiudad`. */
  readonly ciudad: number | null;
  readonly direccion: string | null;
  readonly correo: string | null;
  readonly telefono: string | null;
}

/** Lo que calcularía el ERP con la propuesta, sin retenciones. */
export interface CompraTotales {
  readonly subtotal: string;
  readonly descuento: string;
  readonly impuesto: string;
  readonly total: string;
}

/** Los totales que trae la factura. */
export interface CompraTotalesXml {
  readonly subtotal: string;
  readonly descuentos: string;
  readonly cargos: string;
  readonly anticipos: string;
  readonly con_impuestos: string;
  readonly total: string;
}

/**
 * Algo que el backend no pudo resolver. `codigo` es estable; `mensaje` es para
 * la persona. Llega en `errores` (revisar antes de grabar: unos se corrigen,
 * otros se aceptan) o en `advertencias` (solo informa).
 */
export interface CompraAviso {
  readonly codigo: string;
  readonly mensaje: string;
}

/** Respuesta de `GET recepcion/documento-preparar/`. */
export interface CompraPreparada {
  readonly recepcion: CompraRecepcion;
  readonly documento: CompraPropuesta;
  readonly proveedor: CompraProveedorXml;
  readonly totales: CompraTotales;
  readonly totales_xml: CompraTotalesXml;
  /** Del encabezado; los de cada línea van en su detalle. */
  readonly errores: readonly CompraAviso[];
  readonly advertencias: readonly CompraAviso[];
}

/**
 * Cuerpo de `POST recepcion/documento-compra-crear/`. Tres usos:
 * - `{ id }`: la arma el backend desde el XML con las equivalencias (automática).
 * - `{ id, item?, almacen? }`: igual, y `item` va en las líneas sin equivalencia.
 * - `{ id, documento }`: la propuesta de `documento-preparar/` ya corregida.
 *
 * Sin `documento`, si queda algún error (una línea sin ítem, el proveedor
 * incompleto…) responde 400 con todos en `errores`.
 */
export interface CrearCompraPayload {
  /** UUID de la factura en RedEDoc. */
  readonly id: string;
  readonly documento?: CompraPropuesta;
  /** Sin `documento`: va en el encabezado y en cada línea. */
  readonly almacen?: number;
  /** El ítem de las líneas sin equivalencia (p. ej. «Restaurante»). */
  readonly item?: number;
}

/** Lo que se lee de la compra creada (201, `GenDocumentoSerializer`). */
export interface CompraCreada {
  readonly id: number;
}

/**
 * Dónde se muestra cada aviso del encabezado: junto al dato que afecta, no en
 * una lista aparte. `en-su-lugar` son los que el modal ya dice con su
 * estructura (el estado del proveedor, el «Difiere» del cuadre): no se repiten.
 * Un código que no esté aquí va al resumen plegado.
 */
export type ZonaAviso = 'proveedor' | 'cabecera' | 'cuadre' | 'en-su-lugar';

export const ZONA_AVISO: Readonly<Record<string, ZonaAviso>> = {
  proveedor_inexistente: 'en-su-lugar',
  proveedor_incompleto: 'proveedor',
  proveedor_repetido: 'proveedor',
  proveedor_sin_marcar: 'proveedor',
  proveedor_sin_identificacion: 'proveedor',
  soporte_repetido: 'cabecera',
  plazo_pago_sin_equivalente: 'cabecera',
  diferencia_total: 'en-su-lugar',
  descuento_global: 'cuadre',
  cargo_global: 'cuadre',
  anticipo: 'cuadre',
  moneda_extranjera: 'cuadre',
};

/**
 * Avisos de línea que ya dice el selector de ítem (vacío, con «Sin equivalencia
 * para…»). El ítem no es obligatorio: tampoco cuentan en «por revisar», que
 * para eso está «n de m líneas con ítem».
 */
export const AVISOS_LINEA_EN_SU_LUGAR: ReadonlySet<string> = new Set([
  'linea_sin_item',
  'linea_sin_codigo',
]);

/** El proveedor no se puede crear con lo que trae el XML: hay que crearlo a mano. */
export const AVISOS_PROVEEDOR_INCOMPLETO: ReadonlySet<string> = new Set([
  'proveedor_incompleto',
  'proveedor_sin_identificacion',
]);

/**
 * El mensaje de un aviso de línea empieza con «Línea N:»; en su fila sobra.
 * Sin ese prefijo, queda igual.
 */
export function sinPrefijoDeLinea(mensaje: string): string {
  const prefijo = /^Línea\s+\S+:\s*/.exec(mensaje);
  if (!prefijo) return mensaje;
  const texto = mensaje.slice(prefijo[0].length);
  return texto.charAt(0).toLocaleUpperCase('es') + texto.slice(1);
}
