import type { ColumnDef, FilterCondition, FilterField } from '@reddoc/core';
import type { RowAction, ToolbarAction } from '@reddoc/feature-base';

/**
 * `v2`: los filtros guardados con `v1` usaban los nombres del serializer
 * (`contrato_nombre`, `concepto_nombre`, `valor`), que el `lista/` rechaza con 400.
 */
export const ADICIONALES_FILTERS_STORAGE_KEY = 'adicionales:filters:v2';

/**
 * El listado solo muestra los adicionales **permanentes** (los del contrato, que
 * se pagan en cada nómina). Los no permanentes pertenecen a una programación y se
 * gestionan desde su pestaña. Espejo del `permanente: true` del legacy. Va antes
 * de los filtros del usuario y nunca se pinta como píldora.
 */
export const ADICIONALES_BASE_FILTERS: readonly FilterCondition[] = [
  { field: 'permanente', operator: 'eq', value: true },
];

export const ADICIONALES_QUICK_SEARCH_FIELD = 'contrato__contacto__nombre_corto';

/** Segmentos de ruta del listado, relativos al tenant. */
export const ADICIONAL_LIST_PATH = ['humano', 'adicionales'] as const;

/** Endpoint del selector de concepto (búsqueda por `nombre__icontains`). */
export const CONCEPTO_ENDPOINT = '/humano/concepto/seleccionar/';

/**
 * El catálogo de conceptos sirve a varias pantallas de nómina; acá solo valen los
 * que se pueden registrar como adicional.
 */
export const CONCEPTO_PARAMS: Record<string, string> = { adicional: 'True' };

export const ADICIONALES_COLUMNS: readonly ColumnDef[] = [
  // Los identificadores van primero: dos adicionales del mismo empleado y
  // concepto se ven idénticos en la lista y son lo único que los separa.
  {
    field: 'id',
    headerKey: 'entities.adicional.columns.id',
    type: 'number',
    width: '70px',
    align: 'right',
  },
  {
    field: 'contrato_contacto_id',
    headerKey: 'entities.adicional.columns.codigo',
    type: 'number',
    width: '80px',
    align: 'right',
  },
  {
    field: 'contrato_contacto_numero_identificacion',
    headerKey: 'entities.adicional.columns.identificacion',
    type: 'text',
    width: '130px',
  },
  {
    field: 'contrato_nombre',
    headerKey: 'entities.adicional.columns.nombre',
    type: 'text',
  },
  {
    field: 'contrato',
    headerKey: 'entities.adicional.columns.contratoId',
    type: 'number',
    width: '75px',
    align: 'right',
  },
  {
    field: 'concepto',
    headerKey: 'entities.adicional.columns.conceptoId',
    type: 'number',
    width: '75px',
    align: 'right',
  },
  {
    field: 'valor',
    headerKey: 'entities.adicional.columns.valor',
    type: 'currency',
    align: 'right',
  },
  {
    field: 'detalle',
    headerKey: 'entities.adicional.columns.detalle',
    type: 'text',
  },
  {
    field: 'aplica_dia_laborado',
    headerKey: 'entities.adicional.columns.aplicaDiaLaborado',
    type: 'boolean',
    width: '60px',
    align: 'center',
  },
  {
    field: 'inactivo',
    headerKey: 'entities.adicional.columns.inactivo',
    type: 'boolean',
    // Un adicional inactivo no se liquida: el «sí» de esta columna es una
    // condición adversa, no un estado deseable.
    booleanTone: 'negative',
    width: '60px',
    align: 'center',
  },
];

/**
 * La `propiedad` va como ruta ORM y tiene que estar en `campos_filtrables` del
 * backend: los nombres del serializer (`contrato_nombre`) dan 400. `valor` no
 * está declarado y por eso no se ofrece.
 */
export const ADICIONALES_FILTER_FIELDS: readonly FilterField[] = [
  {
    name: 'contrato__contacto__nombre_corto',
    displayNameKey: 'entities.adicional.columns.nombre',
    type: 'string',
  },
  {
    name: 'contrato__contacto__numero_identificacion',
    displayNameKey: 'entities.adicional.columns.identificacion',
    type: 'string',
  },
  {
    name: 'concepto__nombre',
    displayNameKey: 'entities.adicional.columns.concepto',
    type: 'string',
  },
  { name: 'inactivo', displayNameKey: 'entities.adicional.columns.inactivo', type: 'boolean' },
];

export const ADICIONALES_ROW_ACTIONS: readonly RowAction[] = [
  { id: 'edit', labelKey: 'common.actions.edit', iconClass: 'pi pi-pencil', inline: true },
  { id: 'view', labelKey: 'common.actions.view', iconClass: 'pi pi-eye', inline: true },
  { id: 'delete', labelKey: 'common.actions.delete', iconClass: 'pi pi-trash', severity: 'danger' },
];

export const ADICIONALES_PRIMARY_ACTION: ToolbarAction = {
  id: 'new',
  labelKey: 'common.actions.new',
  iconClass: 'pi pi-plus',
};

export const ADICIONALES_TRAILING_ACTIONS: readonly ToolbarAction[] = [
  {
    id: 'actions',
    labelKey: 'common.actions.actions',
    iconClass: '',
    children: [
      { id: 'export-excel', labelKey: 'common.actions.exportExcel', iconClass: 'pi pi-file-excel' },
    ],
  },
];
