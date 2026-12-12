import { Injectable } from '@angular/core';
import type { Observable } from 'rxjs';
import { BaseHttpService } from '@reddoc/core';
import type { RegenerarAfectadoModulo, RegenerarAfectadoResult } from './regenerar-afectado.model';

/**
 * Servicio HTTP del proceso **Regenerar afectado**.
 *
 * Dispara un `POST` sin payload a `<modulo>/proceso/regenerar-afectado/`, que
 * recalcula `afectado` y `pendiente` de las líneas de los documentos de ese
 * módulo. Es una operación de mantenimiento idempotente.
 *
 * `tenantScoped` queda en su default `true`: el endpoint vive en el schema del
 * tenant.
 */
@Injectable({ providedIn: 'root' })
export class RegenerarAfectadoService extends BaseHttpService {
  regenerar(modulo: RegenerarAfectadoModulo): Observable<RegenerarAfectadoResult> {
    return this.post<RegenerarAfectadoResult>(`/${modulo}/proceso/regenerar-afectado/`, {});
  }
}
