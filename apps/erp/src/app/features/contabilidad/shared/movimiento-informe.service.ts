import type { Observable } from 'rxjs';
import { BaseHttpService, LIST_PAGINATION_PARAMS, type PaginatedResponse } from '@reddoc/core';
import type {
  InformeContableEndpoint,
  InformeTotales,
  MovimientoInformeParams,
} from './movimiento-informe.types';

/**
 * Base de los servicios de los informes contables.
 *
 * Cada informe solo declara su `endpoint`; toda la mecánica —la página, los
 * totales, el Excel, la paginación por query params y el body común— vive acá.
 * Un informe de esta familia son unas diez líneas.
 *
 * Con el **mismo body** el endpoint sirve tres cosas:
 *
 * | Qué      | Dónde              | Body                 |
 * | -------- | ------------------ | -------------------- |
 * | Página   | `<endpoint>?page=` | el común             |
 * | Excel    | `<endpoint>`       | el común + `excel`   |
 * | Totales  | `<endpoint>totales/` | el común           |
 *
 * El PDF (`<endpoint>pdf/`) **solo lo sirve el certificado de retención** (y el
 * formal de situación financiera, con su propio body): ver `pdfUrl`.
 *
 * El body va plano (`{ fecha_desde, fecha_hasta, solo_con_saldo, filtros }`) y
 * la respuesta es una página, no el informe entero.
 *
 * No se manda `ordenamientos`: el endpoint no lo acepta (el orden lo fija el
 * agrupado, por código de cuenta).
 *
 * Tenant-scoped por defecto (lo hereda de `BaseHttpService`).
 */
export abstract class MovimientoInformeService<TRow> extends BaseHttpService {
  /** Endpoint del informe, de `INFORME_CONTABLE_ENDPOINT`. */
  protected abstract readonly endpoint: InformeContableEndpoint;

  /**
   * URL de la descarga de Excel (la usa `FileDownloadService`): el mismo
   * endpoint de la consulta, con `excel: true` en el body. Getter y no campo
   * porque `endpoint` lo declara la subclase y no existe aún al construir la base.
   */
  get exportUrl(): string {
    return this.endpoint;
  }

  /**
   * URL de la impresión en PDF, con el mismo verbo y body que la consulta.
   *
   * **No es de la familia entera**: solo existe para el certificado de retención
   * —una hoja por tercero— y para el formal de situación financiera. Por eso el
   * botón se enciende informe por informe con `soportaPdf` y no de una vez en la
   * botonera.
   */
  get pdfUrl(): string {
    return `${this.endpoint}pdf/`;
  }

  /**
   * Body común a la página, los totales y las descargas. Público porque la
   * descarga la dispara la página con `FileDownloadService`, que necesita el
   * mismo body que la consulta.
   */
  buildBody(params: MovimientoInformeParams): Record<string, unknown> {
    return { ...params };
  }

  /** Una página (0-based) del informe. */
  list(params: MovimientoInformeParams, page: number): Observable<PaginatedResponse<TRow>> {
    return this.post<PaginatedResponse<TRow>>(
      this.endpoint,
      this.buildBody(params),
      { [LIST_PAGINATION_PARAMS.page]: page + 1 },
      { pageContent: true },
    );
  }

  /**
   * Totales de cuadre del informe **completo**. Van aparte porque la consulta
   * pagina: sumar las filas recibidas daría el total de la página, no el del
   * informe. El backend suma solo las filas de tipo `AUXILIAR`.
   */
  totales(params: MovimientoInformeParams): Observable<InformeTotales> {
    return this.post<InformeTotales>(
      `${this.endpoint}totales/`,
      this.buildBody(params),
      undefined,
      {
        pageContent: true,
      },
    );
  }
}
