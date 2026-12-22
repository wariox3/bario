import { Injectable } from '@angular/core';
import { Observable, map } from 'rxjs';
import { BaseHttpService, buildListBody, buildListParams, type ListQuery } from '@reddoc/core';
import type {
  ImportarDocumentoOrigen,
  LineaPendienteApi,
  LineaPendienteFacturarApi,
} from './importar-documento.types';

/** Endpoint de líneas pendientes por afectar (origen `'pendiente'`). */
const PENDIENTE_ENDPOINT = '/general/documento-detalle/pendiente/';

/** Endpoint del informe «Pendiente por facturar» (origen `'pendiente-facturar'`). */
const PENDIENTE_FACTURAR_ENDPOINT = '/venta/informe/pendiente-facturar/';

/** Respuesta paginada cruda del backend (Django REST). */
interface PendienteApiResponse<T> {
  readonly count: number;
  readonly results: readonly T[];
}

/** Página de líneas pendientes ya normalizada para la tabla del modal. */
export interface PendientesPage {
  readonly results: readonly LineaPendienteApi[];
  readonly totalCount: number;
}

/**
 * Acceso a las **líneas pendientes** que alimentan el modal de "importar desde
 * documento". Usa la misma convención de listas del ERP (body
 * `{ filtros, ordenamientos }` + paginación por query params), reutilizando los
 * helpers autoritativos de `@reddoc/core` para no inventar vocabulario propio.
 */
@Injectable({ providedIn: 'root' })
export class ImportarDocumentoService extends BaseHttpService {
  /**
   * Lista líneas pendientes del `origen` con filtros/orden/paginación; traduce
   * `count` a `totalCount`. El modal avisa todos sus errores (`errorToast: false`).
   */
  listarPendientes(origen: ImportarDocumentoOrigen, query: ListQuery): Observable<PendientesPage> {
    if (origen === 'pendiente-facturar') {
      return this.pagina<LineaPendienteFacturarApi>(PENDIENTE_FACTURAR_ENDPOINT, query).pipe(
        map((res) => ({ results: res.results.map(toLineaPendiente), totalCount: res.count })),
      );
    }
    return this.pagina<LineaPendienteApi>(PENDIENTE_ENDPOINT, query).pipe(
      map((res) => ({ results: res.results, totalCount: res.count })),
    );
  }

  private pagina<T>(endpoint: string, query: ListQuery): Observable<PendienteApiResponse<T>> {
    return this.post<PendienteApiResponse<T>>(
      endpoint,
      buildListBody(query),
      buildListParams(query),
      { errorToast: false },
    );
  }
}

/** Lleva una fila del informe a los nombres de campo de la línea pendiente. */
function toLineaPendiente(row: LineaPendienteFacturarApi): LineaPendienteApi {
  const { documento_id, documento_tipo_nombre, ...linea } = row;
  return {
    ...linea,
    documento: documento_id,
    documento_documento_tipo_nombre: documento_tipo_nombre,
  };
}
