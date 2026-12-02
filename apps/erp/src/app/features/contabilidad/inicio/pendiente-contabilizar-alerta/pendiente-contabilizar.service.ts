import { Injectable } from '@angular/core';
import type { Observable } from 'rxjs';
import { BaseHttpService } from '@reddoc/core';

export const PENDIENTE_CONTABILIZAR_ENDPOINT = '/contabilidad/tarjeta/pendiente-contabilizar/';

/** Respuesta de `GET contabilidad/tarjeta/pendiente-contabilizar/`. */
export interface PendienteContabilizar {
  /** Periodo que resolvió el backend, `AAAAMM`. */
  readonly periodo_id: number;
  /** Documentos aprobados, no anulados y sin contabilizar con fecha contable en el periodo. */
  readonly cantidad: number;
}

/** Cuántos documentos del periodo quedan sin contabilizar. */
@Injectable({ providedIn: 'root' })
export class PendienteContabilizarService extends BaseHttpService {
  /** El backend resuelve el periodo; no se le manda `periodo_id`. */
  obtener(): Observable<PendienteContabilizar> {
    return this.get<PendienteContabilizar>(PENDIENTE_CONTABILIZAR_ENDPOINT);
  }
}
