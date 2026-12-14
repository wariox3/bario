/**
 * Vive en `@reddoc/core` (lógica de formularios de documentos que comparten el ERP y el POS).
 * Este archivo solo re-exporta para no cambiar los imports del ERP.
 */
export {
  GUARDADOS_EN_PARALELO,
  LineasEnCursoError,
  cambiosDeEstado,
  LineasDiferidas,
} from '@reddoc/core/formulario';
export type { LineaGroup, LineasDiferidasConfig, LineaGuardada } from '@reddoc/core/formulario';
