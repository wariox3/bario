import {
  DOCUMENTO_CLASE_ID,
  DOCUMENT_TYPE_ID,
  type DocumentCapabilities,
  type DocumentEntityConfig,
} from '@reddoc/core';
import type { PosNavKey } from '../../layouts/workspace-layout/workspace-menu';
import {
  DOCUMENTOS_ORDEN_DEFAULT,
  DOCUMENTOS_ORDEN_PENDIENTES_PRIMERO,
  columnasDocumento,
  filtrosDocumento,
} from './documentos.constants';

/**
 * Un documento de la sección Documentos del POS.
 *
 * `config` es el mismo contrato que usa el ERP (`DocumentEntityConfig`, de
 * `@reddoc/core`), así el `ENTITY_DATA_GATEWAY` lista, elimina, imprime,
 * aprueba, anula y emite sin saber de qué app viene. Las `routes` son
 * relativas al tenant (`/t/<slug>/`).
 *
 * Estos cuatro documentos vivían en Venta del ERP; se gestionan desde el POS.
 */
export interface DocumentoPos {
  readonly config: DocumentEntityConfig;
  /** Título de la pantalla y entrada del sidebar (`layout.nav`). */
  readonly navKey: PosNavKey;
  /** Clave del dispositivo donde se recuerdan los filtros del listado. */
  readonly filtrosStorageKey: string;
}

/** Excel con las columnas de venta POS (el genérico trae las de nómina). */
const FORMATO_EXCEL_VENTA_POS = 100;

const ENDPOINT = '/api/general/documento';

/** Lo que se puede hacer con cualquiera de los cuatro. */
const CAPACIDADES: DocumentCapabilities = {
  canCreate: true,
  canEdit: true,
  canView: true,
  canDelete: true,
  canSelectRows: true,
  canExportExcel: true,
  canExportZip: false,
  canGenerate: false,
};

/** Un documento aprobado ya no se edita ni se elimina. */
const noAprobado = (row: { readonly estado_aprobado?: boolean }): boolean => !row.estado_aprobado;

function rutas(id: string): DocumentEntityConfig['routes'] {
  const base = `documentos/${id}`;
  return { list: base, new: `${base}/nuevo`, edit: `${base}/editar`, detail: `${base}/detalle` };
}

export const FACTURA_POS_ELECTRONICA: DocumentoPos = {
  navKey: 'facturaPosElectronica',
  filtrosStorageKey: 'pos:documentos:factura-pos-electronica:filtros:v1',
  config: {
    kind: 'document',
    id: 'factura-pos-electronica',
    displayNameKey: 'layout.nav.facturaPosElectronica',
    endpoint: ENDPOINT,
    documentTypeId: DOCUMENT_TYPE_ID.FACTURA_POS_ELECTRONICO,
    lotes: 'salida',
    formatoExcel: FORMATO_EXCEL_VENTA_POS,
    cabeceraConImpuestos: true,
    inventoryEffect: 'outflow',
    hasPagos: true,
    schemaVersion: 1,
    columns: columnasDocumento({ electronico: true }),
    filters: filtrosDocumento({ electronico: true }),
    defaultSort: DOCUMENTOS_ORDEN_DEFAULT,
    routes: rutas('factura-pos-electronica'),
    capabilities: { ...CAPACIDADES, canAnular: true },
    canEditRow: noAprobado,
    electronico: { resolucionParams: { venta: 'True' } },
  },
};

export const FACTURA_POS: DocumentoPos = {
  navKey: 'facturaPos',
  filtrosStorageKey: 'pos:documentos:factura-pos:filtros:v1',
  config: {
    kind: 'document',
    id: 'factura-pos',
    displayNameKey: 'layout.nav.facturaPos',
    endpoint: ENDPOINT,
    documentTypeId: DOCUMENT_TYPE_ID.FACTURA_POS,
    lotes: 'salida',
    formatoExcel: FORMATO_EXCEL_VENTA_POS,
    cabeceraConImpuestos: true,
    inventoryEffect: 'outflow',
    hasPagos: true,
    schemaVersion: 1,
    columns: columnasDocumento({ electronico: false }),
    filters: filtrosDocumento({ electronico: false }),
    defaultSort: DOCUMENTOS_ORDEN_DEFAULT,
    routes: rutas('factura-pos'),
    capabilities: { ...CAPACIDADES, canAnular: true },
    canEditRow: noAprobado,
  },
};

