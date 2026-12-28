import type { CorreoRecibidoOrigen } from '../correo-recibido/correo-recibido.model';
import type { EventoRadian } from './evento-radian.model';
import type { RecepcionAdjunto } from './recepcion-adjunto.model';

/**
 * Bandeja de recepción: los documentos que los proveedores mandan al buzón del
 * emisor en RedEDoc. El backend la expone en `/general/electronico/` y saca el
 * emisor de `gen_rededoc_emisor`, así que el front no lo manda.
 *
 * El OpenAPI no declara la forma de `results` (`additionalProperties`): la de
 * `DocumentoRecibido` sale de una respuesta real. Montos como `string` con dos
 * decimales, igual que el resto del backend.
 */

/** Tipos de documento que acepta el filtro `documento_tipo`. */
export type DocumentoRecibidoTipo = 'factura_venta' | 'nota_credito' | 'nota_debito';

/** Opciones del filtro de recepción; `todos` no manda `estado_recepcion`. */
export type EstadoRecepcionFiltro = 'todos' | 'si' | 'no';

/** Opciones del filtro «Registrado»; `todos` no manda `registro_compra`. */
export type RegistroCompraFiltro = 'todos' | 'si' | 'no';

/** Campos por los que ordena el backend; con `-` delante, descendente. */
export type DocumentoRecibidoOrden =
  | 'fecha_emision'
  | 'numero'
  | 'total_a_pagar'
  | 'creado_en'
  | `-${'fecha_emision' | 'numero' | 'total_a_pagar' | 'creado_en'}`;

/**
 * Parámetros del listado, todos opcionales. Sin `desde` ni `hasta` el backend
 * consulta el mes en curso; con uno solo, el rango queda abierto hacia el otro.
 */
export interface DocumentoRecibidoQuery {
  /** Fecha de emisión desde (AAAA-MM-DD), inclusive. */
  readonly desde?: string;
  /** Fecha de emisión hasta (AAAA-MM-DD), inclusive. */
  readonly hasta?: string;
  readonly page?: number;
  /** 1 a 100; el backend usa 25 por defecto. */
  readonly page_size?: number;
  /** CUE completo, NIT por el comienzo, o número y razón social en cualquier parte. */
  readonly search?: string;
  readonly documento_tipo?: DocumentoRecibidoTipo;
  /** NIT exacto del proveedor, sin DV. */
  readonly proveedor?: string;
  /** Id del correo de recepción del que salió el documento. */
  readonly correo?: number;
  /** Si ya se dio la recepción del documento; sin él, todos. */
  readonly estado_recepcion?: boolean;
  /**
   * Si el documento ya se registró como compra en el ERP; sin él, todos.
   * Todavía no lo declara el backend: lo descarta y no filtra.
   */
  readonly registro_compra?: boolean;
  readonly ordering?: DocumentoRecibidoOrden;
}

/** Qué dijo la DIAN del documento al consultarlo por su CUFE. */
export type VerificacionEstado = 'pendiente' | 'valido' | 'invalido' | 'no_verificable' | 'error';

/**
 * El último evento RADIAN que el emisor registró sobre la factura. Es un
 * resumen de los eventos que el backend reescribe cada vez que la DIAN registra
 * uno.
 */
export type RadianEstado = 'sin_eventos' | 'acuse' | 'recibo' | 'aceptada' | 'reclamada';

/** Un documento de la bandeja, tal como lo registró RedEDoc. */
export interface DocumentoRecibido {
  /** UUID en RedEDoc. */
  readonly id: string;
  readonly emisor: number;
  /** Correo del que salió; `null` si se cargó a mano. */
  readonly correo: number | null;
  readonly documento_tipo: DocumentoRecibidoTipo;
  /** Código DIAN del tipo (`01` factura, `91` nota crédito, `92` nota débito). */
  readonly tipo_codigo_dian: string;
  readonly numero: string;
  readonly cufe_cude: string;
  /** AAAA-MM-DD. */
  readonly fecha_emision: string;
  /** `HH:mm:ss`, a veces con zona (`10:15:00-05:00`). */
  readonly hora_emision: string;
  readonly proveedor_numero_identificacion: string;
  readonly proveedor_digito_verificacion: string;
  readonly proveedor_razon_social: string;
  /** Código DIAN del tipo de identificación (`31` = NIT). */
  readonly proveedor_tipo_identificacion: string;
  /** Código DIAN del tipo de organización (`1` jurídica, `2` natural). */
  readonly proveedor_tipo_organizacion: string;
  /** NIT de la empresa que recibe (el emisor), sin DV. */
  readonly receptor_numero_identificacion: string;
  /** Código DIAN de la forma de pago (`1` contado, `2` crédito). */
  readonly forma_pago: number | null;
  /** Nombre de la forma de pago (contado, crédito…); `null` si el XML no la trae. */
  readonly forma_pago_nombre: string | null;
  readonly moneda: string;
  readonly valor_bruto: string;
  readonly total_impuestos: string;
  readonly total_a_pagar: string;
  /** Código de validación que trae el XML (`002`). Para saber si vale, `verificacion_estado`. */
  readonly validacion_codigo: string;
  /** ISO con zona. */
  readonly fecha_validacion: string | null;
  /** `1` producción, `2` pruebas. */
  readonly ambiente: number;
  readonly verificacion_estado: VerificacionEstado;
  readonly verificacion_codigo: string | null;
  /** Lo que respondió la DIAN al consultar el CUFE. */
  readonly verificacion_descripcion: string | null;
  /** ISO con zona; `null` mientras está pendiente. */
  readonly verificado_en: string | null;
  readonly radian_estado: RadianEstado;
  readonly estado_recepcion: boolean;
  readonly estado_descartado: boolean;
  /** Si ya se registró como compra en el ERP. */
  readonly registro_compra: boolean;
  /** Id de la compra con que se registró, como texto; `null` sin registrar. */
  readonly referencia_externa: string | null;
  readonly tiene_xml_factura: boolean;
  readonly tiene_pdf: boolean;
  /** Cuándo llegó a RedEDoc (ISO con zona). */
  readonly creado_en: string;
}

