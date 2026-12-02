import type { Observable } from 'rxjs';
import type { GrupoModeloAcciones, ModeloFila } from '../../sections/grupos/grupo.model';

/**
 * De dónde salen y adónde van las filas de la matriz de modelos. La matriz es la
 * misma para un grupo y para un usuario; solo cambia el recurso
 * (`seguridad-grupo-modelo/` o `seguridad-usuario-modelo/`) y a quién cuelga.
 *
 * Las escrituras van con `errorToast: false`: la matriz avisa cualquier status.
 */
export interface ModelosFuente {
  /** Todas las filas del dueño (grupo o usuario). */
  listar(): Observable<readonly ModeloFila[]>;
  /** Alta del modelo con estas banderas; devuelve la fila creada. */
  agregar(modeloId: number, acciones: GrupoModeloAcciones): Observable<ModeloFila>;
  actualizar(id: number, cambios: Partial<GrupoModeloAcciones>): Observable<ModeloFila>;
  quitar(id: number): Observable<void>;
}
