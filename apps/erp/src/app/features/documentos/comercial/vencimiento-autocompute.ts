/**
 * Vive en `@reddoc/core` (lógica de formularios de documentos que comparten el ERP y el POS).
 * Este archivo solo re-exporta para no cambiar los imports del ERP.
 */
export { setupVencimientoAutocompute } from '@reddoc/core/formulario';
export { vencimientoAnteriorAFecha } from '@reddoc/core';
export type {
  PlazoPagoOption,
  VencimientoAutocomputeConfig,
  VencimientoAutocompute,
} from '@reddoc/core/formulario';
