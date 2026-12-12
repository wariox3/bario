/**
 * Respuesta de `POST <cartera|tesoreria>/proceso/validar-cartera/`. El proceso
 * recalcula `pago`, `afectado` y `pendiente` de los documentos de la cartera del
 * módulo y **corrige** los que no cuadran; solo confirma si corrió:
 * `{"ejecutado":true}`.
 */
export interface ValidarSaldosResult {
  readonly ejecutado: boolean;
}
