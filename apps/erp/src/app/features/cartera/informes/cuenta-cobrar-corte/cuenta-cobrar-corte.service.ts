import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import {
  BaseHttpService,
  buildListBody,
  buildListParams,
  type ListQuery,
  type PaginatedResponse,
} from '@reddoc/core';
import type { CuentaCobrarCorte } from './cuenta-cobrar-corte.model';

/**
 * Endpoint del informe: cuentas por cobrar con saldo **a la `fecha` de corte**.
 * Responde la página JSON; con `excel: true` en el body, el .xlsx de todos los
 * registros filtrados. Gemelo de `tesoreria/informe/pagar-corte/`.
 */
export const CUENTA_COBRAR_CORTE_ENDPOINT = '/cartera/informe/cobrar-corte/';

/**
 * Servicio HTTP del informe **Cuentas por cobrar corte**.
 *
 * POST a `cartera/informe/cobrar-corte/` con `{ fecha, filtros, ordenamientos }`.
 * La **fecha de corte** (obligatoria) viaja en el body; la paginación, como
 * query params. La descarga es el mismo endpoint con `excel: true`.
 *
 * Tenant-scoped por defecto (lo hereda de `BaseHttpService`).
 */
@Injectable({ providedIn: 'root' })
export class CuentaCobrarCorteService extends BaseHttpService {
  private readonly resourcePath = CUENTA_COBRAR_CORTE_ENDPOINT;

  /** URL de la descarga (la usa `FileDownloadService`, con `excel: true` en el body). */
  readonly exportUrl = CUENTA_COBRAR_CORTE_ENDPOINT;

  /** Consulta la cartera por cobrar a la `fecha` de corte (`yyyy-MM-dd`), paginada. */
  list(fecha: string, query: ListQuery): Observable<PaginatedResponse<CuentaCobrarCorte>> {
    return this.post<PaginatedResponse<CuentaCobrarCorte>>(
      this.resourcePath,
      { ...buildListBody(query), fecha },
      buildListParams(query),
      { pageContent: true },
    );
  }
}
