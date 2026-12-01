import { buildNotaColumns, buildNotaFilters } from '../_shared/nota/nota-documento.constants';

/**
 * Columnas y filtros del listado de **Devolución POS**, con las factories de la
 * familia de notas de venta (namespace i18n `devolucionPos`). Sin la columna ni
 * el filtro Electrónico: la devolución no se emite a la DIAN.
 */
export const DEVOLUCION_POS_COLUMNS = buildNotaColumns('devolucionPos', { electronico: false });
export const DEVOLUCION_POS_FILTERS = buildNotaFilters('devolucionPos', { electronico: false });
