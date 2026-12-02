import type { CarteraResumen } from '@erp/features/documentos/cartera-resumen/cartera-resumen.model';
import type { ResultadoResumen } from './resultado-resumen/resultado-resumen.model';

/**
 * Respuesta de `GET general/tarjeta/resumen-negocio/?periodo=`: el resultado
 * del período en curso y, aparte, las dos carteras **a hoy** (no dependen de
 * `periodo`). Es lo único que pide el inicio de General: las carteras salen de
 * acá y no de las tarjetas de Cartera y Tesorería, que exigen otro permiso.
 */
export interface ResumenNegocio extends ResultadoResumen {
  /** Cuentas por cobrar. */
  readonly cartera: CarteraResumen;
  /** Cuentas por pagar. */
  readonly tesoreria: CarteraResumen;
}
