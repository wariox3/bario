import { Injectable } from '@angular/core';
import { MovimientoInformeService } from '../../shared/movimiento-informe.service';
import {
  INFORME_CONTABLE_ENDPOINT,
  type InformeSaldosRow,
} from '../../shared/movimiento-informe.types';

/**
 * Servicio HTTP del informe **Balance de prueba**.
 *
 * Toda la mecánica —la página, los totales y el Excel sobre su endpoint,
 * el body común, la paginación por query params— vive en
 * `MovimientoInformeService`; acá solo se declara el endpoint.
 *
 * El balance no baja al detalle: sus filas son las del plan de cuentas (los
 * subtotales de clase, grupo y cuenta más cada auxiliar), sin terceros ni
 * movimientos.
 */
@Injectable({ providedIn: 'root' })
export class BalancePruebaService extends MovimientoInformeService<InformeSaldosRow> {
  protected readonly endpoint = INFORME_CONTABLE_ENDPOINT.balancePrueba;
}
