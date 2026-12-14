/**
 * `@reddoc/core/formulario`: lógica sin pantalla de los formularios de documentos
 * (filas de líneas y pagos, tablas en vivo, líneas diferidas, salir sin guardar,
 * contacto → sede/asesor/plazo, vencimiento y el modelo de las notas). La
 * comparten los formularios del ERP y los del POS.
 *
 * Entry point aparte, no re-exportado por `@reddoc/core`: solo lo usan pantallas
 * lazy y, colgado del barrel (que va en el bundle inicial), esbuild lo metería en
 * un chunk inicial.
 */
export {
  createComercialDetalleGroup,
  propagarCentroCostoALineasComerciales,
} from './lib/documento/formulario/comercial-documento-detalle.form';
export { agregarFilas, reemplazarFilas } from './lib/documento/formulario/form-array-filas';
export {
  pestanaConPrimerError,
  guardarTablasEnSerie,
  registrarPagosDeAlta,
} from './lib/documento/formulario/tablas-en-vivo';
export {
  GUARDADOS_EN_PARALELO,
  LineasEnCursoError,
  cambiosDeEstado,
  LineasDiferidas,
} from './lib/documento/formulario/lineas-diferidas';
export {
  isHeaderDirty,
  hayCambiosSinGuardar,
  canLeaveDocumentForm,
} from './lib/documento/formulario/leave-document-form';
export { unsavedChangesGuard } from './lib/documento/formulario/unsaved-changes.guard';
export { setupVencimientoAutocompute } from './lib/documento/formulario/vencimiento-autocompute';
export { setupAsesorDesdeContacto } from './lib/documento/formulario/contacto/asesor-contacto';
export { setupSedeDesdeContacto } from './lib/documento/formulario/contacto/sede-contacto';
export { setupPlazoPagoDesdeContacto } from './lib/documento/formulario/contacto/plazo-pago-contacto';
export { createPagoGroup } from './lib/documento/pagos/pago.form';
export { PagosEnCursoError, PagoSinCuentaBancoError } from './lib/documento/pagos/pago.errors';
export { pagoToPayload } from './lib/documento/pagos/pago-form.mapper';
export {
  notaVentaToFormValue,
  notaVentaFormToPayload,
} from './lib/documento/nota/nota-documento.mapper';
export type { ComercialDetalleGroup } from './lib/documento/formulario/comercial-documento-detalle.form';
export type {
  TablaEnVivo,
  TablaEnVivoDocumento,
  TablaPagosDeAlta,
} from './lib/documento/formulario/tablas-en-vivo';
export type {
  LineaGroup,
  LineasDiferidasConfig,
  LineaGuardada,
} from './lib/documento/formulario/lineas-diferidas';
export type {
  LeaveConfirmLabels,
  CambiosDocumento,
} from './lib/documento/formulario/leave-document-form';
export type { CanComponentDeactivate } from './lib/documento/formulario/unsaved-changes.guard';
export type {
  PlazoPagoOption,
  VencimientoAutocomputeConfig,
  VencimientoAutocompute,
} from './lib/documento/formulario/vencimiento-autocompute';
export type { AsesorDesdeContactoConfig } from './lib/documento/formulario/contacto/asesor-contacto';
export type { SedeDesdeContactoConfig } from './lib/documento/formulario/contacto/sede-contacto';
export type {
  PlazoPagoOrigen,
  PlazoPagoDesdeContactoConfig,
} from './lib/documento/formulario/contacto/plazo-pago-contacto';
export type { PagoGroup } from './lib/documento/pagos/pago.form';
export type { NotaVentaRead, NotaVentaPayload } from './lib/documento/nota/nota-documento.model';
export type { NotaVentaFormRawValue } from './lib/documento/nota/nota-documento-form.types';
