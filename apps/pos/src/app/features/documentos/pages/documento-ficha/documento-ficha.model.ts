import type { DocumentoEstados, PosDocumentoRead } from '@reddoc/core';

/**
 * Cabecera de cualquiera de los cuatro documentos (`documento/<id>/detalle/`).
 * Las facturas traen plazo, asesor y orden de compra; las notas y devoluciones,
 * la factura que corrigen y, las electrónicas, el concepto de corrección.
 */
export interface DocumentoPosRead extends PosDocumentoRead {
  readonly documento_referencia_numero?: string | null;
  readonly documento_concepto_correccion_nombre?: string | null;
}

/** Clave de un dato de la cabecera; su etiqueta está en `documentos.ficha.labels`. */
export type CampoCabecera =
  | 'numero'
  | 'cliente'
  | 'identificacion'
  | 'fecha'
  | 'fechaVence'
  | 'plazoPago'
  | 'metodoPago'
  | 'sede'
  | 'almacen'
  | 'asesor'
  | 'ordenCompra'
  | 'documentoReferencia'
  | 'conceptoCorreccion'
  | 'comentario';

/** Un dato de la cabecera, listo para pintar. */
export interface DatoCabecera {
  readonly campo: CampoCabecera;
  readonly valor: string;
  /** Ocupa toda la fila: textos largos como el comentario. */
  readonly ancho?: boolean;
}

/** Lo que la ficha muestra de la cabecera. */
export interface CabeceraFicha {
  readonly datos: readonly DatoCabecera[];
  /** CUE de la DIAN; vacío mientras no se haya emitido. */
  readonly cue: string | null;
  readonly estados: DocumentoEstados;
}
