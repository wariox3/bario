import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import {
  BaseHttpService,
  buildListBody,
  buildListParams,
  type ListQuery,
  type PaginatedResponse,
} from '@reddoc/core';
import type { CuentaPagar } from './cuenta-pagar.model';

/**
co * Endpoint del informe. Responde la página JSON; con `excel: true` en el body,
 * el .xlsx de todos los registros filtrados.
 */
export const CUENTA_PAGAR_ENDPOINT = '/tesoreria/informe/pagar-pendiente/';

/**
 * Servicio HTTP del informe **Cuentas por pagar**.
 *
 * Informe de solo lectura sobre `tesoreria/informe/pagar-pendiente/`: `list`
 * (página paginada) y `exportUrl` (descarga, el mismo endpoint con
 * `excel: true`). El backend ya acota a los documentos por pagar aprobados, no
 * anulados y con saldo pendiente. Los filtros y el orden viajan en el body del
 * POST; la paginación, como query params.
 *
 * Tenant-scoped por defecto (lo hereda de `BaseHttpService`).
 */
@Injectable({ providedIn: 'root' })
export class CuentaPagarService extends BaseHttpService {
  private readonly resourcePath = CUENTA_PAGAR_ENDPOINT;

  /** URL de la descarga (la usa `FileDownloadService`, con `excel: true` en el body). */
  readonly exportUrl = CUENTA_PAGAR_ENDPOINT;

  list(query: ListQuery): Observable<PaginatedResponse<CuentaPagar>> {
    return this.post<PaginatedResponse<CuentaPagar>>(
      this.resourcePath,
      buildListBody(query),
      buildListParams(query),
      { pageContent: true },
    );
  }
}
