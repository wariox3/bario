import { Injectable } from '@angular/core';
import { MovimientoInformeService } from '../../shared/movimiento-informe.service';
import {
  INFORME_CONTABLE_ENDPOINT,
  type InformeMovimientoRow,
} from '../../shared/movimiento-informe.types';

/**
 * Servicio HTTP del informe **Auxiliar general**.
 *
 * Toda la mecánica —la página, los totales y el Excel sobre su endpoint,
 * el body común, la paginación por query params— vive en
 * `MovimientoInformeService`; acá solo se declara el endpoint.
 *
 * Es el más detallado de los cinco informes jerárquicos: bajo cada auxiliar del
 * plan vienen primero sus **terceros** y después todos sus **movimientos**, con
 * comprobante, número y fecha. Por eso sus filas son `InformeMovimientoRow`, el
 * tipo más ancho de la familia.
 */
@Injectable({ providedIn: 'root' })
export class AuxiliarGeneralService extends MovimientoInformeService<InformeMovimientoRow> {
  protected readonly endpoint = INFORME_CONTABLE_ENDPOINT.auxiliarGeneral;
}
