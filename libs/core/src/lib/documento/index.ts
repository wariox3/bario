export type {
  DocumentoListRowBase,
  DocumentoEstados,
  DocumentoReadBase,
  DocumentoPayloadBase,
  DocumentoDetalleReadBase,
  DocumentoDetallePayloadBase,
  DocumentoDetalleImpuestoRead,
  DocumentoImpuestoAgrupadoRead,
  DocumentoTotalesRead,
} from './documento.types';
export { impuestosAgrupadosToResumen } from './documento-impuestos';
export {
  lineasDesdeCabecera,
  cantidadDesdeCabecera,
  sumarCantidades,
  cuentasDesdeCabecera,
  resumenDesdeCabecera,
} from './documento-resumen';
export type { CuentasCabecera } from './documento-resumen';
export type {
  EntityKind,
  InventoryEffect,
  DocumentCapabilities,
  DocumentElectronicoConfig,
  EditableRowContext,
  EntityRoutes,
  DocumentEntityConfig,
  EntityConfig,
} from './entity-config.types';
export type { ModuleConfig } from './module-config.types';
export {
  DOCUMENT_TYPE_ID,
  DOCUMENTO_CLASE_ID,
  DOCUMENTO_DETALLE_DETALLE_MAX,
} from './document-types.constants';
export type { DocumentTypeId, DocumentTypeKey } from './document-types.constants';
export { ENTITY_DATA_GATEWAY } from './entity-data-gateway';
export type { EntityDataGateway } from './entity-data-gateway';
export { HttpEntityDataGateway } from './http-entity-data-gateway.service';
export { documentoContactoToOption } from './documento-contacto';
export type { DocumentoContactoRead } from './documento-contacto';
export { DocumentoDetalleService } from './documento-detalle.service';

// Líneas comerciales (ítem · cantidad · precio · impuestos): factura, notas, POS…
export type {
  ComercialDetalleRead,
  ComercialDetallePayload,
} from './comercial/comercial-documento-detalle.model';
export type { ComercialDetalleFormRawValue } from './comercial/comercial-documento-detalle.types';
export {
  lineBruto,
  lineDescuento,
  lineBase,
  lineImpuesto,
  lineNeto,
  recomputeImpuestosLinea,
  precioUnitarioConImpuestos,
  precioUnitarioSinImpuestos,
  toLineaCalculo,
  tasasDelItem,
  comercialDetalleToFormValue,
  lineaReferenciaToFormValue,
  comercialDetalleToPayload,
} from './comercial/comercial-documento-detalle.mapper';
export { precioListaDeContacto } from './comercial/precio-lista-contacto';

// Pagos de documento (`documento-pago`): recurso aparte del documento.
export type { PagoRead, PagoPayload, PagoFormRawValue } from './pagos/pago.model';
export { pagoReadToFormValue, recortarPagos } from './pagos/pago.mapper';
export type { PagoCalculable, ResumenPagos } from './pagos/pago.calculo';
export { calcularPagos } from './pagos/pago.calculo';
export {
  CUENTA_BANCO_ENDPOINT,
  CUENTA_BANCO_TIPO_CAJA,
  DOCUMENTO_PAGO_ENDPOINT,
} from './pagos/pago.constants';
export { DocumentoPagoService } from './pagos/pago.service';

// Qué acciones admite un documento según sus banderas (aprobar, desaprobar, anular…).
export { capacidadesDocumento, CAPACIDADES_DOCUMENTO_VACIAS } from './estado/documento.estado';
export type { CapacidadesDocumento } from './estado/documento.estado';
export { DIAN_DOCUMENT_URL } from './dian-document-url';

// Cabecera de la familia POS (factura POS 27 y POS electrónica 24).
export type {
  PosDocumentoRead,
  PosDocumentoPayload,
  PosDocumentoValores,
} from './pos/pos-documento.model';
export { posDocumentoToFormValue, posDocumentoToPayload } from './pos/pos-documento.mapper';

// Qué se imprime desde un listado (selección / filtros / umbral), ERP y POS.
export { alcanceImpresion, UMBRAL_CONFIRMACION_IMPRESION } from './impresion/alcance-impresion';
export type { AlcanceImpresion } from './impresion/alcance-impresion';

// Lotes de una línea (ítems que `maneja_lote`): tipos y reglas, sin UI.
export type {
  DetalleLoteRead,
  DetalleLotePayload,
  EstadoLotes,
  LoteLinea,
  ExistenciaLoteDisponible,
  LoteOpcion,
  LotePendiente,
  ModoLotes,
} from './lote/lote.model';
export {
  estadoLotes,
  lotesConCantidad,
  lotesDelPayload,
  lotesDesdeRead,
  lotesToPayload,
  lotesSugeridos,
  normalizarCodigoLote,
  repartirFefo,
  sumaLotes,
} from './lote/lote.mapper';
export { LoteService } from './lote/lote.service';

// Emisión electrónica (DIAN): emitir, corregir la cabecera y leer los errores.
export {
  clasificarEmision,
  DocumentoElectronicoEmisionService,
  DocumentoElectronicoErrorService,
  RUTAS_EMISION_GENERAL,
} from './electronico';
export type {
  DocumentoElectronicoError,
  DocumentoPorEmitir,
  EmitirResultado,
  ResultadoEmision,
  RutasEmision,
} from './electronico';
export { vencimientoAnteriorAFecha } from './vencimiento.validators';
export { extractDocumentoId } from './extract-documento-id';
