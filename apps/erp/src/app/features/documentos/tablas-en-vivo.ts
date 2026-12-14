/**
 * Vive en `@reddoc/core` (lógica de formularios de documentos que comparten el ERP y el POS).
 * Este archivo solo re-exporta para no cambiar los imports del ERP.
 */
export {
  pestanaConPrimerError,
  guardarTablasEnSerie,
  registrarPagosDeAlta,
} from '@reddoc/core/formulario';
export type { TablaEnVivo, TablaEnVivoDocumento, TablaPagosDeAlta } from '@reddoc/core/formulario';
