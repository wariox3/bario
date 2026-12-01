import { Injectable } from '@angular/core';
import type { Observable } from 'rxjs';
import {
  BaseHttpService,
  buildListBody,
  fetchAllPages,
  type FilterCondition,
  type PaginatedResponse,
} from '@reddoc/core';
import type { UsuarioGrupo, UsuarioGrupoPayload } from './usuario-seguridad.model';

/**
 * Grupos y permisos de un usuario dentro de la empresa.
 *
 * A diferencia de `SeguridadUsuariosService` (membresía, schema público), esto
 * es tenant-scoped: rutas bajo `/general/` con `X-Tenant`. Leer lo puede
 * cualquier miembro; escribir, solo el propietario o un administrador
 * (`EscribeAdministrador`). Los paneles avisan cualquier error de escritura
 * (`errorToast: false`).
 */
@Injectable({ providedIn: 'root' })
export class UsuarioSeguridadService extends BaseHttpService {
  private readonly usuarioGrupoPath = '/general/seguridad-usuario-grupo/';

  // ── Grupos del usuario ────────────────────────────────────────────────────

  gruposDelUsuario(usuarioId: number): Observable<UsuarioGrupo[]> {
    return fetchAllPages((page) =>
      this.listaDelUsuario<UsuarioGrupo>(this.usuarioGrupoPath, usuarioId, page),
    );
  }

  /** Sin PUT: la fila es solo el par (usuario, grupo); se crea o se borra. */
  asignarGrupo(payload: UsuarioGrupoPayload): Observable<UsuarioGrupo> {
    return this.post<UsuarioGrupo>(this.usuarioGrupoPath, payload, undefined, {
      errorToast: false,
    });
  }

  quitarGrupo(id: number): Observable<void> {
    return this.delete<void>(`${this.usuarioGrupoPath}${id}/`, { errorToast: false });
  }

  // ── Interno ───────────────────────────────────────────────────────────────

  /** `lista/` de un recurso del usuario (`usuario_id` no es FK: va sin `_id` extra). */
  private listaDelUsuario<T>(
    path: string,
    usuarioId: number,
    page: number,
  ): Observable<PaginatedResponse<T>> {
    const porUsuario: FilterCondition = { field: 'usuario_id', operator: 'eq', value: usuarioId };
    return this.post<PaginatedResponse<T>>(
      path + 'lista/',
      buildListBody({
        filters: [porUsuario],
        sort: [{ field: 'id', direction: 'asc' }],
        page: page - 1,
      }),
      { page },
    );
  }
}
