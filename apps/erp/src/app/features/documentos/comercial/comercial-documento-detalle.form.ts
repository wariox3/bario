/**
 * Vive en `@reddoc/core` (lógica de formularios de documentos que comparten el ERP y el POS).
 * Este archivo solo re-exporta para no cambiar los imports del ERP.
 */
export {
  createComercialDetalleGroup,
  propagarCentroCostoALineasComerciales,
} from '@reddoc/core/formulario';
export type { ComercialDetalleGroup } from '@reddoc/core/formulario';
