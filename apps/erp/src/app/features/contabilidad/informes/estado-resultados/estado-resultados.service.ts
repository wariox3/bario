import { Injectable } from '@angular/core';
import type { Observable } from 'rxjs';
import { MovimientoInformeService } from '../../shared/movimiento-informe.service';
import {
  INFORME_CONTABLE_ENDPOINT,
  type InformeEstadoRow,
  type MovimientoInformeParams,
} from '../../shared/movimiento-informe.types';
import type { PresentacionResultado, ResultadoFormal } from './estado-resultados.types';

/**
 * Servicio HTTP del informe **Estado de resultados**.
 *
 * Sin paginación ni `totales/`: la presentación va en `formal` y cambia la
 * forma de la respuesta. Por eso la consulta se expone con un método por
 * presentación.
 *
 * De la base solo se reutiliza `exportUrl`: el mismo endpoint con `excel: true`.
 */
@Injectable({ providedIn: 'root' })
export class EstadoResultadosService extends MovimientoInformeService<InformeEstadoRow> {
  protected readonly endpoint = INFORME_CONTABLE_ENDPOINT.estadoResultados;

  /** El endpoint no declara `solo_con_saldo`, por eso no viaja. */
  buildBodyResultado(
    presentacion: PresentacionResultado,
    params: MovimientoInformeParams,
  ): Record<string, unknown> {
    const { fecha_desde, fecha_hasta, filtros } = params;
    return { formal: presentacion === 'formal', fecha_desde, fecha_hasta, filtros };
  }

  listaBase(params: MovimientoInformeParams): Observable<readonly InformeEstadoRow[]> {
    return this.post<readonly InformeEstadoRow[]>(
      this.endpoint,
      this.buildBodyResultado('base', params),
    );
  }

  listaFormal(params: MovimientoInformeParams): Observable<ResultadoFormal> {
    return this.post<ResultadoFormal>(this.endpoint, this.buildBodyResultado('formal', params));
  }
}
