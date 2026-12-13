import { Injectable } from '@angular/core';
import {
  INVENTARIO_INFORME_ENDPOINT,
  InventarioInformeService,
} from '../shared/inventario-informe.service';
import type { HistorialMovimiento } from './historial-movimiento.model';

/**
 * Servicio HTTP del informe **Historial de movimiento**.
 *
 * Toda la mecánica —la paginación, la forma del body de la lista y del Excel—
 * vive en `InventarioInformeService`; acá solo se declara el endpoint.
 *
 * El único que no parte del ítem: lista las **líneas de documento** que movieron
 * inventario, sobre `GenDocumentoDetalle`.
 *
 * **Columnas sin confirmar**: el schema solo declara el serializer del informe
 * por defecto, así que la fila de este se mantiene como estaba hasta que backend
 * publique sus campos. Ver `PENDIENTES.md`.
 */
@Injectable({ providedIn: 'root' })
export class HistorialMovimientoService extends InventarioInformeService<HistorialMovimiento> {
  protected readonly endpoint = INVENTARIO_INFORME_ENDPOINT.historialMovimiento;
}
