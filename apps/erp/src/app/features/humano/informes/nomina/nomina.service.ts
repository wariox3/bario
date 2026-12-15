import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import {
  BaseHttpService,
  buildListBody,
  buildListParams,
  type ListQuery,
  type PaginatedResponse,
} from '@reddoc/core';
import type { NominaInforme } from './nomina.model';

/**
 * Endpoint del informe. Responde la página JSON; con `excel: true` en el body,
 * el .xlsx de todos los registros filtrados.
 */
export const NOMINA_INFORME_ENDPOINT = '/humano/informe/nomina/';

/**
 * Servicio HTTP del informe **Nómina**. Todos los documentos de nómina, aprobados o no; el estado queda como filtro.
 *
 * `list` (página paginada) y `exportUrl` (descarga, el mismo endpoint con
 * `excel: true`). Los filtros y el orden viajan en el body del POST; la
 * paginación, como query params.
 *
 * Tenant-scoped por defecto (lo hereda de `BaseHttpService`).
 */
@Injectable({ providedIn: 'root' })
export class NominaInformeService extends BaseHttpService {
  private readonly resourcePath = NOMINA_INFORME_ENDPOINT;

  /** URL de la descarga (la usa `FileDownloadService`, con `excel: true` en el body). */
  readonly exportUrl = NOMINA_INFORME_ENDPOINT;

  list(query: ListQuery): Observable<PaginatedResponse<NominaInforme>> {
    return this.post<PaginatedResponse<NominaInforme>>(
      this.resourcePath,
      buildListBody(query),
      buildListParams(query),
      { pageContent: true },
    );
  }
}
