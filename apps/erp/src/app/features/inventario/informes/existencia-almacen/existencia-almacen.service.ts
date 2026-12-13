import { Injectable } from '@angular/core';
import {
  INVENTARIO_INFORME_ENDPOINT,
  InventarioInformeService,
} from '../shared/inventario-informe.service';
import type { ExistenciaAlmacen } from './existencia-almacen.model';

/**
 * Servicio HTTP del informe **Existencias por almacén**.
 *
 * Toda la mecánica —la paginación, la forma del body de la lista y del Excel—
 * vive en `InventarioInformeService`; acá solo se declara el endpoint.
 *
 * Abre el saldo por almacén: una fila por ítem y almacén, sobre
 * `InvExistencia`. El consolidado por ítem es `existencia`.
 *
 * La fila quedó verificada contra la respuesta real: ver `ExistenciaAlmacen`.
 */
@Injectable({ providedIn: 'root' })
export class ExistenciaAlmacenService extends InventarioInformeService<ExistenciaAlmacen> {
  protected readonly endpoint = INVENTARIO_INFORME_ENDPOINT.existenciaAlmacen;
}
