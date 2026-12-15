import { HttpClient, HttpContext } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, forkJoin, map, of } from 'rxjs';
import { ERROR_TOAST } from '../interceptors/error-http-context';
import { buildHttpParams } from '../services/base-http.service';
import { parseFilename, triggerBrowserDownload } from '../http/file-download.utils';
import {
  buildFiltros,
  buildListParams,
  buildOrdenamientos,
  type AdvancedListBody,
  type BackendFilter,
  type ListQuery,
  type ListResponse,
} from '../data-list';
import type { PaginatedResponse } from '../models/pagination.model';
import type { EntityConfig } from './entity-config.types';
import type { EntityDataGateway } from './entity-data-gateway';

/**
 * Implementación HTTP default del `EntityDataGateway` para documentos
 * transaccionales del framework configuracional.
 *
 * Convenciones del backend de documentos (`/api/general/documento`):
 *  - **Listado**: POST `<endpoint>/lista/` con body `{ filtros, ordenamientos }`
 *    y la página como query param (`?page=…`). El filtro por
 *    `documento_tipo_id` se inyecta automáticamente desde
 *    `DocumentEntityConfig.documentTypeId` — el componente nunca lo declara.
 *  - **Batch delete**: POST `<endpoint>/eliminar/` con `{ ids: [...] }`.
 *  - **Lectura individual / mutaciones**: REST estándar (`GET/POST/PATCH /<id>/`).
 *  - **Paginación de respuesta**: `count` (total) y `results` (página actual).
 *
 * Si una convención cambia, basta proveer otra implementación de
 * `EntityDataGateway` — los componentes base no se enteran.
 */
@Injectable({ providedIn: 'root' })
export class HttpEntityDataGateway implements EntityDataGateway {
  private readonly http = inject(HttpClient);

  list(entity: EntityConfig, query: ListQuery): Observable<ListResponse> {
    const body = this.buildListBody(entity, query);
    return this.http
      .post<PaginatedResponse<unknown>>(`${entity.endpoint}/lista/`, body, {
        params: buildHttpParams(buildListParams(query)),
      })
      .pipe(
        map((response) => ({
          results: response.results,
          totalCount: response.count,
        })),
      );
  }

  /**
   * Con `cabeceraConImpuestos` pide `<endpoint>/<id>/detalle/`, que suma los
   * impuestos agrupados (`documento_impuestos`) al mismo documento.
   */
  getById(entity: EntityConfig, id: string | number): Observable<unknown> {
    const sufijo = entity.cabeceraConImpuestos ? 'detalle/' : '';
    return this.http.get(`${entity.endpoint}/${id}/${sufijo}`);
  }

  create(entity: EntityConfig, payload: unknown): Observable<unknown> {
    return this.http.post(`${entity.endpoint}/`, payload);
  }

  update(entity: EntityConfig, id: string | number, payload: unknown): Observable<unknown> {
    return this.http.patch(`${entity.endpoint}/${id}/`, payload);
  }

  /**
   * Elimina uno o varios documentos vía `DELETE <endpoint>/<id>/` (REST estándar).
   * Cuando hay varios ids se paralelizan los DELETEs y se espera a que todos
   * terminen; con la lista vacía no se hace ninguna petición.
   *
   * Sin toast del interceptor: la lista que borra avisa el error con su propio
   * título ("Error al eliminar"), y con los dos salían dos avisos iguales.
   */
  remove(entity: EntityConfig, ids: readonly (string | number)[]): Observable<void> {
    if (ids.length === 0) {
      return of(undefined);
    }
    const context = new HttpContext().set(ERROR_TOAST, false);
    return forkJoin(
      ids.map((id) => this.http.delete(`${entity.endpoint}/${id}/`, { context })),
    ).pipe(map(() => undefined));
  }

  /**
   * Exporta a Excel vía `POST <endpoint>/excel/`. Reusa el mismo `buildListBody`
   * que el listado: el Excel respeta el filtro implícito `documento_tipo_id`, los
   * `defaultFilters` y los filtros/orden activos del usuario (sin paginar), más
   * el `formatoExcel` del documento si lo declara. El blob se consume disparando
   * la descarga del navegador.
   */
  exportExcel(entity: EntityConfig, query: ListQuery): Observable<void> {
    const formato = entity.formatoExcel !== undefined ? { formato_excel: entity.formatoExcel } : {};
    return this.descargar(
      entity,
      'excel',
      { ...this.buildListBody(entity, query), ...formato },
      `${entity.id}.xlsx`,
    );
  }

  /**
   * Imprime en un solo PDF los documentos del listado vía
   * `POST <endpoint>/imprimir/`, con el mismo body que `exportExcel`.
   */
  imprimirLista(entity: EntityConfig, query: ListQuery): Observable<void> {
    return this.descargar(
      entity,
      'imprimir',
      this.buildListBody(entity, query),
      `${entity.id}.pdf`,
    );
  }

  /**
   * Imprime los documentos del listado como un ZIP con un PDF por documento vía
   * `POST <endpoint>/imprimir-zip/`, con el mismo body que `exportExcel`.
   */
  imprimirZip(entity: EntityConfig, query: ListQuery): Observable<void> {
    return this.descargar(
      entity,
      'imprimir-zip',
      this.buildListBody(entity, query),
      `${entity.id}.zip`,
    );
  }