/** Código DIAN de la forma de pago de contado. */
const FORMA_PAGO_CONTADO = 1;

/**
 * ¿Es una factura de contado? No admite eventos RADIAN (la DIAN los rechaza,
 * LGC62): se acepta con `documento-aceptar-contado/`, que no envía nada.
 */
export function esFacturaContado(doc: DocumentoRecibido): boolean {
  return doc.documento_tipo === 'factura_venta' && doc.forma_pago === FORMA_PAGO_CONTADO;
}

/**
 * ¿Se puede registrar como compra? Una factura que la DIAN validó, sin
 * descartar y sin registrar: lo demás el backend lo niega con un 400.
 */
export function puedeRegistrarCompra(doc: DocumentoRecibido): boolean {
  return (
    doc.documento_tipo === 'factura_venta' &&
    doc.verificacion_estado === 'valido' &&
    !doc.estado_descartado &&
    !doc.registro_compra
  );
}

/** Respuesta de `GET recepcion/documento/`: página más el rango aplicado. */
export interface DocumentoRecibidoPagina {
  readonly count: number;
  readonly page: number;
  readonly page_size: number;
  /** Rango que aplicó el backend (AAAA-MM-DD). */
  readonly desde: string | null;
  readonly hasta: string | null;
  readonly results: readonly DocumentoRecibido[];
}

/**
 * De dónde salió el documento: el correo que llegó al buzón o la carga a mano.
 *
 * La respuesta trae también `usuario`, que no se declara a propósito: es el de
 * RedEDoc y, con la llave del ERP, siempre es la cuenta de servicio, no quien
 * hizo la carga.
 */
export interface DocumentoRecibidoEntrada {
  /** El mismo id del correo en la pestaña Correos. */
  readonly id: number;
  readonly origen: CorreoRecibidoOrigen;
  /** Vacío en una carga a mano. */
  readonly remitente: string;
  /** Asunto del correo; en una carga de archivo, el nombre del archivo. */
  readonly asunto: string;
  /** ISO con zona. */
  readonly recibido_en: string;
}

/** ¿El `asunto` es el nombre del archivo que se subió a mano? */
export function esArchivoCargado(entrada: DocumentoRecibidoEntrada): boolean {
  return entrada.origen === 'carga' && /\.(zip|xml)$/i.test(entrada.asunto.trim());
}

/**
 * Respuesta de `GET recepcion/documento-detalle/?id=`: el documento con todo lo
 * suyo, para la ficha. Solo metadatos: los archivos se bajan con
 * `adjunto-descargar/`. El OpenAPI la declara como objeto genérico; la forma
 * sale de la documentación del endpoint.
 */
export interface DocumentoRecibidoDetalle extends DocumentoRecibido {
  /** Ausente en un backend que todavía no lo mande. */
  readonly entrada?: DocumentoRecibidoEntrada | null;
  /** Los RADIAN pedidos sobre el documento, en el orden en que se pidieron y en cualquier estado. */
  readonly eventos: readonly EventoRadian[];
  /**
   * En una sola lista, sus archivos (`xml`, `xml_documento`, `pdf`, uno por rol
   * como máximo) y los demás del correo del que vino (rol `otro`).
   */
  readonly adjuntos: readonly RecepcionAdjunto[];
}

/** Fila de la tabla: el documento más su NIT ya armado con el DV. */
export interface DocumentoRecibidoRow extends DocumentoRecibido {
  /** `800111222-5`; sin DV, solo el número. */
  readonly proveedor_nit: string;
}

export function toDocumentoRecibidoRow(doc: DocumentoRecibido): DocumentoRecibidoRow {
  const dv = doc.proveedor_digito_verificacion;
  return {
    ...doc,
    proveedor_nit: dv
      ? `${doc.proveedor_numero_identificacion}-${dv}`
      : doc.proveedor_numero_identificacion,
  };
}
