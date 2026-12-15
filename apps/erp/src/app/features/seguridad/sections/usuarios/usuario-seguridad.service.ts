import { Injectable } from '@angular/core';
import type { Observable } from 'rxjs';
import {
  BaseHttpService,
  buildListBody,
  buildListParams,
  type FilterCondition,
  type ListQuery,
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

  /** Una página (0-based): la empresa crea los grupos que quiera, así que no tienen tope. */
  gruposDelUsuario(
    usuarioId: number,
    pagina: number,
    filtros: readonly FilterCondition[] = [],
  ): Observable<PaginatedResponse<UsuarioGrupo>> {
    const porUsuario: FilterCondition = { field: 'usuario_id', operator: 'eq', value: usuarioId };
    const query: ListQuery = { filters: [porUsuario, ...filtros], sort: [], page: pagina };
    return this.post<PaginatedResponse<UsuarioGrupo>>(
      this.usuarioGrupoPath + 'lista/',
      buildListBody(query),
      buildListParams(query),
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
  documentosDelUsuario(usuarioId: number): Observable<readonly UsuarioDocumento[]> {
    return this.todasDelUsuario<UsuarioDocumento>(this.usuarioDocumentoPath, usuarioId);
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

  /** Sus modelos propios (no los que le dan sus grupos). */
  modelosDelUsuario(usuarioId: number): Observable<readonly UsuarioModelo[]> {
    return this.todasDelUsuario<UsuarioModelo>(this.usuarioModeloPath, usuarioId);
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
  permisosDelUsuario(usuarioId: number): Observable<readonly UsuarioPermiso[]> {
    return this.todasDelUsuario<UsuarioPermiso>(this.usuarioPermisoPath, usuarioId);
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

  /**
   * Todas las filas de un recurso del usuario, en el orden del backend (por
   * aplicación). `usuario/` no pagina a propósito: hay a lo sumo una por ítem del catálogo.
   */
  private todasDelUsuario<T>(path: string, usuarioId: number): Observable<readonly T[]> {
    return this.get<readonly T[]>(path + 'usuario/', { usuario_id: usuarioId });
  }
}
