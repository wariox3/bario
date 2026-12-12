import type { EmitirDocumentoElectronicoConfig } from '@erp/core/documento-electronico';
import {
  COLUMNS,
  FILTERS_STORAGE_KEY,
  FILTER_FIELDS,
  RUTAS,
} from './documento-electronico.constants';

/**
 * Compra → Documento electrónico: los documentos electrónicos de compra por
 * emitir. Con Descartar, que saca el documento del ciclo para siempre.
 */
export const DOCUMENTO_ELECTRONICO_CONFIG: EmitirDocumentoElectronicoConfig = {
  baseFilters: [],
  rutas: RUTAS,
  columns: COLUMNS,
  filterFields: FILTER_FIELDS,
  storageKey: FILTERS_STORAGE_KEY,
  descartable: true,
  textos: (t) => t.entities.documentoElectronico,
};
