import { Injectable } from '@angular/core';
import type { Observable } from 'rxjs';
import { MovimientoInformeService } from '../../shared/movimiento-informe.service';
import {
  INFORME_CONTABLE_ENDPOINT,
  type InformeEstadoRow,
  type MovimientoInformeParams,
} from '../../shared/movimiento-informe.types';
import type {
  PresentacionSituacion,
  SituacionFormal,
  SituacionFormalOpciones,
} from './estado-situacion-financiera.types';

/**
 * Servicio HTTP del informe **Estado de situación financiera**.
 *
 * Sin paginación ni `totales/`, gemelo del de resultados: la presentación va en
 * `formal` y cambia la forma de la respuesta, así que se expone un método por
 * presentación.
 *
 * A diferencia de resultados, **sí sirve `pdf/`**, pero solo del formal: es el
 * estado listo para firmar, con su propio body (`buildBodyPdf`).
 *
 * De la base de la familia solo se reutilizan `exportUrl` y `pdfUrl`.
 */
@Injectable({ providedIn: 'root' })
export class EstadoSituacionFinancieraService extends MovimientoInformeService<InformeEstadoRow> {
  protected readonly endpoint = INFORME_CONTABLE_ENDPOINT.estadoSituacionFinanciera;

  /**
   * Body de la consulta y del Excel. El formal es un **corte**: no lleva
   * `fecha_desde` y sí `comparar` y `nivel`. La base es un rango y no lleva
   * ninguno de los dos (por eso `opciones` es opcional). Ninguno declara
   * `solo_con_saldo`, así que no viaja.
   */
  buildBodySituacion(
    presentacion: PresentacionSituacion,
    params: MovimientoInformeParams,
    opciones?: SituacionFormalOpciones,
  ): Record<string, unknown> {
    const { fecha_desde, fecha_hasta, filtros } = params;
    if (presentacion === 'formal') {
      return { formal: true, fecha_hasta, ...opciones, filtros };
    }
    return { formal: false, fecha_desde, fecha_hasta, filtros };
  }

  /** Body del PDF: el del formal, sin `formal`, que `pdf/` no declara (solo hay formal). */
  buildBodyPdf(
    params: MovimientoInformeParams,
    opciones: SituacionFormalOpciones,
  ): Record<string, unknown> {
    const { fecha_hasta, filtros } = params;
    return { fecha_hasta, ...opciones, filtros };
  }

  listaBase(params: MovimientoInformeParams): Observable<readonly InformeEstadoRow[]> {
    return this.post<readonly InformeEstadoRow[]>(
      this.endpoint,
      this.buildBodySituacion('base', params),
    );
  }

  listaFormal(
    params: MovimientoInformeParams,
    opciones: SituacionFormalOpciones,
  ): Observable<SituacionFormal> {
    return this.post<SituacionFormal>(
      this.endpoint,
      this.buildBodySituacion('formal', params, opciones),
    );
  }
}
