/** Módulos que montan el proceso; cada uno tiene su endpoint en el backend. */
export type RegenerarAfectadoModulo = 'venta' | 'compra';

/**
 * Resultado del proceso **Regenerar afectado** (`RegenerarAfectadoRespuesta`
 * del backend).
 */
export interface RegenerarAfectadoResult {
  /** Líneas de documento que el backend recorrió al recalcular. */
  readonly actualizados: number;
}
