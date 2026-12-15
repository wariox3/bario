import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import {
  BaseHttpService,
  buildListBody,
  buildListParams,
  type ListQuery,
  type PaginatedResponse,
} from '@reddoc/core';
import type { CuentaCobrar } from './cuenta-cobrar.model';

/**
 * Endpoint del informe. Responde la página JSON; con `excel: true` en el body,
 * el .xlsx de todos los registros filtrados.
 */
export const CUENTA_COBRAR_ENDPOINT = '/cartera/informe/cobrar-pendiente/';

/**
 * Servicio HTTP del informe **Cuentas por cobrar**.
 *
 * Informe de solo lectura sobre `cartera/informe/cobrar-pendiente/`: `list`
 * (página paginada) y `exportUrl` (descarga, el mismo endpoint con
 * `excel: true`). El backend ya acota a los documentos por cobrar aprobados, no
 * anulados y con saldo pendiente. Los filtros y el orden viajan en el body del
 * POST; la paginación, como query params.
 *
 * Tenant-scoped por defecto (lo hereda de `BaseHttpService`).
 */
@Injectable({ providedIn: 'root' })
export class CuentaCobrarService extends BaseHttpService {
  private readonly resourcePath = CUENTA_COBRAR_ENDPOINT;

  /** URL de la descarga (la usa `FileDownloadService`, con `excel: true` en el body). */
  readonly exportUrl = CUENTA_COBRAR_ENDPOINT;

  list(query: ListQuery): Observable<PaginatedResponse<CuentaCobrar>> {
    return this.post<PaginatedResponse<CuentaCobrar>>(
      this.resourcePath,
      buildListBody(query),
      buildListParams(query),
      { pageContent: true },
    );
  }
}
