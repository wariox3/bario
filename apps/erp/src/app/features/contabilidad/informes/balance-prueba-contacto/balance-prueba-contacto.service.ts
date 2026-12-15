import { Injectable } from '@angular/core';
import { MovimientoInformeService } from '../../shared/movimiento-informe.service';
import {
  INFORME_CONTABLE_ENDPOINT,
  type InformeContactoRow,
} from '../../shared/movimiento-informe.types';

/**
 * Servicio HTTP del informe **Balance de prueba por contacto**.
 *
 * Toda la mecánica —la página, los totales y el Excel sobre su endpoint,
 * el body común, la paginación por query params— vive en
 * `MovimientoInformeService`; acá solo se declara el endpoint.
 *
 * Bajo cada auxiliar del plan cuelga una fila `TERCERO` por contacto con
 * movimiento en esa cuenta; no baja hasta el asiento. Por eso sus filas son
 * `InformeContactoRow` y no la del auxiliar general.
 */
@Injectable({ providedIn: 'root' })
export class BalancePruebaContactoService extends MovimientoInformeService<InformeContactoRow> {
  protected readonly endpoint = INFORME_CONTABLE_ENDPOINT.balancePruebaContacto;
}
