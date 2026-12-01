import { Injectable } from '@angular/core';
import { type Observable, map } from 'rxjs';
import { BaseHttpService } from '../../services/base-http.service';
import { fetchAllPages } from '../../data-list/data/fetch-all-pages';
import type { PaginatedResponse } from '../../models/pagination.model';
import { toFiniteNumber } from '../../utils/currency.utils';
import type { ExistenciaLoteDisponible, LoteOpcion, LotePendiente } from './lote.model';

const SELECCIONAR_ENDPOINT = '/inventario/existencia-lote/seleccionar/';
const DOCUMENTO_DETALLE_ENDPOINT = '/general/documento-detalle/';

/**
 * Consultas de lotes para armar la salida de una línea. Sin UI: lo comparten
 * el ERP y, más adelante, el POS. Tenant-scoped (default de `BaseHttpService`).
 */
@Injectable({ providedIn: 'root' })
export class LoteService extends BaseHttpService {
  /**
   * Lotes del ítem con disponible, primero el que vence antes. Sin `almacenId`
   * trae los de todos los almacenes (cada opción dice el suyo). Trae todas las
   * páginas: un ítem tiene pocos lotes vivos.
   */
  disponibles(itemId: number, almacenId: number | null): Observable<LoteOpcion[]> {
    return fetchAllPages((page) =>
      this.get<PaginatedResponse<ExistenciaLoteDisponible>>(SELECCIONAR_ENDPOINT, {
        item_id: itemId,
        almacen_id: almacenId,
        page,
      }),
    ).pipe(
      map((filas) =>
        filas.map((fila) => ({
          lote: fila.lote,
          maximo: toFiniteNumber(fila.disponible) ?? 0,
          fecha_vence: fila.fecha_vence,
          fecha_fabricacion: fila.fecha_fabricacion,
          almacen_nombre: fila.almacen_nombre,
        })),
      ),
    );
  }

  /**
   * Lotes que le quedan a la línea `detalleId` (aprobada) por devolver o
   * descargar. Es de donde toma la línea que la afecta: una factura que importa
   * una remisión, una devolución que apunta a su factura.
   */
  pendientes(detalleId: number): Observable<LoteOpcion[]> {
    return this.get<LotePendiente[]>(
      `${DOCUMENTO_DETALLE_ENDPOINT}${detalleId}/lotes-pendientes/`,
    ).pipe(
      map((filas) =>
        filas.map((fila) => ({
          lote: fila.lote,
          maximo: toFiniteNumber(fila.pendiente) ?? 0,
          fecha_vence: fila.fecha_vence,
          fecha_fabricacion: fila.fecha_fabricacion,
        })),
      ),
    );
  }
}
