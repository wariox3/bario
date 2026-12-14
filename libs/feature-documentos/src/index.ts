/**
 * Piezas de la ficha de un documento transaccional, compartidas por el ERP y el
 * POS. Componentes tontos de solo lectura: reciben los datos ya mapeados y los
 * pintan. Sin HTTP y sin config de documento.
 *
 * Además, las piezas del **formulario** de un documento (pagos editables, lotes de
 * una línea, selector de impuestos, autocompletar de ítem…), con su lógica en
 * `@reddoc/core/formulario`.
 *
 * Cada app suma `fichaDocumento` y `formularioDocumento` a su diccionario
 * (`@reddoc/feature-documentos/i18n`).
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

// Piezas del formulario de un documento.
export { DocumentoPagosComponent } from './lib/formulario/pagos/documento-pagos.component';
export { LotesLineaBotonComponent } from './lib/formulario/lotes/lotes-linea-boton.component';
export { LotesLineaDialogComponent } from './lib/formulario/lotes/lotes-linea-dialog.component';
export { ErpImpuestoSelectComponent } from './lib/formulario/impuesto-select/impuesto-select.component';
export {
  IMPUESTO_SELECCIONAR_ENDPOINT,
  tasaFromImpuestoOption,
  type ImpuestoSeleccionarOption,
} from './lib/formulario/impuesto-select/impuesto-seleccionar.types';
export { ErpItemAutocompleteComponent } from './lib/formulario/item-autocomplete/item-autocomplete.component';
export { CambiosSinGuardarComponent } from './lib/formulario/cambios-sin-guardar/cambios-sin-guardar.component';
export { MasInformacionComponent } from './lib/formulario/mas-informacion/mas-informacion.component';
export { VencimientoHintComponent } from './lib/formulario/vencimiento-hint/vencimiento-hint.component';
export { ErpDocumentoReferenciaSelectComponent } from './lib/formulario/documento-referencia-select/documento-referencia-select.component';
export {
  DocumentoReferenciaService,
  type DocumentoReferenciaApi,
} from './lib/formulario/documento-referencia-select/documento-referencia.service';

// Diálogos de la ficha: archivos adjuntos y corrección contable.
export { ArchivosDialogComponent } from './lib/archivos/archivos-dialog.component';
export { ARCHIVO_TIPO, ArchivoService } from './lib/archivos/archivo.service';
export type { Archivo, ArchivoOwner } from './lib/archivos/archivo.types';
export { CorregirDocumentoDialogComponent } from './lib/corregir/corregir-documento-dialog.component';
export { ContabilidadDialogComponent } from './lib/contabilidad/contabilidad-dialog.component';
export {
  MOVIMIENTO_ENDPOINT,
  MOVIMIENTO_SERIALIZADOR,
  type Movimiento,
} from './lib/contabilidad/movimiento-contable.model';
export { DocumentoContabilizacionService } from './lib/contabilidad/documento-contabilizacion.service';
export {
  parseContabilizarError,
  type ContabilizarError,
} from './lib/contabilidad/contabilizar-error';
