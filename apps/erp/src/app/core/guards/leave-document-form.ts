/**
 * Vive en `@reddoc/core` (lógica de formularios de documentos que comparten el ERP y el POS).
 * Este archivo solo re-exporta para no cambiar los imports del ERP.
 */
export { isHeaderDirty, hayCambiosSinGuardar, canLeaveDocumentForm } from '@reddoc/core/formulario';
export type { LeaveConfirmLabels, CambiosDocumento } from '@reddoc/core/formulario';
