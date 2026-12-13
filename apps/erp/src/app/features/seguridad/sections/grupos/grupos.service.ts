import { Injectable } from '@angular/core';
import { Observable, forkJoin, map, of } from 'rxjs';
import {
  BaseHttpService,
  buildListBody,
  buildListParams,
  fetchAllPages,
  type FilterCondition,
  type ListQuery,
  type PaginatedResponse,
} from '@reddoc/core';
import type {
  DocumentoAcciones,
  DocumentoTipoOpcion,
  GrupoDocumento,
  GrupoDocumentoPayload,
  GrupoModelo,
  GrupoModeloAcciones,
  GrupoModeloPayload,
  GrupoPermiso,
  GrupoPermisoPayload,
  GrupoSeguridad,
  GrupoSeguridadPayload,
  ModeloOpcion,
  PermisoCatalogo,
} from './grupo.model';
import { TIPOS_MODELO_CON_PERMISO } from './grupo.model';

/**
 * Grupos de seguridad del tenant y lo que cada uno permite.
 *
 * Rutas bajo `/general/`, tenant-scoped, con la convención del ERP (`lista/`
 * por POST con `filtros`/`ordenamientos`, filtrables según `campos_filtrables`).
 * Leer lo puede cualquier miembro; escribir, solo el propietario o un
 * administrador (`EscribeAdministrador`): el 403 trae su motivo en `detail` y
 * los paneles lo muestran tal cual.
 */
@Injectable({ providedIn: 'root' })
export class SeguridadGruposService extends BaseHttpService {
  private readonly grupoPath = '/general/seguridad-grupo/';
  private readonly grupoDocumentoPath = '/general/seguridad-grupo-documento/';
  private readonly grupoModeloPath = '/general/seguridad-grupo-modelo/';
  private readonly grupoPermisoPath = '/general/seguridad-grupo-permiso/';
  private readonly permisoPath = '/general/seguridad-permiso/';
  private readonly modeloPath = '/general/modelo/';
  private readonly documentoTipoPath = '/general/documento-tipo/';

  // ── Grupo ─────────────────────────────────────────────────────────────────

  list(query: ListQuery): Observable<PaginatedResponse<GrupoSeguridad>> {
    return this.post<PaginatedResponse<GrupoSeguridad>>(
      this.grupoPath + 'lista/',
      buildListBody(query),
      buildListParams(query),
    );
  }

  /** Todos los grupos de la empresa, por nombre: los pide la ficha del usuario. */
  todos(): Observable<GrupoSeguridad[]> {
    return fetchAllPages((page) =>
      this.list({ filters: [], sort: [{ field: 'nombre', direction: 'asc' }], page: page - 1 }),
    );
  }

  getById(id: number): Observable<GrupoSeguridad> {
    return this.get<GrupoSeguridad>(`${this.grupoPath}${id}/`);
  }

  create(payload: GrupoSeguridadPayload): Observable<GrupoSeguridad> {
    return this.post<GrupoSeguridad>(this.grupoPath, payload);
  }

  update(id: number, payload: GrupoSeguridadPayload): Observable<GrupoSeguridad> {
    return this.put<GrupoSeguridad>(`${this.grupoPath}${id}/`, payload);
  }

  /** Baja de varios grupos; el listado avisa cualquier error (`errorToast: false`). */
  remove(ids: readonly number[]): Observable<void> {
    if (ids.length === 0) return of(undefined);
    return forkJoin(
      ids.map((id) => this.delete<void>(`${this.grupoPath}${id}/`, { errorToast: false })),
    ).pipe(map(() => undefined));
  }

  // ── Documentos del grupo ──────────────────────────────────────────────────

  /** Todos los tipos de documento del grupo: son pocos (hay ~40 tipos) y van de una vez. */
  documentosDelGrupo(grupoId: number): Observable<GrupoDocumento[]> {
    return fetchAllPages((page) =>
      this.listaDelGrupo<GrupoDocumento>(this.grupoDocumentoPath, grupoId, page),
    );
  }

  /** Las peticiones de la matriz las avisa el panel, para cualquier status. */
  agregarDocumento(payload: GrupoDocumentoPayload): Observable<GrupoDocumento> {
    return this.post<GrupoDocumento>(this.grupoDocumentoPath, payload, undefined, {
      errorToast: false,
    });
  }

  actualizarDocumento(id: number, cambios: Partial<DocumentoAcciones>): Observable<GrupoDocumento> {
    return this.patch<GrupoDocumento>(`${this.grupoDocumentoPath}${id}/`, cambios, {
      errorToast: false,
    });
  }

