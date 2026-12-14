/**
 * Piezas de la ficha de un documento transaccional, compartidas por el ERP y el
 * POS. Componentes tontos de solo lectura: reciben los datos ya mapeados y los
 * pintan. Sin HTTP y sin config de documento.
 *
 * Cada app suma `fichaDocumento` a su diccionario (`@reddoc/feature-documentos/i18n`).
 */
export { ComercialDocumentoLineasTableComponent } from './lib/lineas/comercial-documento-lineas-table.component';
export { LotesLineaResumenComponent } from './lib/lineas/lotes-linea-resumen.component';
export {
  ComercialDocumentoResumenComponent,
  type ResumenCuentasDocumento,
} from './lib/resumen/comercial-documento-resumen.component';
export { DocumentoPagosTableComponent } from './lib/pagos/documento-pagos-table.component';
export { DocumentEstadosComponent } from './lib/estados/document-estados.component';
export {
  deriveEstadoBadges,
  type EstadoBadge,
  type EstadoLabels,
  type EstadoSeverity,
} from './lib/estados/document-estados.utils';

// Menú "Electrónico" (emitir a la DIAN, corregir la cabecera, información). El
// botón lo pone la ficha en su botonera y abre el menú con `toggle($event)`.
export { DocumentoElectronicoMenuComponent } from './lib/electronico/components/documento-electronico-menu/documento-electronico-menu.component';
