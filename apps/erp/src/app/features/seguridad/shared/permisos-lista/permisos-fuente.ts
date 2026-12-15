import type { Observable } from 'rxjs';
import type { PaginatedResponse } from '@reddoc/core';
import type { PermisoFila } from '../../sections/grupos/grupo.model';

/**
 * De dónde salen y adónde van las filas de la lista de permisos. La lista es la
 * misma para un grupo y para un usuario; solo cambia el recurso
 * (`seguridad-grupo-permiso/` o `seguridad-usuario-permiso/`) y a quién cuelga.
 *
 * Las escrituras van con `errorToast: false`: la lista avisa cualquier status.
 */
export interface PermisosFuente {
  /** Una página (0-based) de lo que el dueño tiene permitido (`permitir: true`). */
  listar(pagina: number): Observable<PaginatedResponse<PermisoFila>>;
  /**
   * De esos permisos (una página del catálogo), las filas que ya existen, también
   * las sembradas con `permitir: false`: esas se reactivan en vez de crearse.
   */
  asignadas(permisos: readonly number[]): Observable<readonly PermisoFila[]>;
  /** Alta con `permitir: true`; devuelve la fila creada. */
  dar(permisoId: number): Observable<PermisoFila>;
  /** Para una fila que ya existía con `permitir: false`. */
  actualizar(id: number, permitir: boolean): Observable<PermisoFila>;
  quitar(id: number): Observable<void>;
}
