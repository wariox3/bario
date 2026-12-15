import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import {
  BaseHttpService,
  buildListBody,
  buildListParams,
  type ListQuery,
  type PaginatedResponse,
} from '@reddoc/core';
import type { CuentaPagarCorte } from './cuenta-pagar-corte.model';

/**
 * Endpoint del informe: cuentas por pagar con saldo **a la `fecha` de corte**.
 * Responde la página JSON; con `excel: true` en el body, el .xlsx de todos los
 * registros filtrados. Gemelo de `cartera/informe/cobrar-corte/`.
 */
export const CUENTA_PAGAR_CORTE_ENDPOINT = '/tesoreria/informe/pagar-corte/';

/**
 * Servicio HTTP del informe **Cuentas por pagar corte**.
 *
 * POST a `tesoreria/informe/pagar-corte/` con `{ fecha, filtros, ordenamientos }`.
 * La **fecha de corte** (obligatoria) viaja en el body; la paginación, como
 * query params. La descarga es el mismo endpoint con `excel: true`.
 *
 * Tenant-scoped por defecto (lo hereda de `BaseHttpService`).
 */
@Injectable({ providedIn: 'root' })
export class CuentaPagarCorteService extends BaseHttpService {
  private readonly resourcePath = CUENTA_PAGAR_CORTE_ENDPOINT;

  /** URL de la descarga (la usa `FileDownloadService`, con `excel: true` en el body). */
  readonly exportUrl = CUENTA_PAGAR_CORTE_ENDPOINT;

  /** Consulta las cuentas por pagar a la `fecha` de corte (`yyyy-MM-dd`), paginada. */
  list(fecha: string, query: ListQuery): Observable<PaginatedResponse<CuentaPagarCorte>> {
    return this.post<PaginatedResponse<CuentaPagarCorte>>(
      this.resourcePath,
      { ...buildListBody(query), fecha },
      buildListParams(query),
      { pageContent: true },
    );
  }
}
