import type { Observable } from 'rxjs';
import type { PaginatedResponse } from '@reddoc/core';
import type { AplicacionOpcion } from '../../sections/grupos/grupo.model';
import type { ConsultaCatalogo } from '../pagina-remota/pagina-remota';

/**
 * Banderas de una fila de la matriz, por acción (`leer`, `crear`…). Cuáles son
 * las decide el host: 4 para un modelo, 6 para un tipo de documento.
 */
export type AccionesFila = Readonly<Record<string, boolean>>;

/**
 * Fila de la matriz, ya normalizada: la misma forma sea un modelo o un tipo de
 * documento, de un grupo o de un usuario.
 */
export interface FilaMatriz {
  /** Id de la fila en el backend (el que va en el `PATCH`/`DELETE`). */
  readonly id: number;
  /** Id de lo permitido: el modelo o el tipo de documento. */
  readonly item: number;
  readonly nombre: string;
  /** Banda en la que se pinta: la aplicación. */
  readonly grupo: string;
  readonly acciones: AccionesFila;
}

/** Opción del picker: algo que se puede sumar a la matriz. */
export interface OpcionMatriz {
  readonly id: number;
  readonly nombre: string;
  readonly grupo: string;
  /** Segunda línea de la opción (aplicación, tipo…). */
  readonly detalle: string;
}

/**
 * De dónde salen y adónde van las filas de la matriz. El host la arma con su
 * recurso (`seguridad-grupo-modelo/`, `seguridad-usuario-documento/`…) y
 * normaliza lo que responde.
 *
 * Las escrituras van con `errorToast: false`: la matriz avisa cualquier status.
 */
export interface MatrizFuente {
  /** Todas las filas del dueño (grupo o usuario): a lo sumo, una por ítem. */
  todas(): Observable<readonly FilaMatriz[]>;
  /** Una página de lo que se puede agregar. */
  catalogo(consulta: ConsultaCatalogo): Observable<PaginatedResponse<OpcionMatriz>>;
  /** Aplicaciones por las que se puede filtrar el catálogo. */
  aplicaciones(): Observable<readonly AplicacionOpcion[]>;
  /** Alta con estas banderas; devuelve la fila creada. */
  agregar(item: number, acciones: AccionesFila): Observable<FilaMatriz>;
  actualizar(id: number, cambios: AccionesFila): Observable<FilaMatriz>;
  quitar(id: number): Observable<void>;
}
