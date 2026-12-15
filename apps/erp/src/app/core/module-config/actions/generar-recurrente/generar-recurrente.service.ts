import { Injectable } from '@angular/core';
import type { Observable } from 'rxjs';
import {
  BaseHttpService,
  buildListBody,
  buildListParams,
  type ListQuery,
  type PaginatedResponse,
} from '@reddoc/core';

/**
 * Módulo dueño del documento que se genera. Cada uno publica su propio proceso
 * (`/<modulo>/proceso/generar-recurrente/`) y exige su permiso
 * `generar_recurrente`: el backend rechaza un destino de otro módulo.
 */
export type ModuloRecurrente = 'venta' | 'compra';

/**
 * Endpoint de generación desde **plantillas recurrentes** del módulo. Resuelve
 * solo qué hacer con cada plantilla según su tipo (16/32 se copian enteras y se
 * emiten con fecha de hoy; 34, contrato de servicio, recorta sus detalles a la
 * ventana del período). Reemplaza a `general/documento/generar-recurrente/`,
 * que el backend conserva como ruta anterior.
 */
export function generarRecurrenteEndpoint(modulo: ModuloRecurrente): string {
  return `/${modulo}/proceso/generar-recurrente/`;
}

/** Listado genérico de cabeceras, de donde salen las plantillas a elegir. */
const DOCUMENTO_LISTA_ENDPOINT = '/general/documento/lista/';

/**
 * Payload de `POST /<modulo>/proceso/generar-recurrente/`.
 *
 * Las plantillas se eligen con `documento_tipo_origen` (todas las de ese tipo),
 * con `documento_ids`, o con los dos a la vez —los ids acotan la selección del
 * tipo—; hay que mandar al menos uno. De ahí que "generar todos" mande el tipo
 * con `documento_ids` vacío y "generar seleccionados" mande los dos.
 *
 * `mes`/`anio` son el período de los documentos que se crean. Los tipos
 * recurrentes comerciales (16 y 32) los ignoran —nacen con fecha de hoy y
 * vencen a los días del plazo de pago del origen—, pero el contrato de servicio
 * (34) los necesita para recortar sus detalles.
 *
 * El backend **no acepta filtros**: sin `documento_ids`, "todos" son todas las
 * plantillas del tipo, no las que la persona tenga filtradas en el listado.
 */
export interface GenerarRecurrentePayload {
  /** Tipo de las plantillas recurrentes (origen). */
  readonly documento_tipo_origen: number;
  /** Tipo del documento real que se crea (destino). */
  readonly documento_tipo_destino: number;
  /** Plantillas seleccionadas en el listado; vacío ⇒ todas las del tipo. */
  readonly documento_ids: readonly number[];
  readonly mes: number;
  readonly anio: number;
  /**
   * Requerido. `true`: solo toma las plantillas con fecha hasta el último día
   * del período y avanza la fecha de cada una al mes siguiente, así que repetir
   * el período no las vuelve a tomar. `false`: genera todas las elegidas sin
   * mirar su fecha y sin moverla.
   */
  readonly validar_fechas: boolean;
}

/**
 * Respuesta de `POST /<modulo>/proceso/generar-recurrente/`: la cantidad de
 * documentos creados. Es una sola transacción —si uno falla no se crea
 * ninguno—, así que `generados` es todo o nada.
 */
export interface GenerarRecurrenteResponse {
  readonly generados: number;
}

/** Fila de `general/documento/lista/` que pinta el modal de elegir plantilla. */
export interface PlantillaRecurrenteRow {
  readonly id: number;
  readonly fecha: string;
  readonly contacto_numero_identificacion: string | null;
  readonly contacto_nombre_corto: string | null;
  readonly subtotal: string;
  readonly impuesto: string;
  readonly total: string;
}

/**
 * Servicio HTTP de la acción "generar recurrente".
 *
 * Genera documentos reales a partir de las plantillas recurrentes.
 * `tenantScoped` queda en su default `true`: el endpoint vive en el schema del
 * tenant, igual que el resto del framework de documentos (`/general/...`).
 */
@Injectable({ providedIn: 'root' })
export class GenerarRecurrenteService extends BaseHttpService {
  generar(
    modulo: ModuloRecurrente,
    payload: GenerarRecurrentePayload,
  ): Observable<GenerarRecurrenteResponse> {
    return this.post<GenerarRecurrenteResponse>(generarRecurrenteEndpoint(modulo), payload);
  }

  /**
   * Plantillas recurrentes de un tipo, paginadas. `query.filters` ya debe traer
   * el filtro del tipo en el orden correcto: el backend encadena los filtros en
   * secuencia, así que quien arma un `OR` decide dónde va el `documento_tipo_id`.
   */
  listarPlantillas(query: ListQuery): Observable<PaginatedResponse<PlantillaRecurrenteRow>> {
    return this.post<PaginatedResponse<PlantillaRecurrenteRow>>(
      DOCUMENTO_LISTA_ENDPOINT,
      buildListBody(query),
      buildListParams(query),
    );
  }
}
