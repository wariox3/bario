import { Injectable } from '@angular/core';
import { MovimientoInformeService } from '../../shared/movimiento-informe.service';
import {
  INFORME_CONTABLE_ENDPOINT,
  type InformeAuxiliarContactoRow,
} from '../../shared/movimiento-informe.types';

/**
 * Servicio HTTP del informe **Auxiliar por contacto**.
 *
 * Toda la mecánica —la página, los totales y el Excel sobre su endpoint,
 * el body común, la paginación por query params— vive en
 * `MovimientoInformeService`; acá solo se declara el endpoint.
 *
 * Bajo cada auxiliar del plan va **cada tercero seguido de sus asientos**, a
 * diferencia del auxiliar general, que agrupa primero todos los terceros y
 * después todos los movimientos.
 */
@Injectable({ providedIn: 'root' })
export class AuxiliarContactoService extends MovimientoInformeService<InformeAuxiliarContactoRow> {
  protected readonly endpoint = INFORME_CONTABLE_ENDPOINT.auxiliarContacto;
}
