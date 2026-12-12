/**
 * Resultado del proceso **Regenerar afectado** (`RegenerarAfectadoRespuesta`
 * del backend).
 */
export interface RegenerarAfectadoResult {
  /** Líneas de documento que el backend recorrió al recalcular. */
  readonly actualizados: number;
}
