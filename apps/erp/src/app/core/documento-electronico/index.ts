// Lo que comparte la ficha (emitir, errores, resultado) vive en `@reddoc/core`:
// el POS también emite. Acá queda la pantalla de emisión por lotes.
export {
  clasificarEmision,
  DocumentoElectronicoEmisionService,
  DocumentoElectronicoErrorService,
  type DocumentoElectronicoError,
  type EmitirResultado,
  type ResultadoEmision,
} from '@reddoc/core';
export type {
  DocumentoPorEmitir,
  DocumentoPorEmitirFila,
  EmisionElectronicaTextos,
  EmitirDocumentoElectronicoConfig,
  EstadoElectronico,
  RutasEmision,
} from './emision-electronica.types';
export {
  ESTADO_ELECTRONICO_COLUMN,
  VER_ERROR_ACTION_ID,
  aFilaPorEmitir,
  esSeleccionable,
  esperaRespuesta,
  resolverEstadoElectronico,
  resolverResolucionEtiqueta,
} from './estado-electronico';
