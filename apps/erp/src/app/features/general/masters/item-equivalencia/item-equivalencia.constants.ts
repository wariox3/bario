import type { ColumnDef, FilterField } from '@reddoc/core';
import type { RowAction, ToolbarAction } from '@reddoc/feature-base';

/** Recurso del backend; de él cuelgan `lista/`, `excel/`, `importar/` e `importar-ejemplo/`. */
export const ITEM_EQUIVALENCIA_ENDPOINT = '/general/item-equivalencia/';

export const ITEM_EQUIVALENCIAS_FILTERS_STORAGE_KEY = 'item-equivalencias:filters:v1';

/**
 * Segmento de ruta del master, tal como lo declara `rutaItemEquivalencias()`.
 *
 * Sin módulo a propósito: el módulo lo pone `masterNav` con el que esté activo.
 */
export const ITEM_EQUIVALENCIA_SEGMENT = 'item-equivalencias';

/** El selector de proveedor solo ofrece contactos marcados como proveedor. */
export const PROVEEDOR_PARAMS = { proveedor: 'True' } as const;

export const ITEM_EQUIVALENCIAS_COLUMNS: readonly ColumnDef[] = [
  {
    field: 'id',
    headerKey: 'entities.itemEquivalencia.columns.id',
    type: 'number',
    width: '70px',
    align: 'right',
  },
  {
    field: 'contacto_numero_identificacion',
    headerKey: 'entities.itemEquivalencia.columns.nit',
    type: 'text',
    width: '140px',
  },
  {
    field: 'contacto_nombre_corto',
    headerKey: 'entities.itemEquivalencia.columns.proveedor',
    type: 'text',
  },
  {
    field: 'codigo',
    headerKey: 'entities.itemEquivalencia.columns.codigo',
    type: 'text',
    width: '160px',
  },
  {
    field: 'descripcion',
    headerKey: 'entities.itemEquivalencia.columns.descripcion',
    type: 'text',
  },
  {
    field: 'item_codigo',
    headerKey: 'entities.itemEquivalencia.columns.itemCodigo',
    type: 'text',
    width: '120px',
  },
  {
    field: 'item_nombre',
    headerKey: 'entities.itemEquivalencia.columns.item',
    type: 'text',
  },
];

/** Solo campos que el backend declara en `campos_filtrables`. */
export const ITEM_EQUIVALENCIAS_FILTER_FIELDS: readonly FilterField[] = [
  { name: 'id', displayNameKey: 'entities.itemEquivalencia.columns.id', type: 'number' },
  {
    name: 'contacto__numero_identificacion',
    displayNameKey: 'entities.itemEquivalencia.columns.nit',
    type: 'string',
  },
  {
    name: 'contacto__nombre_corto',
    displayNameKey: 'entities.itemEquivalencia.columns.proveedor',
    type: 'string',
  },
  { name: 'codigo', displayNameKey: 'entities.itemEquivalencia.columns.codigo', type: 'string' },
  {
    name: 'item__codigo',
    displayNameKey: 'entities.itemEquivalencia.columns.itemCodigo',
    type: 'string',
  },
  {
    name: 'item__nombre',
    displayNameKey: 'entities.itemEquivalencia.columns.item',
    type: 'string',
  },
];

export const ITEM_EQUIVALENCIAS_ROW_ACTIONS: readonly RowAction[] = [
  { id: 'edit', labelKey: 'common.actions.edit', iconClass: 'pi pi-pencil', inline: true },
  { id: 'view', labelKey: 'common.actions.view', iconClass: 'pi pi-eye', inline: true },
  { id: 'delete', labelKey: 'common.actions.delete', iconClass: 'pi pi-trash', severity: 'danger' },
];

export const ITEM_EQUIVALENCIAS_PRIMARY_ACTION: ToolbarAction = {
  id: 'new',
  labelKey: 'common.actions.new',
  iconClass: 'pi pi-plus',
};

export const ITEM_EQUIVALENCIAS_TRAILING_ACTIONS: readonly ToolbarAction[] = [
  {
    id: 'actions',
    labelKey: 'common.actions.actions',
    iconClass: '',
    children: [
      { id: 'import', labelKey: 'common.actions.import', iconClass: 'pi pi-upload' },
      { id: 'export-excel', labelKey: 'common.actions.exportExcel', iconClass: 'pi pi-file-excel' },
    ],
  },
];
