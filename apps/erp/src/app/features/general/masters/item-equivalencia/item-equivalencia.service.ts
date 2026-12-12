import { Injectable } from '@angular/core';
import { Observable, forkJoin, map, of } from 'rxjs';
import {
  BaseHttpService,
  buildListBody,
  buildListParams,
  type ListQuery,
  type PaginatedResponse,
} from '@reddoc/core';
import { ITEM_EQUIVALENCIA_ENDPOINT } from './item-equivalencia.constants';
import type { ItemEquivalencia, ItemEquivalenciaPayload } from './item-equivalencia.model';

@Injectable({ providedIn: 'root' })
export class ItemEquivalenciaService extends BaseHttpService {
  private readonly resourcePath = ITEM_EQUIVALENCIA_ENDPOINT;

  list(query: ListQuery): Observable<PaginatedResponse<ItemEquivalencia>> {
    return this.post<PaginatedResponse<ItemEquivalencia>>(
      this.resourcePath + 'lista/',
      buildListBody(query),
      buildListParams(query),
    );
  }

  getById(id: number): Observable<ItemEquivalencia> {
    return this.get<ItemEquivalencia>(`${this.resourcePath}${id}/`);
  }

  create(payload: ItemEquivalenciaPayload): Observable<ItemEquivalencia> {
    return this.post<ItemEquivalencia>(this.resourcePath, payload);
  }

  update(id: number, payload: ItemEquivalenciaPayload): Observable<ItemEquivalencia> {
    return this.put<ItemEquivalencia>(`${this.resourcePath}${id}/`, payload);
  }

  remove(ids: readonly number[]): Observable<void> {
    if (ids.length === 0) return of(undefined);
    return forkJoin(
      ids.map((id) => this.delete<void>(`${this.resourcePath}${id}/`, { errorToast: false })),
    ).pipe(map(() => undefined));
  }

  importar(file: File): Observable<unknown> {
    return this.postFile<unknown>(`${this.resourcePath}importar/`, file);
  }
}
