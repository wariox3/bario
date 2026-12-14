import { Injectable } from '@angular/core';
import type { Observable } from 'rxjs';
import { BaseHttpService } from '../../services/base-http.service';
import { buildListBody, buildListParams } from '../../data-list/data/build-list-body';
import type { FilterCondition, ListQuery } from '../../data-list/data/list-query.types';
import type { PaginatedResponse } from '../../models/pagination.model';
import type {
  DocumentoPorEmitir,
  EmitirResultado,
  RutasEmision,
} from './documento-electronico.types';

const DOCUMENTO_ENDPOINT = '/general/documento/';

/** Endpoints de emisión de `/general/documento/`: los que usan compra y nómina. */
export const RUTAS_EMISION_GENERAL: RutasEmision = {
  lista: `${DOCUMENTO_ENDPOINT}lista/`,
  emitir: `${DOCUMENTO_ENDPOINT}emitir/`,
};

/**
 * Emisión electrónica sobre `/general/documento/`: listar lo que hay por
 * emitir, emitir, corregir la cabecera antes de emitir y descartar. Igual para facturas de venta, documentos de
 * compra y nóminas; lo que cambia son los filtros permanentes.
 */
@Injectable({ providedIn: 'root' })
export class DocumentoElectronicoEmisionService extends BaseHttpService {
  /** Página de documentos: los filtros permanentes van antes que los del usuario. */
  listar(
    query: ListQuery,
    baseFilters: readonly FilterCondition[],
    rutas: RutasEmision = RUTAS_EMISION_GENERAL,
  ): Observable<PaginatedResponse<DocumentoPorEmitir>> {
    return this.post<PaginatedResponse<DocumentoPorEmitir>>(
      rutas.lista,
      buildListBody(query, { baseFilters }),
      buildListParams(query),
      { pageContent: true },
    );
  }

  /**
   * Emite un lote en un solo request (`{ ids }`). Cada documento va por su
   * cuenta: el 200 trae `emitidos` y `con_error`, y los que fallaron quedan con
   * `estado_electronico_error`. Solo falla lo que no es de ningún documento (400
   * sin asistente o emisor, 502 si el servicio no responde); ese aviso lo da la
   * pantalla con el motivo, sin el del interceptor.
   */
  emitir(
    documentoIds: readonly number[],
    rutas: RutasEmision = RUTAS_EMISION_GENERAL,
  ): Observable<EmitirResultado> {
    return this.post<EmitirResultado>(rutas.emitir, { ids: documentoIds }, undefined, {
      errorToast: false,
    });
  }

  /**
   * Corrige la cabecera que viaja a la DIAN (número, resolución y fechas) de
   * un documento que aún no salió. Solo viajan las claves que cambiaron. Sin el
   * toast del interceptor: el aviso lo da el diálogo, con el motivo del backend.
   */
  actualizarElectronico(id: number, cambios: object): Observable<unknown> {
    return this.post<unknown>(
      `${DOCUMENTO_ENDPOINT}actualizar-electronico/`,
      { id, ...cambios },
      undefined,
      { errorToast: false },
    );
  }

  /**
   * Descarta un documento del envío electrónico (irreversible).
   *
   * TODO(backend): `electronico_descartar/` no aparece en el schema del contenedor (revisado el
   * 2026-12-12) y no tiene equivalente por módulo. Confirmar el endpoint vigente: si se retiró,
   * Descartar falla en venta, compra y humano. Ver `features/humano/PENDIENTES.md` §1.5.
   */
  descartar(id: number): Observable<unknown> {
    return this.post<unknown>(`${DOCUMENTO_ENDPOINT}electronico_descartar/`, { id });
  }
}
