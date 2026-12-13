import { Injectable } from '@angular/core';
import {
  INVENTARIO_INFORME_ENDPOINT,
  InventarioInformeService,
} from '../shared/inventario-informe.service';
import type { InventarioValorizado } from './inventario-valorizado.model';

/**
 * Servicio HTTP del informe **Inventario valorizado**.
 *
 * Toda la mecánica —la paginación, la forma del body de la lista y del Excel—
 * vive en `InventarioInformeService`; acá solo se declara el endpoint.
 *
 * Es el informe `existencia` con las columnas de costo: mismo saldo consolidado
 * por ítem, más costo promedio y costo total.
 *
 * Columnas confirmadas contra la respuesta real el 2026-12-13: la fila trae todos
 * los campos que pinta la tabla.
 */
@Injectable({ providedIn: 'root' })
export class InventarioValorizadoService extends InventarioInformeService<InventarioValorizado> {
  protected readonly endpoint = INVENTARIO_INFORME_ENDPOINT.inventarioValorizado;
}
