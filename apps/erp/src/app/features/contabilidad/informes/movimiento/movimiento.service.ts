import { Injectable } from '@angular/core';
import type { Observable } from 'rxjs';
import {
  BaseHttpService,
  buildListBody,
  buildListParams,
  type ListQuery,
  type PaginatedResponse,
} from '@reddoc/core';
import type { Movimiento } from '@erp/core/contabilidad';

/**
 * Informe plano de movimientos. Responde la página JSON; con `excel: true` en el
 * body, el .xlsx de todos los registros filtrados.
 */
export const MOVIMIENTO_INFORME_ENDPOINT = '/contabilidad/informe/movimiento/';

/**
 * Servicio HTTP de la consulta de **movimientos contables**.
 *
 * Solo lectura: el movimiento lo genera la contabilización de un documento, no
 * se crea, edita ni importa desde aquí.
 *
 * La lista y el Excel salen del mismo endpoint (un renglón por movimiento, con
 * `{ filtros, ordenamientos }` en el body y la paginación en query).
 *
 * Tenant-scoped por defecto (lo hereda de `BaseHttpService`).
 */
@Injectable({ providedIn: 'root' })
export class MovimientoService extends BaseHttpService {
  private readonly resourcePath = MOVIMIENTO_INFORME_ENDPOINT;

  /** URL de la descarga (la usa `FileDownloadService`, con `excel: true` en el body). */
  readonly exportUrl = MOVIMIENTO_INFORME_ENDPOINT;

  list(query: ListQuery): Observable<PaginatedResponse<Movimiento>> {
    return this.post<PaginatedResponse<Movimiento>>(
      this.resourcePath,
      buildListBody(query),
      buildListParams(query),
      { pageContent: true },
    );
  }
}
