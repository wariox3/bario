import type { Observable } from 'rxjs';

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
  /** Orden de la banda (id de la aplicación, el orden del backend). */
  readonly grupoOrden: number;
  readonly acciones: AccionesFila;
}

/** Opción del picker: algo que se puede sumar a la matriz. */
export interface OpcionMatriz {
  readonly id: number;
  readonly nombre: string;
  readonly grupo: string;
  readonly grupoOrden: number;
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
  /** Todas las filas del dueño (grupo o usuario). */
  listar(): Observable<readonly FilaMatriz[]>;
  /** Lo que se puede agregar; se pide una vez, al abrir el picker. */
  catalogo(): Observable<readonly OpcionMatriz[]>;
  /** Alta con estas banderas; devuelve la fila creada. */
  agregar(item: number, acciones: AccionesFila): Observable<FilaMatriz>;
  actualizar(id: number, cambios: AccionesFila): Observable<FilaMatriz>;
  quitar(id: number): Observable<void>;
}
