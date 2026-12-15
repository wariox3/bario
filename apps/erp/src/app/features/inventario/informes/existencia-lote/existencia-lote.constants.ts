import type { ColumnDef, FilterField } from '@reddoc/core';
import type { RowAction, ToolbarAction } from '@reddoc/feature-base';

export const EXISTENCIA_LOTE_FILTERS_STORAGE_KEY = 'existencia-lote:filters:v1';

/** Id de la acción de fila que abre el diálogo de corregir fechas. */
export const CORREGIR_FECHAS_ACTION = 'corregir-fechas';

/**
 * Columnas del informe: el ítem, el almacén, el lote con sus fechas y los tres
 * saldos. Van **planas**, como llegan en el JSON.
 *
 * **La tabla no ordena**: el Excel sale sin `ordenamientos` (ver
 * `InventarioInformeService`), y pantalla y archivo saldrían en órdenes distintos. El orden lo fija el backend: primero
 * lo que vence antes.
 */
export const EXISTENCIA_LOTE_COLUMNS: readonly ColumnDef[] = [
  {
    field: 'id',
    headerKey: 'entities.existenciaLote.columns.id',
    type: 'number',
    width: '70px',
    align: 'right',
  },
  {
    field: 'item_codigo',
    headerKey: 'entities.existenciaLote.columns.codigo',
    type: 'text',
    width: '140px',
  },
  { field: 'item_nombre', headerKey: 'entities.existenciaLote.columns.item', type: 'text' },
  {
    field: 'item_referencia',
    headerKey: 'entities.existenciaLote.columns.referencia',
    type: 'text',
  },
  { field: 'almacen_nombre', headerKey: 'entities.existenciaLote.columns.almacen', type: 'text' },
  {
    field: 'lote',
    headerKey: 'entities.existenciaLote.columns.lote',
    type: 'text',
    width: '140px',
  },
  {
    field: 'fecha_vence',
    headerKey: 'entities.existenciaLote.columns.fechaVence',
    type: 'date',
    width: '110px',
  },
  {
    field: 'fecha_fabricacion',
    headerKey: 'entities.existenciaLote.columns.fechaFabricacion',
    type: 'date',
    width: '110px',
  },
  {
    field: 'existencia',
    headerKey: 'entities.existenciaLote.columns.existencia',
    type: 'number',
    width: '110px',
    align: 'right',
  },
  {
    field: 'remision',
    headerKey: 'entities.existenciaLote.columns.remision',
    type: 'number',
    width: '110px',
    align: 'right',
  },
  {
    field: 'disponible',
    headerKey: 'entities.existenciaLote.columns.disponible',
    type: 'number',
    width: '110px',
    align: 'right',
  },
];

/**
 * Campos filtrables, todos declarados en `campos_filtrables` del backend. El
 * informe trae también los lotes agotados: para ver solo lo que hay, se filtra
 * `existencia` mayor que cero; para lo próximo a vencer, `fecha_vence`.
 */
export const EXISTENCIA_LOTE_FILTER_FIELDS: readonly FilterField[] = [
  {
    name: 'item__nombre',
    displayNameKey: 'entities.existenciaLote.columns.item',
    type: 'string',
  },
  {
    name: 'item__codigo',
    displayNameKey: 'entities.existenciaLote.columns.codigo',
    type: 'string',
  },
  {
    name: 'almacen__nombre',
    displayNameKey: 'entities.existenciaLote.columns.almacen',
    type: 'string',
  },
  { name: 'lote', displayNameKey: 'entities.existenciaLote.columns.lote', type: 'string' },
  {
    name: 'fecha_vence',
    displayNameKey: 'entities.existenciaLote.columns.fechaVence',
    type: 'date',
  },
  {
    name: 'fecha_fabricacion',
    displayNameKey: 'entities.existenciaLote.columns.fechaFabricacion',
    type: 'date',
  },
  {
    name: 'existencia',
    displayNameKey: 'entities.existenciaLote.columns.existencia',
    type: 'number',
  },
  {
    name: 'disponible',
    displayNameKey: 'entities.existenciaLote.columns.disponible',
    type: 'number',
  },
];

/** Única acción de fila: corregir las fechas del lote (aplica a todos sus almacenes). */
export const EXISTENCIA_LOTE_ROW_ACTIONS: readonly RowAction[] = [
  {
    id: CORREGIR_FECHAS_ACTION,
    labelKey: 'entities.existenciaLote.corregirFechas.action',
    iconClass: 'pi pi-calendar',
  },
];

/** El dropdown "Acciones" solo ofrece descargar el Excel. */
export const EXISTENCIA_LOTE_TRAILING_ACTIONS: readonly ToolbarAction[] = [
  {
    id: 'actions',
    labelKey: 'common.actions.actions',
    iconClass: '',
    children: [
      { id: 'export-excel', labelKey: 'common.actions.exportExcel', iconClass: 'pi pi-file-excel' },
    ],
  },
];
