// La contabilización de un documento vive en `@reddoc/feature-documentos` (la
// comparten la ficha del ERP, la del POS y la utilidad Contabilizar del ERP).
export {
  MOVIMIENTO_ENDPOINT,
  MOVIMIENTO_SERIALIZADOR,
  DocumentoContabilizacionService,
  parseContabilizarError,
  type Movimiento,
  type ContabilizarError,
} from '@reddoc/feature-documentos';
