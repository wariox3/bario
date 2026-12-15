/**
 * Vive en `@reddoc/core` (lógica de formularios de documentos que comparten el ERP y el POS).
 * Este archivo solo re-exporta para no cambiar los imports del ERP.
 */
export { setupPlazoPagoDesdeContacto } from '@reddoc/core/formulario';
export type { PlazoPagoOrigen, PlazoPagoDesdeContactoConfig } from '@reddoc/core/formulario';
