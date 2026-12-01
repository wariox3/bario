import type { ColumnDef, FilterField, SortSpec } from '@reddoc/core';
import type { RowAction, ToolbarAction } from '@reddoc/feature-base';

/** Segmentos de ruta de la sección, relativos al tenant. */
export const SEGURIDAD_GRUPOS_PATH = ['seguridad', 'grupos'] as const;

export const SEGURIDAD_GRUPOS_FILTERS_STORAGE_KEY = 'seguridad:grupos:filters:v1';
export const SEGURIDAD_GRUPOS_QUICK_SEARCH_FIELD = 'nombre';

/** Por nombre, que es el orden del modelo y el único dato del grupo. */
export const SEGURIDAD_GRUPOS_DEFAULT_SORT: readonly SortSpec[] = [
  { field: 'nombre', direction: 'asc' },
];

export const SEGURIDAD_GRUPOS_COLUMNS: readonly ColumnDef[] = [
  {
    field: 'id',
    headerKey: 'seguridad.grupos.columns.id',
    type: 'number',
    width: '70px',
    align: 'right',
  },
  { field: 'nombre', headerKey: 'seguridad.grupos.columns.nombre', type: 'text' },
];

export const SEGURIDAD_GRUPOS_FILTER_FIELDS: readonly FilterField[] = [
  { name: 'id', displayNameKey: 'seguridad.grupos.columns.id', type: 'number' },
  { name: 'nombre', displayNameKey: 'seguridad.grupos.columns.nombre', type: 'string' },
];

export const SEGURIDAD_GRUPOS_ROW_ACTIONS: readonly RowAction[] = [
  { id: 'edit', labelKey: 'common.actions.edit', iconClass: 'pi pi-pencil', inline: true },
  { id: 'view', labelKey: 'common.actions.view', iconClass: 'pi pi-eye', inline: true },
  { id: 'delete', labelKey: 'common.actions.delete', iconClass: 'pi pi-trash', severity: 'danger' },
];

export const SEGURIDAD_GRUPOS_PRIMARY_ACTION: ToolbarAction = {
  id: 'new',
  labelKey: 'common.actions.new',
  iconClass: 'pi pi-plus',
};
