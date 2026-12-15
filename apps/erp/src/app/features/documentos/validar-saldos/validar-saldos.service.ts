import { Injectable } from '@angular/core';
import type { Observable } from 'rxjs';
import { BaseHttpService } from '@reddoc/core';
import type { CarteraTipo } from '@erp/core/module-config';
import type { ValidarSaldosResult } from './validar-saldos.model';

/**
 * Endpoint del proceso por cartera: cada módulo valida la suya. Cartera revisa
 * las cuentas por cobrar y Tesorería las por pagar.
 */
const VALIDAR_SALDOS_ENDPOINT = {
  cobrar: '/cartera/proceso/validar-cartera/',
  pagar: '/tesoreria/proceso/validar-cartera/',
} as const satisfies Record<CarteraTipo, string>;

/**
 * Servicio HTTP del proceso **Validar saldos**.
 *
 * Un `POST` sin payload: el backend recalcula `pago`, `afectado` y `pendiente`
 * desde su origen, corrige los que no cuadran y responde solo si corrió
 * (`{ ejecutado }`).
 *
 * `tenantScoped` queda en su default `true`: el endpoint vive en el schema del
 * tenant.
 */
@Injectable({ providedIn: 'root' })
export class ValidarSaldosService extends BaseHttpService {
  validar(tipo: CarteraTipo): Observable<ValidarSaldosResult> {
    return this.post<ValidarSaldosResult>(VALIDAR_SALDOS_ENDPOINT[tipo], {});
  }
}
