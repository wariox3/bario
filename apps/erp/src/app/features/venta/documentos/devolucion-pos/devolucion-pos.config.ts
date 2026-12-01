import { DOCUMENTO_CLASE_ID } from '@reddoc/core';
import { DOCUMENT_TYPE_ID, type DocumentEntityConfig } from '@erp/core/module-config';
import { DEVOLUCION_POS_COLUMNS, DEVOLUCION_POS_FILTERS } from './devolucion-pos.constants';

/**
 * Configuración declarativa de **Devolución POS** (`documento_tipo_id = 37`).
 *
 * Es la gemela de la nota de ajuste POS para la factura POS que la DIAN no tiene:
 * devuelve contra ella (operación −1, inventario +1) pero **no** se emite. Vive en
 * la familia de notas de venta (`documentos/_shared/nota/`) y se diferencia de la
 * nota de ajuste POS en:
 *
 * - Sin `electronico` ni concepto de corrección: es una devolución interna.
 * - Referencia **obligatoria** a una factura POS sin envío (tipo 27): la clase 105
 *   junta esa y la POS electrónica (24), que se corrige con nota de ajuste POS. El
 *   backend aceptaría también una 24 aún sin enviar, pero el selector solo ofrece
 *   la 27 para que cada factura tenga su documento de corrección.
 *
 * `routes` son relativas al módulo; el `BaseDocumentListComponent` les prepende
 * `/t/<slug>/venta/` al navegar.
 */
export const DEVOLUCION_POS_CONFIG: DocumentEntityConfig = {
  kind: 'document',
  id: 'devolucion-pos',
  displayNameKey: 'entities.devolucionPos.name',
  endpoint: '/api/general/documento',
  documentTypeId: DOCUMENT_TYPE_ID.DEVOLUCION_POS,
  // Devolución: la mercancía vuelve a entrar con su lote. Las líneas copiadas de
  // la factura traen sus lotes; sin línea afectada el backend deja el lote libre.
  lotes: 'entrada',
  // La cabecera llega de `documento/<id>/detalle/`, con los impuestos agrupados.
  cabeceraConImpuestos: true,
  inventoryEffect: 'inflow',
  // Se reintegra en el acto, como la nota crédito: pestaña de pagos.
  hasPagos: true,
  // Arranca igual a la factura POS que devuelve: el form carga sus líneas con un botón.
  cargaLineasReferencia: true,
  // …y sus pagos, recortados al total: se devuelve por el mismo medio con que se cobró.
  cargaPagosReferencia: true,
  almacenGeneral: true,
  referencia: {
    documentoClaseId: DOCUMENTO_CLASE_ID.FACTURA_POS,
    requerida: true,
    documentoTipoId: DOCUMENT_TYPE_ID.FACTURA_POS,
  },
  schemaVersion: 1,
  columns: DEVOLUCION_POS_COLUMNS,
  filters: DEVOLUCION_POS_FILTERS,
  defaultSort: [
    { field: 'estado_aprobado', direction: 'asc' },
    { field: 'fecha', direction: 'desc' },
    { field: 'numero', direction: 'desc' },
    { field: 'id', direction: 'desc' },
  ],
  routes: {
    list: 'devolucion-pos/list',
    new: 'devolucion-pos/nuevo',
    edit: 'devolucion-pos/editar',
    detail: 'devolucion-pos/detalle',
  },
  capabilities: {
    canCreate: true,
    canEdit: true,
    canView: true,
    canDelete: true,
    canSelectRows: true,
    canExportExcel: true,
    canExportZip: false,
    canGenerate: false,
    canCorregir: true,
  },
  // Un documento aprobado ya no se edita. Regla única consumida por la lista,
  // el detalle y el resolver de la ruta de edición.
  canEditRow: (row) => !row.estado_aprobado,
  extraActionIds: ['imprimir', 'imprimir-zip', 'export-excel'],
};
