import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import {
  BaseHttpService,
  buildListBody,
  buildListParams,
  type ListQuery,
  type PaginatedResponse,
} from '@reddoc/core';
import type { PendienteFacturar } from './pendiente-facturar.model';

/**
 * Endpoint del informe. Responde la página JSON; con `excel: true` en el body,
 * el .xlsx de todos los registros filtrados.
 */
export const PENDIENTE_FACTURAR_ENDPOINT = '/venta/informe/pendiente-facturar/';

/**
 * Servicio HTTP del informe **Pendiente por facturar**.
 *
 * Informe de solo lectura sobre `venta/informe/pendiente-facturar/`: `list` (página paginada) y
 * `exportUrl` (descarga, el mismo endpoint con `excel: true`). Los filtros y el
 * orden viajan en el body del POST; la paginación, como query params.
 *
 * Tenant-scoped por defecto (lo hereda de `BaseHttpService`).
 */
@Injectable({ providedIn: 'root' })
export class PendienteFacturarService extends BaseHttpService {
  private readonly resourcePath = PENDIENTE_FACTURAR_ENDPOINT;

  /** URL de la descarga (la usa `FileDownloadService`, con `excel: true` en el body). */
  readonly exportUrl = PENDIENTE_FACTURAR_ENDPOINT;

  list(query: ListQuery): Observable<PaginatedResponse<PendienteFacturar>> {
    return this.post<PaginatedResponse<PendienteFacturar>>(
      this.resourcePath,
      buildListBody(query),
      buildListParams(query),
      { pageContent: true },
    );
  }
}
