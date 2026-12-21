/**
 * Respuesta de `POST humano/proceso/actualizar-salario-minimo/`: lo configurado
 * hoy. Es una vista previa, no guarda nada. Los montos llegan como string decimal.
 */
export interface SalarioMinimoVistaPrevia {
  readonly salario_minimo_actual: string;
  readonly auxilio_transporte_actual: string;
  /**
   * Contratos sin terminar que ganan el mínimo **actual** o menos, sin aprendices
   * ni practicantes. No es cuántos se van a actualizar: aplicar sube también a los
   * que ganan entre el mínimo actual y el nuevo, que acá no se cuentan.
   */
  readonly contratos: number;
}

/** La vista previa con los montos ya en número: lo que usan la página y el modal. */
export interface SalarioMinimoActual {
  readonly salario: number;
  readonly auxilio: number;
  readonly contratos: number;
}

/** Cuerpo de `…/aplicar/`: los dos valores nuevos, ambos obligatorios. */
export interface SalarioMinimoAplicarPayload {
  readonly salario_minimo: number;
  readonly auxilio_transporte: number;
}

/**
 * Respuesta de `…/aplicar/`: `{"ejecutado":true,"actualizados":<n>}`.
 *
 * El schema la declara como objeto libre: `actualizados` puede faltar.
 */
export interface SalarioMinimoAplicarResult {
  readonly ejecutado: boolean;
  readonly actualizados?: number;
}
