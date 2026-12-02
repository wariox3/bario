import { Injectable } from '@angular/core';
import type { Observable } from 'rxjs';
import { BaseHttpService } from '@reddoc/core';
import type { CarteraTipo } from '@erp/core/module-config';
import type { CarteraResumen } from './cartera-resumen.model';

/**
 * Tarjeta de cada cartera: cuentas por cobrar en Cartera y por pagar en
 * Tesorería. Misma respuesta en las dos; cada una exige su permiso de tarjeta.
 */
export const CARTERA_RESUMEN_ENDPOINT = {
  cobrar: '/cartera/tarjeta/resumen/',
  pagar: '/tesoreria/tarjeta/resumen/',
} as const satisfies Record<CarteraTipo, string>;

/**
 * Cifras de las cuentas por cobrar (`cobrar`, inicio de Cartera) o por pagar
 * (`pagar`, inicio de Tesorería). Mismos documentos que los informes de
 * pendientes.
 */
@Injectable({ providedIn: 'root' })
export class CarteraResumenService extends BaseHttpService {
  obtener(tipo: CarteraTipo): Observable<CarteraResumen> {
    return this.get<CarteraResumen>(CARTERA_RESUMEN_ENDPOINT[tipo]);
  }
}
