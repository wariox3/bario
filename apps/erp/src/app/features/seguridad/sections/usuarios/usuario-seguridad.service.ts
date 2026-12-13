import { Injectable } from '@angular/core';
import type { Observable } from 'rxjs';
import {
  BaseHttpService,
  buildListBody,
  fetchAllPages,
  type FilterCondition,
  type PaginatedResponse,
} from '@reddoc/core';
import type { DocumentoAcciones, GrupoModeloAcciones } from '../grupos/grupo.model';
import type {
  UsuarioDocumento,
  UsuarioDocumentoPayload,
  UsuarioGrupo,
  UsuarioGrupoPayload,
  UsuarioModelo,
  UsuarioModeloPayload,
  UsuarioPermiso,
  UsuarioPermisoPayload,
} from './usuario-seguridad.model';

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
  private readonly usuarioDocumentoPath = '/general/seguridad-usuario-documento/';
  private readonly usuarioGrupoPath = '/general/seguridad-usuario-grupo/';
  private readonly usuarioModeloPath = '/general/seguridad-usuario-modelo/';
  private readonly usuarioPermisoPath = '/general/seguridad-usuario-permiso/';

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

  // ── Documentos del usuario ────────────────────────────────────────────────

  /** Sus tipos de documento propios (no los que le dan sus grupos). */
  documentosDelUsuario(usuarioId: number): Observable<UsuarioDocumento[]> {
    return fetchAllPages((page) =>
      this.listaDelUsuario<UsuarioDocumento>(this.usuarioDocumentoPath, usuarioId, page),
    );
  }

  agregarDocumento(payload: UsuarioDocumentoPayload): Observable<UsuarioDocumento> {
    return this.post<UsuarioDocumento>(this.usuarioDocumentoPath, payload, undefined, {
      errorToast: false,
    });
  }

  actualizarDocumento(
    id: number,
    cambios: Partial<DocumentoAcciones>,
  ): Observable<UsuarioDocumento> {
    return this.patch<UsuarioDocumento>(`${this.usuarioDocumentoPath}${id}/`, cambios, {
      errorToast: false,
    });
  }

  quitarDocumento(id: number): Observable<void> {
    return this.delete<void>(`${this.usuarioDocumentoPath}${id}/`, { errorToast: false });
  }

  // ── Modelos del usuario ───────────────────────────────────────────────────

  /** Sus modelos propios (no los que le dan sus grupos): son pocos, de una vez. */
  modelosDelUsuario(usuarioId: number): Observable<UsuarioModelo[]> {
    return fetchAllPages((page) =>
      this.listaDelUsuario<UsuarioModelo>(this.usuarioModeloPath, usuarioId, page),
    );
  }

  agregarModelo(payload: UsuarioModeloPayload): Observable<UsuarioModelo> {
    return this.post<UsuarioModelo>(this.usuarioModeloPath, payload, undefined, {
      errorToast: false,
    });
  }

  actualizarModelo(id: number, cambios: Partial<GrupoModeloAcciones>): Observable<UsuarioModelo> {
    return this.patch<UsuarioModelo>(`${this.usuarioModeloPath}${id}/`, cambios, {
      errorToast: false,
    });
  }

  quitarModelo(id: number): Observable<void> {
    return this.delete<void>(`${this.usuarioModeloPath}${id}/`, { errorToast: false });
  }

  // ── Permisos del usuario ──────────────────────────────────────────────────

  /** Sus permisos propios (no los que le dan sus grupos). */
  permisosDelUsuario(usuarioId: number): Observable<UsuarioPermiso[]> {
    return fetchAllPages((page) =>
      this.listaDelUsuario<UsuarioPermiso>(this.usuarioPermisoPath, usuarioId, page),
    );
  }

  darPermiso(payload: UsuarioPermisoPayload): Observable<UsuarioPermiso> {
    return this.post<UsuarioPermiso>(this.usuarioPermisoPath, payload, undefined, {
      errorToast: false,
    });
  }

  actualizarPermiso(id: number, permitir: boolean): Observable<UsuarioPermiso> {
    return this.patch<UsuarioPermiso>(
      `${this.usuarioPermisoPath}${id}/`,
      { permitir },
      { errorToast: false },
    );
  }

  quitarPermiso(id: number): Observable<void> {
    return this.delete<void>(`${this.usuarioPermisoPath}${id}/`, { errorToast: false });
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