/**
 * Nota crédito de la factura POS electrónica: devuelve contra ella y se emite a
 * la DIAN. La referencia es obligatoria y solo a una POS electrónica (tipo 24).
 */
export const NOTA_AJUSTE_POS: DocumentoPos = {
  navKey: 'notaAjustePos',
  filtrosStorageKey: 'pos:documentos:nota-ajuste-pos:filtros:v1',
  config: {
    kind: 'document',
    id: 'nota-ajuste-pos',
    displayNameKey: 'layout.nav.notaAjustePos',
    endpoint: ENDPOINT,
    documentTypeId: DOCUMENT_TYPE_ID.NOTA_AJUSTE_POS,
    lotes: 'entrada',
    cabeceraConImpuestos: true,
    inventoryEffect: 'inflow',
    hasPagos: true,
    cargaLineasReferencia: true,
    cargaPagosReferencia: true,
    almacenGeneral: true,
    conceptoCorreccionClaseId: DOCUMENTO_CLASE_ID.NOTA_AJUSTE_POS,
    referencia: {
      documentoClaseId: DOCUMENTO_CLASE_ID.FACTURA_POS,
      requerida: true,
      documentoTipoId: DOCUMENT_TYPE_ID.FACTURA_POS_ELECTRONICO,
    },
    schemaVersion: 1,
    columns: columnasDocumento({ electronico: true }),
    filters: filtrosDocumento({ electronico: true }),
    defaultSort: DOCUMENTOS_ORDEN_PENDIENTES_PRIMERO,
    routes: rutas('nota-ajuste-pos'),
    capabilities: { ...CAPACIDADES, canCorregir: true },
    canEditRow: noAprobado,
    electronico: { resolucionParams: { venta: 'True' } },
  },
};

/**
 * Gemela de la nota de ajuste para la factura POS que la DIAN no tiene: devuelve
 * contra ella pero no se emite. Referencia obligatoria a una POS sin envío (27).
 */
export const DEVOLUCION_POS: DocumentoPos = {
  navKey: 'devolucionPos',
  filtrosStorageKey: 'pos:documentos:devolucion-pos:filtros:v1',
  config: {
    kind: 'document',
    id: 'devolucion-pos',
    displayNameKey: 'layout.nav.devolucionPos',
    endpoint: ENDPOINT,
    documentTypeId: DOCUMENT_TYPE_ID.DEVOLUCION_POS,
    lotes: 'entrada',
    cabeceraConImpuestos: true,
    inventoryEffect: 'inflow',
    hasPagos: true,
    cargaLineasReferencia: true,
    cargaPagosReferencia: true,
    almacenGeneral: true,
    referencia: {
      documentoClaseId: DOCUMENTO_CLASE_ID.FACTURA_POS,
      requerida: true,
      documentoTipoId: DOCUMENT_TYPE_ID.FACTURA_POS,
    },
    schemaVersion: 1,
    columns: columnasDocumento({ electronico: false }),
    filters: filtrosDocumento({ electronico: false }),
    defaultSort: DOCUMENTOS_ORDEN_PENDIENTES_PRIMERO,
    routes: rutas('devolucion-pos'),
    capabilities: { ...CAPACIDADES, canCorregir: true },
    canEditRow: noAprobado,
  },
};

/** En el orden del sidebar, el mismo que tenían en Venta del ERP. */
export const DOCUMENTOS_POS: readonly DocumentoPos[] = [
  FACTURA_POS_ELECTRONICA,
  FACTURA_POS,
  NOTA_AJUSTE_POS,
  DEVOLUCION_POS,
];

/**
 * El documento con que se devuelve una factura: la nota de ajuste POS para la
 * electrónica, la devolución POS para la que no se envía. Sale de la
 * `referencia` de cada nota, no de una tabla aparte. `null` si no hay ninguno
 * (las notas no se devuelven).
 */
export function documentoDeDevolucion(factura: DocumentEntityConfig): DocumentoPos | null {
  return (
    DOCUMENTOS_POS.find(
      (documento) => documento.config.referencia?.documentoTipoId === factura.documentTypeId,
    ) ?? null
  );
}

/** El documento de la sección con ese `documento_tipo`. */
export function documentoPorTipo(tipoId: number): DocumentoPos | null {
  return DOCUMENTOS_POS.find((documento) => documento.config.documentTypeId === tipoId) ?? null;
}
