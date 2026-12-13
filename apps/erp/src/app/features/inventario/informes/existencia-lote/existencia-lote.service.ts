import { Injectable } from '@angular/core';
import type { Observable } from 'rxjs';
import {
  INVENTARIO_INFORME_ENDPOINT,
  InventarioInformeService,
} from '../shared/inventario-informe.service';
import type {
  CorregirFechasLotePayload,
  CorregirFechasLoteResponse,
  ExistenciaLote,
} from './existencia-lote.model';

const CORREGIR_FECHAS_ENDPOINT = '/inventario/existencia-lote/corregir-fechas/';

/**
 * Servicio HTTP del informe **Existencias por lote**.
 *
 * El listado y el Excel los resuelve `InventarioInformeService`; acá se declara
 * el endpoint y la única escritura del informe: corregir las fechas de un
 * lote (permiso `change_invexistencialote`, del grupo Inventario).
 */
@Injectable({ providedIn: 'root' })
export class ExistenciaLoteService extends InventarioInformeService<ExistenciaLote> {
  protected readonly endpoint = INVENTARIO_INFORME_ENDPOINT.existenciaLote;

  /**
   * Corrige vencimiento y/o fabricación del lote en todos sus almacenes. Los
   * documentos ya registrados conservan la fecha que se digitó en ellos.
   *
   * Va con `errorToast: false`: el diálogo avisa cualquier status.
   */
  corregirFechas(payload: CorregirFechasLotePayload): Observable<CorregirFechasLoteResponse> {
    return this.patch<CorregirFechasLoteResponse>(CORREGIR_FECHAS_ENDPOINT, payload, {
      errorToast: false,
    });
  }
}
