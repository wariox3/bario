import { Injectable } from '@angular/core';
import type { Observable } from 'rxjs';
import { BaseHttpService } from '@reddoc/core';
import type {
  SalarioMinimoAplicarPayload,
  SalarioMinimoAplicarResult,
  SalarioMinimoVistaPrevia,
} from './actualizar-salario-minimo.model';

/** Vista previa: los valores configurados y el conteo de contratos. No guarda nada. */
export const SALARIO_MINIMO_ENDPOINT = '/humano/proceso/actualizar-salario-minimo/';

/** Aplica los valores nuevos a la configuración y a los contratos. */
export const SALARIO_MINIMO_APLICAR_ENDPOINT = `${SALARIO_MINIMO_ENDPOINT}aplicar/`;

/**
 * Servicio HTTP del proceso **Actualizar salario mínimo**. Los dos endpoints
 * exigen el permiso 44002.
 *
 * `tenantScoped` queda en su default `true`, como el resto de `/humano/...`.
 */
@Injectable({ providedIn: 'root' })
export class ActualizarSalarioMinimoService extends BaseHttpService {
  /** Se pide al entrar: sin el permiso, su 403 reemplaza la pantalla. */
  vistaPrevia(): Observable<SalarioMinimoVistaPrevia> {
    return this.post<SalarioMinimoVistaPrevia>(SALARIO_MINIMO_ENDPOINT, {}, undefined, {
      pageContent: true,
    });
  }

  /**
   * Cambia la configuración y sube al nuevo mínimo los contratos sin terminar que
   * ganan menos, sin aprendices ni practicantes. Todo o nada.
   */
  aplicar(payload: SalarioMinimoAplicarPayload): Observable<SalarioMinimoAplicarResult> {
    return this.post<SalarioMinimoAplicarResult>(SALARIO_MINIMO_APLICAR_ENDPOINT, payload);
  }
}
