import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import {
  BaseHttpService,
  buildListBody,
  buildListParams,
  type ListQuery,
  type PaginatedResponse,
} from '@reddoc/core';
import type { VentaItem } from './venta-item.model';

/**
 * Endpoint del informe. Responde la página JSON; con `excel: true` en el body,
 * el .xlsx de todos los registros filtrados.
 */
export const VENTA_ITEM_ENDPOINT = '/venta/informe/venta-item/';

/**
 * Servicio HTTP del informe **Ventas por ítem**.
 *
 * Informe de solo lectura sobre `venta/informe/venta-item/`: `list` (página paginada) y
 * `exportUrl` (descarga, el mismo endpoint con `excel: true`). Los filtros y el
 * orden viajan en el body del POST; la paginación, como query params.
 *
 * Tenant-scoped por defecto (lo hereda de `BaseHttpService`).
 */
@Injectable({ providedIn: 'root' })
export class VentaItemService extends BaseHttpService {
  private readonly resourcePath = VENTA_ITEM_ENDPOINT;

  /** URL de la descarga (la usa `FileDownloadService`, con `excel: true` en el body). */
  readonly exportUrl = VENTA_ITEM_ENDPOINT;

  list(query: ListQuery): Observable<PaginatedResponse<VentaItem>> {
    return this.post<PaginatedResponse<VentaItem>>(
      this.resourcePath,
      buildListBody(query),
      buildListParams(query),
      { pageContent: true },
    );
  }
}
