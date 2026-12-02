import { Injectable } from '@angular/core';
import type { Observable } from 'rxjs';
import { BaseHttpService } from '@reddoc/core';
import type { ResumenPeriodo } from '@erp/features/documentos/resumen-periodo/resumen-periodo';
import type { ResumenNegocio } from './resumen-negocio.model';

export const RESUMEN_NEGOCIO_ENDPOINT = '/general/tarjeta/resumen-negocio/';

/** Resultado del mes o del año en curso y las carteras a hoy, en una sola petición. */
@Injectable({ providedIn: 'root' })
export class ResumenNegocioService extends BaseHttpService {
  obtener(periodo: ResumenPeriodo): Observable<ResumenNegocio> {
    return this.get<ResumenNegocio>(RESUMEN_NEGOCIO_ENDPOINT, { periodo });
  }
}
