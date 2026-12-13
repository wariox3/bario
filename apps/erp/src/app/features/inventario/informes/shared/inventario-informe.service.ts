import { Observable } from 'rxjs';
import {
  BaseHttpService,
  buildFiltros,
  buildListBody,
  buildListParams,
  type FilterCondition,
  type ListQuery,
  type PaginatedResponse,
} from '@reddoc/core';

/**
 * Endpoints de los informes de inventario: uno por informe. Cada uno responde la
 * página JSON con `{ filtros, ordenamientos }` en el body, y el .xlsx de todos
 * los registros filtrados si además llega `excel: true`.
 */
export const INVENTARIO_INFORME_ENDPOINT = {
  existencia: '/inventario/informe/existencia/',
  existenciaAlmacen: '/inventario/informe/existencia-almacen/',
  existenciaLote: '/inventario/informe/existencia-lote/',
  inventarioValorizado: '/inventario/informe/inventario-valorizado/',
  historialMovimiento: '/inventario/informe/historial-movimiento/',
} as const;

/** Endpoint de uno de los informes de inventario. */
export type InventarioInformeEndpoint =
  (typeof INVENTARIO_INFORME_ENDPOINT)[keyof typeof INVENTARIO_INFORME_ENDPOINT];

/**
 * Base de los servicios de los informes de inventario.
 *
 * Cada informe solo declara su `endpoint`; el resto —la paginación por query
 * params, la forma del body de la lista y de la descarga— vive acá. El backend
 * acota el queryset y elige el serializer por el endpoint, así que **no hay
 * filtros base que mandar desde el front**.
 *
 * Las tablas de estos informes no ordenan: cuando la lista y el Excel eran dos
 * acciones, el Excel no aceptaba `ordenamientos` y la pantalla y el archivo
 * habrían salido en órdenes distintos. Hoy es el mismo endpoint, así que ese
 * motivo ya no existe; volver a ordenar es solo marcar las columnas y mandar el
 * orden en `buildExcelBody`.
 *
 * No tienen acción de totales ni parámetros de periodo: son listados, no
 * reportes que se generan.
 *
 * Tenant-scoped por defecto (lo hereda de `BaseHttpService`).
 */
export abstract class InventarioInformeService<TRow> extends BaseHttpService {
  /** Endpoint del informe: el mismo para la lista y para el Excel. */
  protected abstract readonly endpoint: InventarioInformeEndpoint;

  /** URL de la descarga de Excel (la usa `FileDownloadService`, con `excel: true` en el body). */
  get exportUrl(): string {
    return this.endpoint;
  }

  /** Una página del informe. */
  list(query: ListQuery): Observable<PaginatedResponse<TRow>> {
    return this.post<PaginatedResponse<TRow>>(
      this.endpoint,
      buildListBody(query),
      buildListParams(query),
      { pageContent: true },
    );
  }

  /**
   * Body de la descarga: los filtros activos y `excel: true`. Sin orden, porque
   * las tablas tampoco ordenan (ver la cabecera de la clase).
   */
  buildExcelBody(filters: readonly FilterCondition[]): Record<string, unknown> {
    return { filtros: buildFiltros(filters), excel: true };
  }
}