  /**
   * Multipart con `archivo` y `documento_tipo_id`, el campo que distingue los
   * tipos que comparten plantilla. Sin toast del interceptor: los errores los
   * muestra el diálogo de importación.
   */
  importarExcel(entity: EntityConfig, archivo: File): Observable<unknown> {
    const form = new FormData();
    form.append('archivo', archivo, archivo.name);
    form.append('documento_tipo_id', String(entity.documentTypeId));
    const context = new HttpContext().set(ERROR_TOAST, false);
    return this.http.post(`${entity.endpoint}/importar/`, form, { context });
  }

  /** Aprueba el documento: `POST <endpoint>/<id>/aprobar/` sin body. */
  aprobar(
    entity: EntityConfig,
    id: string | number,
    opts?: { readonly errorToast?: boolean },
  ): Observable<unknown> {
    const context = new HttpContext().set(ERROR_TOAST, opts?.errorToast ?? true);
    return this.http.post(`${entity.endpoint}/aprobar/`, { id }, { context });
  }

  /** Desaprueba el documento: `POST <endpoint>/desaprobar/` con `{ id }`. */
  desaprobar(
    entity: EntityConfig,
    id: string | number,
    opts?: { readonly errorToast?: boolean },
  ): Observable<unknown> {
    const context = new HttpContext().set(ERROR_TOAST, opts?.errorToast ?? true);
    return this.http.post(`${entity.endpoint}/desaprobar/`, { id }, { context });
  }

  /** Anula el documento: `POST <endpoint>/anular/` con `{ id }`. */
  anular(
    entity: EntityConfig,
    id: string | number,
    opts?: { readonly errorToast?: boolean },
  ): Observable<unknown> {
    const context = new HttpContext().set(ERROR_TOAST, opts?.errorToast ?? true);
    return this.http.post(`${entity.endpoint}/anular/`, { id }, { context });
  }

  /**
   * Emite el documento a la DIAN: `POST <endpoint>/emitir/` con
   * **`{ ids: [id] }`** — el endpoint recibe un lote; desde la ficha va de a uno.
   */
  emitir(entity: EntityConfig, id: string | number): Observable<unknown> {
    return this.http.post(`${entity.endpoint}/emitir/`, {
      ids: [Number(id)],
    });
  }

  /**
   * Descarga el PDF del documento vía `POST <endpoint>/imprimir/` con el id en
   * `{ filtros: [{ propiedad: 'id', operador: '=', valor: id }] }` (misma
   * convención de filtros que el listado). Mismo manejo de blob que
   * `exportExcel`: valida que no venga vacío, resuelve el nombre del
   * `content-disposition` (fallback `${entity.id}-${id}.pdf`) y dispara la
   * descarga del navegador.
   */
  imprimir(entity: EntityConfig, id: string | number): Observable<void> {
    const body: Pick<AdvancedListBody, 'filtros'> = {
      filtros: [{ propiedad: 'id', operador: '=', valor: id }],
    };
    return this.descargar(entity, 'imprimir', body, `${entity.id}-${id}.pdf`);
  }

  /**
   * `POST <endpoint>/<accion>/` que responde un archivo: valida que no venga
   * vacío, resuelve el nombre del `content-disposition` (o `fallbackFilename`)
   * y dispara la descarga del navegador.
   *
   * Sin toast del interceptor: quien descarga avisa el error con su propio
   * título y el mensaje del backend (que viene dentro del blob); con los dos
   * salían dos avisos.
   */
  private descargar(
    entity: EntityConfig,
    accion: string,
    body: Partial<AdvancedListBody> & { readonly formato_excel?: number },
    fallbackFilename: string,
  ): Observable<void> {
    return this.http
      .post(`${entity.endpoint}/${accion}/`, body, {
        observe: 'response',
        responseType: 'blob',
        context: new HttpContext().set(ERROR_TOAST, false),
      })
      .pipe(
        map((response) => {
          const blob = response.body;
          if (!blob || blob.size === 0) {
            throw new Error('Respuesta vacía del servidor');
          }
          const filename = parseFilename(
            response.headers.get('content-disposition'),
            fallbackFilename,
          );
          triggerBrowserDownload(blob, filename);
        }),
      );
  }

  /**
   * Arma el body de `POST <endpoint>/lista/` a partir del `ListQuery` genérico.
   * El filtro por `documento_tipo_id` (o por la clase, si el documento declara
   * `documentClassId`) se inyecta como primer elemento — es responsabilidad del
   * framework, no del consumidor.
   */
  private buildListBody(entity: EntityConfig, query: ListQuery): AdvancedListBody {
    const baseFilter: BackendFilter =
      entity.documentClassId !== undefined
        ? {
            propiedad: 'documento_tipo__documento_clase_id',
            operador: '=',
            valor: entity.documentClassId,
          }
        : { propiedad: 'documento_tipo_id', operador: '=', valor: entity.documentTypeId };
    const userFilters = buildFiltros(query.filters);
    // Filtros implícitos del documento: siempre activos, junto al baseFilter.
    const implicitFilters = buildFiltros(entity.defaultFilters ?? []);
    // Sin orden del usuario, cae al orden por defecto del documento (si lo declara).
    const sort = query.sort.length > 0 ? query.sort : (entity.defaultSort ?? []);
    return {
      filtros: [baseFilter, ...implicitFilters, ...userFilters],
      ordenamientos: buildOrdenamientos(sort),
    };
  }
}
