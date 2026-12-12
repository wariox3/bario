import type { ColumnDef, FilterField } from '@reddoc/core';
import type { RutasEmision } from '@erp/core/documento-electronico';

/**
 * Constantes de la utilidad **Documento electrónico** (Compra).
 *
 * Alimentan `DOCUMENTO_ELECTRONICO_CONFIG`. Declara:
 *  - Los **endpoints** (`RUTAS`) de lista y emisión del módulo.
 *  - Las **columnas** de la tabla.
 *  - Los **campos filtrables** por el usuario (port del mapeo legacy).
 *  - La **storage key** de los filtros.
 */

const I18N = 'entities.documentoElectronico';

const ENDPOINT = '/compra/utilidad/emitir-electronico/';

/**
 * Endpoints de la utilidad de Compra. La lista ya trae solo lo que falta mandar a
 * la DIAN (electrónicos del módulo aprobados, no anulados, sin enviar y sin
 * descartar): ese filtro lo pone el servidor, así que aquí no hay filtros
 * permanentes. El emitir rechaza con 400 un id de otro módulo.
 */
export const RUTAS: RutasEmision = { lista: ENDPOINT, emitir: `${ENDPOINT}emitir/` };

/** Columnas propias del listado. La de Estado la agrega `EmitirDocumentoElectronicoComponent`. */
export const COLUMNS: readonly ColumnDef[] = [
  { field: 'id', headerKey: `${I18N}.columns.id`, type: 'number', width: '70px', align: 'right' },
  {
    field: 'resolucion_numero',
    headerKey: `${I18N}.columns.resolucion`,
    type: 'text',
    width: '160px',
  },
  { field: 'numero', headerKey: `${I18N}.columns.numero`, type: 'text', width: '110px' },
  {
    field: 'documento_tipo_nombre',
    headerKey: `${I18N}.columns.documentoTipo`,
    type: 'text',
    width: '160px',
  },
  { field: 'fecha', headerKey: `${I18N}.columns.fecha`, type: 'date', width: '110px' },
  { field: 'contacto_nombre_corto', headerKey: `${I18N}.columns.proveedor`, type: 'text' },
  {
    field: 'total',
    headerKey: `${I18N}.columns.total`,
    type: 'currency',
    width: '140px',
    align: 'right',
  },
];

/** Filtros del usuario (port de `DOCUMENTO_ELECTRONICO_FILTERS`). */
export const FILTER_FIELDS: readonly FilterField[] = [
  { name: 'id', displayNameKey: `${I18N}.columns.id`, type: 'number' },
  { name: 'numero', displayNameKey: `${I18N}.columns.numero`, type: 'string' },
  {
    name: 'estado_electronico_notificado',
    displayNameKey: `${I18N}.filters.notificado`,
    type: 'boolean',
  },
  {
    name: 'estado_electronico_enviado',
    displayNameKey: `${I18N}.filters.enviado`,
    type: 'boolean',
  },
];

export const FILTERS_STORAGE_KEY = 'compra:documento-electronico:filters:v1';
