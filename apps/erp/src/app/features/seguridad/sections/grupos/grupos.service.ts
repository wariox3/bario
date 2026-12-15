import { Injectable } from '@angular/core';
import { Observable, forkJoin, map, of } from 'rxjs';
import {
  BaseHttpService,
  buildListBody,
  buildListParams,
  type FilterCondition,
  type ListQuery,
  type PaginatedResponse,
  type SortSpec,
} from '@reddoc/core';
import type { ConsultaCatalogo } from '../../shared/pagina-remota/pagina-remota';
import type {
  AplicacionOpcion,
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

/** Por aplicación y nombre; el id desempata para que las páginas sean estables. */
const ORDEN_CATALOGO: readonly SortSpec[] = [
  { field: 'aplicacion_id', direction: 'asc' },
  { field: 'nombre', direction: 'asc' },
  { field: 'id', direction: 'asc' },
];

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

  /**
   * Aplicaciones para filtrar los catálogos. Son 9 fijas y `seleccionar/` pagina
   * de a 50: caben en una sola página.
   */
  aplicaciones(): Observable<readonly AplicacionOpcion[]> {
    return this.get<PaginatedResponse<AplicacionOpcion>>('/general/aplicacion/seleccionar/').pipe(
      map((respuesta) => respuesta.results),
    );
  }

  // ── Documentos del grupo ──────────────────────────────────────────────────

  documentosDelGrupo(grupoId: number): Observable<readonly GrupoDocumento[]> {
    return this.todasDelGrupo<GrupoDocumento>(this.grupoDocumentoPath, grupoId);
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
   * El catálogo de tipos de documento completo, en el orden del backend (id). Lo
   * comparten el grupo y el usuario. `configuracion/` no pagina a propósito.
   */
  catalogoDocumentoTipos(): Observable<readonly DocumentoTipoOpcion[]> {
    return this.get<readonly DocumentoTipoOpcion[]>(this.documentoTipoPath + 'configuracion/');
  }

  // ── Modelos del grupo ─────────────────────────────────────────────────────

  modelosDelGrupo(grupoId: number): Observable<readonly GrupoModelo[]> {
    return this.todasDelGrupo<GrupoModelo>(this.grupoModeloPath, grupoId);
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
   * Una página del catálogo de modelos para agregar; la búsqueda y la aplicación
   * las filtra el backend.
   *
   * Solo los tipos que se manejan con permisos (`GenModelo.TIPOS_CON_PERMISO`:
   * administrador y movimiento): el alta de cualquier otro responde 400.
   */
  catalogoModelos(consulta: ConsultaCatalogo): Observable<PaginatedResponse<ModeloOpcion>> {
    const filters: FilterCondition[] = [
      { field: 'tipo', operator: 'in', value: TIPOS_MODELO_CON_PERMISO },
    ];
    const termino = consulta.busqueda.trim();
    if (termino) filters.push({ field: 'nombre', operator: 'contains', value: termino });
    if (consulta.aplicacionId !== null)
      filters.push({ field: 'aplicacion_id', operator: 'eq', value: consulta.aplicacionId });
    const query: ListQuery = { filters, sort: ORDEN_CATALOGO, page: consulta.pagina };
    return this.post<PaginatedResponse<ModeloOpcion>>(
      this.modeloPath + 'lista/',
      buildListBody(query),
      buildListParams(query),
    );
  }

  // ── Permisos del grupo ────────────────────────────────────────────────────

  /**
   * El catálogo de permisos completo, en el orden del backend (app, tipo, orden).
   * `configuracion/` no pagina a propósito: es un catálogo fijo y corto.
   */
  catalogoPermisos(): Observable<readonly PermisoCatalogo[]> {
    return this.get<readonly PermisoCatalogo[]>(this.permisoPath + 'configuracion/');
  }

  permisosDelGrupo(grupoId: number): Observable<readonly GrupoPermiso[]> {
    return this.todasDelGrupo<GrupoPermiso>(this.grupoPermisoPath, grupoId);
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

  /**
   * Todas las filas de un recurso del grupo, en el orden del backend (por
   * aplicación). `grupo/` no pagina a propósito: hay a lo sumo una por ítem del catálogo.
   */
  private todasDelGrupo<T>(path: string, grupoId: number): Observable<readonly T[]> {
    return this.get<readonly T[]>(path + 'grupo/', { grupo_id: grupoId });
  }
}
