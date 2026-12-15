import type { ColumnDef } from '@reddoc/core';

/**
 * Columnas del libro contable **de un documento**, en el orden del ERP anterior:
 * identificación del movimiento, a quién y a qué se imputó, y los valores.
 *
 * Es la misma lectura que la consulta de movimientos, menos el **número**: acá
 * todas las filas pertenecen al documento abierto, así que repetir su
 * consecutivo en cada línea no informa nada. Las etiquetas reusan las claves
 * de esa consulta para que un cambio de copy alcance a las dos pantallas.
 *
 * Sin orden por columna: son las líneas de un solo asiento y se leen como el
 * backend las devuelve.
 */
export const CONTABILIDAD_DIALOG_COLUMNS: readonly ColumnDef[] = [
  {
    field: 'id',
    headerKey: 'fichaDocumento.contabilidad.columns.id',
    type: 'number',
    width: '80px',
    align: 'right',
  },
  {
    field: 'fecha',
    headerKey: 'fichaDocumento.contabilidad.columns.fecha',
    type: 'date',
    width: '110px',
  },
  {
    field: 'comprobante_nombre',
    headerKey: 'fichaDocumento.contabilidad.columns.comprobante',
    type: 'text',
    width: '140px',
  },
  {
    field: 'contacto_nombre_corto',
    headerKey: 'fichaDocumento.contabilidad.columns.contacto',
    type: 'text',
  },
  {
    field: 'cuenta_codigo',
    headerKey: 'fichaDocumento.contabilidad.columns.cuenta',
    type: 'text',
    width: '110px',
  },
  {
    field: 'centro_costo_nombre',
    headerKey: 'fichaDocumento.contabilidad.columns.centroCosto',
    type: 'text',
    width: '150px',
  },
  {
    field: 'debito',
    headerKey: 'fichaDocumento.contabilidad.columns.debito',
    type: 'currency',
    width: '130px',
    align: 'right',
  },
  {
    field: 'credito',
    headerKey: 'fichaDocumento.contabilidad.columns.credito',
    type: 'currency',
    width: '130px',
    align: 'right',
  },
  {
    field: 'base',
    headerKey: 'fichaDocumento.contabilidad.columns.base',
    type: 'currency',
    width: '130px',
    align: 'right',
  },
  {
    field: 'detalle',
    headerKey: 'fichaDocumento.contabilidad.columns.detalle',
    type: 'text',
  },
];
