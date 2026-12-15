import { Injectable } from '@angular/core';
import {
  INVENTARIO_INFORME_ENDPOINT,
  InventarioInformeService,
} from '../shared/inventario-informe.service';
import type { Existencia } from './existencia.model';

/**
 * Servicio HTTP del informe **Existencias**.
 *
 * Toda la mecánica —la paginación, la forma del body de la lista y del Excel—
 * vive en `InventarioInformeService`; acá solo se declara el endpoint.
 *
 * Una fila por ítem con el saldo
 * consolidado de todos los almacenes. Abrirlo por almacén es
 * `existencia-almacen`; con costos, `inventario-valorizado`.
 */
@Injectable({ providedIn: 'root' })
export class ExistenciaService extends InventarioInformeService<Existencia> {
  protected readonly endpoint = INVENTARIO_INFORME_ENDPOINT.existencia;
}
