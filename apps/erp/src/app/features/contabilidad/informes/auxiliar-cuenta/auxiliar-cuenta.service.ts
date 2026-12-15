import { Injectable } from '@angular/core';
import { MovimientoInformeService } from '../../shared/movimiento-informe.service';
import {
  INFORME_CONTABLE_ENDPOINT,
  type InformeAuxiliarCuentaRow,
} from '../../shared/movimiento-informe.types';

/**
 * Servicio HTTP del informe **Auxiliar de cuenta**.
 *
 * Toda la mecánica —la página, los totales y el Excel sobre su endpoint,
 * el body común, la paginación por query params— vive en
 * `MovimientoInformeService`; acá solo se declara el endpoint.
 *
 * Bajo cada auxiliar del plan cuelga una fila por asiento del rango, sin abrir
 * por tercero. Sus filas son las más angostas de los tres auxiliares: sobre las
 * del balance solo suman `movimiento_id`.
 */
@Injectable({ providedIn: 'root' })
export class AuxiliarCuentaService extends MovimientoInformeService<InformeAuxiliarCuentaRow> {
  protected readonly endpoint = INFORME_CONTABLE_ENDPOINT.auxiliarCuenta;
}
