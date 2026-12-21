import type { ColumnDef, FilterField } from '@reddoc/core';
import type { ToolbarAction } from '@reddoc/feature-base';

export const PENDIENTE_FACTURAR_FILTERS_STORAGE_KEY = 'pendiente-facturar:filters:v3';

/**
 * Columnas del informe: identifican el documento (tipo, número, fecha, contacto) y la línea
 * (ítem), siguen con las unidades —lo que controla este informe— y cierran con los
 * montos.
 */
export const PENDIENTE_FACTURAR_COLUMNS: readonly ColumnDef[] = [
  {
    field: 'id',
    headerKey: 'entities.pendienteFacturar.columns.id',
    type: 'number',
    width: '70px',
    align: 'right',
  },
  {
    field: 'documento_tipo_nombre',
    headerKey: 'entities.pendienteFacturar.columns.documentoTipo',
    type: 'text',
    width: '150px',
  },
  {
    field: 'documento_numero',
    headerKey: 'entities.pendienteFacturar.columns.numero',
    type: 'text',
    width: '110px',
  },
  {
    field: 'documento_fecha',
    headerKey: 'entities.pendienteFacturar.columns.fecha',
    type: 'date',
    width: '110px',
  },
  {
    field: 'contacto_numero_identificacion',
    headerKey: 'entities.pendienteFacturar.columns.identificacion',
    type: 'text',
    width: '130px',
  },
  {
    field: 'contacto_nombre_corto',
    headerKey: 'entities.pendienteFacturar.columns.contacto',
    type: 'text',
  },
  {
    field: 'item_nombre',
    headerKey: 'entities.pendienteFacturar.columns.item',
    type: 'text',
  },
  {
    field: 'cantidad',
    headerKey: 'entities.pendienteFacturar.columns.cantidad',
    type: 'number',
    width: '90px',
    align: 'right',
  },
  {
    field: 'cantidad_afectada',
    headerKey: 'entities.pendienteFacturar.columns.cantidadAfectada',
    type: 'number',
    width: '110px',
    align: 'right',
  },
  {
    field: 'cantidad_pendiente',
    headerKey: 'entities.pendienteFacturar.columns.cantidadPendiente',
    type: 'number',
    width: '110px',
    align: 'right',
  },
  {
    field: 'precio',
    headerKey: 'entities.pendienteFacturar.columns.precio',
    type: 'currency',
    width: '130px',
    align: 'right',
  },
  {
    field: 'total',
    headerKey: 'entities.pendienteFacturar.columns.total',
    type: 'currency',
    width: '130px',
    align: 'right',
  },
];

/** Campos por los que se puede filtrar; todos están en la whitelist del backend. */
export const PENDIENTE_FACTURAR_FILTER_FIELDS: readonly FilterField[] = [
  {
    name: 'documento__numero',
    displayNameKey: 'entities.pendienteFacturar.columns.numero',
    type: 'number',
  },
  {
    name: 'documento__fecha',
    displayNameKey: 'entities.pendienteFacturar.columns.fecha',
    type: 'date',
  },
  {
    name: 'documento__contacto__numero_identificacion',
    displayNameKey: 'entities.pendienteFacturar.columns.identificacion',
    type: 'string',
  },
  {
    name: 'documento__contacto__nombre_corto',
    displayNameKey: 'entities.pendienteFacturar.columns.contacto',
    type: 'string',
  },
  {
    name: 'item__nombre',
    displayNameKey: 'entities.pendienteFacturar.columns.item',
    type: 'string',
  },
  {
    name: 'cantidad',
    displayNameKey: 'entities.pendienteFacturar.columns.cantidad',
    type: 'number',
  },
  {
    name: 'cantidad_afectada',
    displayNameKey: 'entities.pendienteFacturar.columns.cantidadAfectada',
    type: 'number',
  },
  {
    name: 'cantidad_pendiente',
    displayNameKey: 'entities.pendienteFacturar.columns.cantidadPendiente',
    type: 'number',
  },
];

/**
 * Acciones trailing del toolbar. Al ser un informe de solo lectura, el dropdown
 * "Acciones" solo ofrece descargar el Excel (sin nuevo/importar). Se mantiene el
 * grupo para seguir el estándar de los listados (ej. contacto).
 */
export const PENDIENTE_FACTURAR_TRAILING_ACTIONS: readonly ToolbarAction[] = [
  {
    id: 'actions',
    labelKey: 'common.actions.actions',
    iconClass: '',
    children: [
      { id: 'export-excel', labelKey: 'common.actions.exportExcel', iconClass: 'pi pi-file-excel' },
    ],
  },
];