  quitarDocumento(id: number): Observable<void> {
    return this.delete<void>(`${this.grupoDocumentoPath}${id}/`, { errorToast: false });
  }

  /**
   * Catálogo de tipos de documento (`seleccionar/`, de a 50), con su aplicación.
   * Lo comparten el grupo y el usuario.
   */
  seleccionarDocumentoTipos(page: number): Observable<PaginatedResponse<DocumentoTipoOpcion>> {
    return this.get<PaginatedResponse<DocumentoTipoOpcion>>(
      this.documentoTipoPath + 'seleccionar/',
      { page },
    );
  }

  // ── Modelos del grupo ─────────────────────────────────────────────────────

  /** Todos los modelos del grupo: son pocos y la matriz los pinta de una vez. */
  modelosDelGrupo(grupoId: number): Observable<GrupoModelo[]> {
    return fetchAllPages((page) =>
      this.listaDelGrupo<GrupoModelo>(this.grupoModeloPath, grupoId, page),
    );
  }

  /** Las peticiones de la matriz las avisa el panel, para cualquier status. */
  agregarModelo(payload: GrupoModeloPayload): Observable<GrupoModelo> {
    return this.post<GrupoModelo>(this.grupoModeloPath, payload, undefined, {
      errorToast: false,
    });
  }

  actualizarModelo(id: number, cambios: Partial<GrupoModeloAcciones>): Observable<GrupoModelo> {
    return this.patch<GrupoModelo>(`${this.grupoModeloPath}${id}/`, cambios, {
      errorToast: false,
    });
  }

  quitarModelo(id: number): Observable<void> {
    return this.delete<void>(`${this.grupoModeloPath}${id}/`, { errorToast: false });
  }

  /**
   * Catálogo de modelos para agregar al grupo (`seleccionar/`, de a 50).
   *
   * Solo los tipos que se manejan con permisos (`GenModelo.TIPOS_CON_PERMISO`:
   * administrador y movimiento): el alta de cualquier otro responde 400.
   */
  seleccionarModelos(page: number): Observable<PaginatedResponse<ModeloOpcion>> {
    return this.get<PaginatedResponse<ModeloOpcion>>(this.modeloPath + 'seleccionar/', {
      tipo: TIPOS_MODELO_CON_PERMISO.join(','),
      page,
    });
  }

  // ── Permisos del grupo ────────────────────────────────────────────────────

  /** El catálogo completo: es finito y la pestaña lo lista entero. */
  catalogoPermisos(): Observable<PermisoCatalogo[]> {
    return fetchAllPages((page) =>
      this.post<PaginatedResponse<PermisoCatalogo>>(
        this.permisoPath + 'lista/',
        buildListBody({ filters: [], sort: [], page: page - 1 }),
        { page },
      ),
    );
  }

  permisosDelGrupo(grupoId: number): Observable<GrupoPermiso[]> {
    return fetchAllPages((page) =>
      this.listaDelGrupo<GrupoPermiso>(this.grupoPermisoPath, grupoId, page),
    );
  }

  darPermiso(payload: GrupoPermisoPayload): Observable<GrupoPermiso> {
    return this.post<GrupoPermiso>(this.grupoPermisoPath, payload, undefined, {
      errorToast: false,
    });
  }

  /** Para las filas que ya existen con `permitir: false` (vienen así sembradas). */
  actualizarPermiso(id: number, permitir: boolean): Observable<GrupoPermiso> {
    return this.patch<GrupoPermiso>(
      `${this.grupoPermisoPath}${id}/`,
      { permitir },
      { errorToast: false },
    );
  }

  quitarPermiso(id: number): Observable<void> {
    return this.delete<void>(`${this.grupoPermisoPath}${id}/`, { errorToast: false });
  }

  // ── Interno ───────────────────────────────────────────────────────────────

  /** `lista/` de un recurso hijo filtrada por el grupo (FK con `_id` al filtrar). */
  private listaDelGrupo<T>(
    path: string,
    grupoId: number,
    page: number,
  ): Observable<PaginatedResponse<T>> {
    const porGrupo: FilterCondition = { field: 'grupo_id', operator: 'eq', value: grupoId };
    return this.post<PaginatedResponse<T>>(
      path + 'lista/',
      buildListBody({
        filters: [porGrupo],
        sort: [{ field: 'id', direction: 'asc' }],
        page: page - 1,
      }),
      { page },
    );
  }
}
