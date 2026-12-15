import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import {
  BaseHttpService,
  buildListBody,
  buildListParams,
  type ListQuery,
  type PaginatedResponse,
} from '@reddoc/core';
import type { NominaDetalleInforme } from './nomina-detalle.model';

/**
 * Endpoint del informe. Responde la página JSON; con `excel: true` en el body,
 * el .xlsx de todos los registros filtrados.
 */
export const NOMINA_DETALLE_INFORME_ENDPOINT = '/humano/informe/nomina-detalle/';

/**
 * Servicio HTTP del informe **Nómina detallada**. Las líneas de todas las nóminas, aprobadas o no.
 *
 * `list` (página paginada) y `exportUrl` (descarga, el mismo endpoint con
 * `excel: true`). Los filtros y el orden viajan en el body del POST; la
 * paginación, como query params.
 *
 * Tenant-scoped por defecto (lo hereda de `BaseHttpService`).
 */
@Injectable({ providedIn: 'root' })
export class NominaDetalleInformeService extends BaseHttpService {
  private readonly resourcePath = NOMINA_DETALLE_INFORME_ENDPOINT;

  /** URL de la descarga (la usa `FileDownloadService`, con `excel: true` en el body). */
  readonly exportUrl = NOMINA_DETALLE_INFORME_ENDPOINT;

  list(query: ListQuery): Observable<PaginatedResponse<NominaDetalleInforme>> {
    return this.post<PaginatedResponse<NominaDetalleInforme>>(
      this.resourcePath,
      buildListBody(query),
      buildListParams(query),
      { pageContent: true },
    );
  }
}
