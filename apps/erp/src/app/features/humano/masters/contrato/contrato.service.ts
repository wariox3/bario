import { Injectable } from '@angular/core';
import { Observable, forkJoin, map } from 'rxjs';
import {
  BaseHttpService,
  buildListBody,
  buildListParams,
  type ListQuery,
  type PaginatedResponse,
} from '@reddoc/core';
import type { Liquidacion } from '@erp/features/humano/proceso/liquidacion/liquidacion.model';
import type { Contrato, ContratoPayload } from './contrato.model';

@Injectable({ providedIn: 'root' })
export class ContratoService extends BaseHttpService {
  private readonly resourcePath = '/humano/contrato/';

  list(query: ListQuery): Observable<PaginatedResponse<Contrato>> {
    return this.post<PaginatedResponse<Contrato>>(
      this.resourcePath + 'lista/',
      buildListBody(query),
      buildListParams(query),
    );
  }

  getById(id: number): Observable<Contrato> {
    return this.get<Contrato>(`${this.resourcePath}${id}/`);
  }

  create(payload: ContratoPayload): Observable<Contrato> {
    return this.post<Contrato>(this.resourcePath, payload);
  }

  update(id: number, payload: ContratoPayload): Observable<Contrato> {
    return this.put<Contrato>(`${this.resourcePath}${id}/`, payload);
  }

  /** Importación masiva desde un archivo Excel. */
  importar(file: File): Observable<unknown> {
    return this.postFile<unknown>(`${this.resourcePath}importar/`, file);
  }

  remove(ids: readonly number[]): Observable<void> {
    if (ids.length === 0) {
      return new Observable<void>((subscriber) => {
        subscriber.next();
        subscriber.complete();
      });
    }
    const deletions = ids.map((id) =>
      this.delete<void>(`${this.resourcePath}${id}/`, { errorToast: false }),
    );
    return forkJoin(deletions).pipe(map(() => undefined));
  }

  // ── Terminación ───────────────────────────────────────────────────────────

  /**
   * Termina el contrato.
   *
   * **No es un `update` más**: el backend cierra el contrato y con eso **fabrica
   * la liquidación** del empleado. Por eso vive acá y no en el formulario, y por
   * eso la pantalla confirma diciendo qué va a pasar.
   *
   * Responde la **liquidación ya calculada**: el modal la muestra y ofrece abrirla.
   */
  terminar(payload: TerminarContratoPayload): Observable<Liquidacion> {
    return this.post<Liquidacion>(`${this.resourcePath}terminar/`, payload);
  }

  /**
   * Corrige las fechas de último pago, también en un contrato terminado.
   *
   * Tiene endpoint propio porque el editar del contrato rechaza cambiarlas. Viajan
   * **solo las que cambian**; `null` es "sin pago previo". No recalcula la
   * liquidación: si ya existe, hay que reliquidarla.
   */
  actualizarFechasUltimoPago(payload: FechasUltimoPagoPayload): Observable<Contrato> {
    return this.patch<Contrato>(`${this.resourcePath}fechas-ultimo-pago/`, payload);
  }
}

/**
 * Lo que pide `terminar/`: cuándo y por qué se cierra el contrato.
 *
 * ⚠️ **Acá las FK sí llevan `_id`**, al revés que en el `PUT` del contrato. Es una
 * acción con su propio serializer de request (`TerminarContratoRequest` en el
 * schema), no el del modelo, y los tres campos son obligatorios. Se portó sin
 * sufijo siguiendo la convención general y el backend respondió 400.
 */
export interface TerminarContratoPayload {
  readonly contrato_id: number;
  readonly fecha_terminacion: string | null;
  readonly motivo_terminacion_id: number | null;
}

/** Las cuatro fechas de último pago del contrato. */
export interface FechasUltimoPago {
  readonly fecha_ultimo_pago: string | null;
  readonly fecha_ultimo_pago_prima: string | null;
  readonly fecha_ultimo_pago_cesantia: string | null;
  readonly fecha_ultimo_pago_vacacion: string | null;
}

/** Lo que pide `fechas-ultimo-pago/`: el contrato y solo las fechas que cambian. */
export interface FechasUltimoPagoPayload extends Partial<FechasUltimoPago> {
  readonly contrato_id: number;
}
