import type { ColumnDef, FilterField, SortSpec } from '@reddoc/core';
import type { RowAction, ToolbarAction } from '@reddoc/feature-base';

/**
 * Columnas, filtros y acciones de los listados de documentos del POS.
 *
 * Mismo set que tenían estos documentos en el ERP (`buildPosColumns` /
 * `buildNotaColumns`): todos son comerciales y comparten la fila canónica de
 * `general/documento/lista/`. Lo único que varía entre ellos es la columna y el
 * filtro `estado_electronico`, que solo aplica a los que se emiten a la DIAN.
 */

const COL = 'documentos.columns';
const FIL = 'documentos.filtros';

/** La búsqueda rápida busca por nombre del cliente. */
export const DOCUMENTOS_BUSQUEDA_CAMPO = 'contacto__nombre_corto';

/** Más recientes primero; los documentos que no declaran otro orden. */
export const DOCUMENTOS_ORDEN_DEFAULT: readonly SortSpec[] = [
  { field: 'fecha', direction: 'desc' },
  { field: 'numero', direction: 'desc' },
  { field: 'id', direction: 'desc' },
];

/** Notas y devoluciones: primero las que faltan por aprobar, como en el ERP. */
export const DOCUMENTOS_ORDEN_PENDIENTES_PRIMERO: readonly SortSpec[] = [
  { field: 'estado_aprobado', direction: 'asc' },
  ...DOCUMENTOS_ORDEN_DEFAULT,
];

/** Opciones de {@link columnasDocumento} y {@link filtrosDocumento}. */
export interface OpcionesListado {
  /** Suma `estado_electronico`: el documento se emite a la DIAN. */
  readonly electronico: boolean;
}

export function columnasDocumento({ electronico }: OpcionesListado): readonly ColumnDef[] {
  return [
    { field: 'id', headerKey: `${COL}.id`, type: 'number', width: '80px', align: 'right' },
    { field: 'numero', headerKey: `${COL}.numero`, type: 'text', width: '130px' },
    { field: 'fecha', headerKey: `${COL}.fecha`, type: 'date', width: '110px' },
    {
      field: 'contacto_numero_identificacion',
      headerKey: `${COL}.identificacion`,
      type: 'text',
      width: '140px',
    },
    { field: 'contacto_nombre_corto', headerKey: `${COL}.contacto`, type: 'text' },
    {
      field: 'subtotal',
      headerKey: `${COL}.subtotal`,
      type: 'currency',
      width: '130px',
      align: 'right',
    },
    {
      field: 'impuesto',
      headerKey: `${COL}.impuesto`,
      type: 'currency',
      width: '120px',
      align: 'right',
    },
    { field: 'total', headerKey: `${COL}.total`, type: 'currency', width: '140px', align: 'right' },
    estado('estado_aprobado', 'aprobado'),
    estado('estado_anulado', 'anulado'),
    estado('estado_contabilizado', 'contabilizado'),
    ...(electronico ? [estado('estado_electronico', 'electronico')] : []),
  ];
}

/**
 * Filtros del usuario. El del tipo de documento no va acá: lo pone el gateway
 * desde `documentTypeId`. Los estados usan el nombre completo, no la cabecera
 * abreviada de la columna, que en el modal sería ambigua.
 */
export function filtrosDocumento({ electronico }: OpcionesListado): readonly FilterField[] {
  return [
    { name: 'numero', displayNameKey: `${COL}.numero`, type: 'number' },
    { name: 'fecha', displayNameKey: `${COL}.fecha`, type: 'date' },
    {
      name: 'contacto__numero_identificacion',
      displayNameKey: `${COL}.identificacion`,
      type: 'string',
    },
    { name: 'contacto__nombre_corto', displayNameKey: `${COL}.contacto`, type: 'string' },
    { name: 'estado_aprobado', displayNameKey: `${FIL}.aprobado`, type: 'boolean' },
    { name: 'estado_anulado', displayNameKey: `${FIL}.anulado`, type: 'boolean' },
    ...(electronico
      ? [
          {
            name: 'estado_electronico',
            displayNameKey: `${FIL}.electronico`,
            type: 'boolean' as const,
          },
        ]
      : []),
    { name: 'estado_contabilizado', displayNameKey: `${FIL}.contabilizado`, type: 'boolean' },
  ];
}

function estado(field: string, clave: string): ColumnDef {
  return { field, headerKey: `${COL}.${clave}`, type: 'boolean', width: '70px', align: 'center' };
}

/** Dropdown "Acciones" del toolbar: imprimir lo que se ve y exportarlo. */
export const DOCUMENTOS_ACCIONES_TOOLBAR: readonly ToolbarAction[] = [
  {
    id: 'actions',
    labelKey: 'common.actions.actions',
    iconClass: '',
    children: [
      {
        id: 'imprimir-lista',
        labelKey: 'documentos.acciones.imprimirLista',
        iconClass: 'pi pi-print',
      },
      {
        id: 'imprimir-zip',
        labelKey: 'documentos.acciones.imprimirZip',
        iconClass: 'pi pi-box',
      },
      { id: 'export-excel', labelKey: 'common.actions.exportExcel', iconClass: 'pi pi-file-excel' },
    ],
  },
];

/** Botón destacado «Nuevo» del toolbar, como en el ERP. */
export const ACCION_NUEVO: ToolbarAction = {
  id: 'nuevo',
  labelKey: 'common.actions.new',
  iconClass: 'pi pi-plus',
};

export const ACCION_EDITAR: RowAction = {
  id: 'editar',
  labelKey: 'common.actions.edit',
  iconClass: 'pi pi-pencil',
  inline: true,
};

export const ACCION_VER: RowAction = {
  id: 'ver',
  labelKey: 'common.actions.view',
  iconClass: 'pi pi-eye',
  inline: true,
};

export const ACCION_IMPRIMIR: RowAction = {
  id: 'imprimir',
  labelKey: 'documentos.acciones.imprimir',
  iconClass: 'pi pi-print',
  inline: true,
};

export const ACCION_ELIMINAR: RowAction = {
  id: 'eliminar',
  labelKey: 'common.actions.delete',
  iconClass: 'pi pi-trash',
  severity: 'danger',
};

/**
 * Código DIAN del método de pago «Instrumento no definido»: el que sugiere el
 * formulario de una factura en alta. Se busca por código, no por posición: el
 * catálogo no llega en ese orden.
 */
export const METODO_PAGO_NO_DEFINIDO = '1';
