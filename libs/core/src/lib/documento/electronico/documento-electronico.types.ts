/**
 * Error de un intento de emisión (`GenDocumentoElectronicoError`). Cada intento
 * reemplaza los errores del anterior.
 */
export interface DocumentoElectronicoError {
  readonly id: number;
  readonly documento: number;
  readonly fase: 'validacion' | 'emision';
  readonly mensaje: string;
  readonly fecha: string;
}

/**
 * Respuesta de `general/documento/emitir/`. Cada documento va por su cuenta:
 * uno que falla no detiene a los demás, así que el 200 no dice que todo salió
 * bien. Los motivos no vienen acá: el documento queda con
 * `estado_electronico_error` y se leen en `documento-electronico-error/lista/`.
 */
export interface EmitirResultado {
  readonly emitidos: readonly number[];
  readonly con_error: readonly number[];
  /**
   * Enviadas sin veredicto de la DIAN (solo nómina). Solo viene si hay alguna;
   * reemitirlas más tarde consulta cómo les fue.
   */
  readonly pendientes?: readonly number[];
}

/**
 * Cómo le fue al lote: todos emitidos, algunos con error, ninguno, o sin error
 * pero con alguno aún esperando a la DIAN.
 */
export type ResultadoEmision = 'exito' | 'pendiente' | 'parcial' | 'fallo';

export function clasificarEmision(resultado: EmitirResultado): ResultadoEmision {
  const pendientes = resultado.pendientes?.length ?? 0;
  if (resultado.con_error.length === 0) return pendientes > 0 ? 'pendiente' : 'exito';
  return resultado.emitidos.length > 0 || pendientes > 0 ? 'parcial' : 'fallo';
}

/**
 * Fila de `general/documento/lista/` tal como la usa la pantalla de emisión.
 * Solo se tipan los campos que la pantalla lee; las columnas de cada módulo
 * leen el resto por `field`.
 */
export interface DocumentoPorEmitir {
  readonly id: number;
  readonly numero: string | number | null;
  readonly resolucion_prefijo?: string | null;
  readonly resolucion_numero?: string | null;
  readonly estado_electronico_enviado: boolean;
  /**
   * Ya salió hacia la DIAN y espera su respuesta: no se puede volver a emitir.
   * Opcional hasta que el backend lo serialice en `lista/`.
   */
  readonly estado_electronico_enviando?: boolean;
  /** El último intento de emitir falló; los motivos están en `documento-electronico-error/`. */
  readonly estado_electronico_error?: boolean;
  readonly [campo: string]: unknown;
}

/**
 * Dónde se lista lo que hay por emitir y dónde se emite. Por defecto los
 * endpoints generales de `/general/documento/`; un módulo con utilidad propia en
 * el backend (Venta: `venta/utilidad/emitir-electronico/`) pasa los suyos.
 */
export interface RutasEmision {
  readonly lista: string;
  readonly emitir: string;
}
