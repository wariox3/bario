import { Injectable } from '@angular/core';
import { MovimientoInformeService } from '../../shared/movimiento-informe.service';
import {
  INFORME_CONTABLE_ENDPOINT,
  type InformeCertificadoRow,
} from '../../shared/movimiento-informe.types';

/**
 * Servicio HTTP del informe **Certificado de retención**.
 *
 * Toda la mecánica —la página, los totales y el Excel sobre su endpoint,
 * el body común, la paginación por query params— vive en
 * `MovimientoInformeService`; acá solo se declara el endpoint.
 *
 * Es uno de los cuatro **planos**: no recorre el plan de cuentas, así que no
 * trae jerarquía ni subtotales y `totales/` suma todas sus filas.
 */
@Injectable({ providedIn: 'root' })
export class CertificadoRetencionService extends MovimientoInformeService<InformeCertificadoRow> {
  protected readonly endpoint = INFORME_CONTABLE_ENDPOINT.certificadoRetencion;
}
