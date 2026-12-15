import { Injectable, computed, inject } from '@angular/core';
import { Observable, forkJoin, map, of } from 'rxjs';
import {
  ContenedorService,
  FileDownloadService,
  TenantService,
  buildFiltros,
  type Aplicacion,
  type FilterCondition,
  type PaginatedResponse,
  type UserSearchResult,
  type UsuarioClienteAplicacion,
} from '@reddoc/core';
import { ContenedorNoResueltoError } from '../../seguridad.errors';
import { SEGURIDAD_USUARIOS_EXPORT_URL } from './usuarios.constants';
import { conRol, usuariosQueryParams, type UsuarioFila } from './usuarios.utils';

/**
 * Operaciones sobre los usuarios del contenedor activo.
 *
 * Es una fachada delgada sobre `ContenedorService` (endpoints del schema
 * público, sin `X-Tenant`): resuelve el `cliente_id` del contenedor activo una
 * sola vez y lo inyecta en cada llamada, para que las páginas no lo anden
 * paseando. No abre endpoints propios ni duplica el servicio de `libs/core`.
 *
 * La búsqueda y los filtros se resuelven **en el backend**, como query params
 * de `lista-cliente/`, igual que la paginación.
 */
@Injectable({ providedIn: 'root' })
export class SeguridadUsuariosService {
  private readonly contenedor = inject(ContenedorService);
  private readonly fileDownload = inject(FileDownloadService);
  private readonly tenant = inject(TenantService);

  /** `cliente_id` del contenedor activo; `null` mientras no se resolvió. */
  readonly clienteId = computed<number | null>(
    () => this.tenant.currentContenedor()?.cliente_id ?? null,
  );

  /**
   * Una página (0-based) de los miembros del contenedor activo, con la búsqueda
   * y los filtros **resueltos en el backend** (viajan como query params).
   */
  list(
    page: number,
    search = '',
    filtros: readonly FilterCondition[] = [],
  ): Observable<PaginatedResponse<UsuarioFila>> {
    return this.contenedor
      .getMembers(
        this.requireClienteId(),
        { ...usuariosQueryParams(search, filtros), page: page + 1 },
        // Sin toast: la pantalla renderiza el error (un 403 se ve como el panel
        // de "no tienes acceso", no como un aviso que se va solo).
        { errorToast: false },
      )
      .pipe(map((response) => ({ ...response, results: response.results.map(conRol) })));
  }

  /**
   * Un miembro por el `id` de su membresía; `null` si es de otra empresa de
   * quien consulta (el endpoint no se limita a la activa). Sin toast: la ficha
   * avisa el error.
   */
  getUsuario(membershipId: number): Observable<UsuarioFila | null> {
    const clienteId = this.clienteId();
    return this.contenedor
      .getMember(membershipId, { errorToast: false })
      .pipe(map((member) => (member.cliente_id === clienteId ? conRol(member) : null)));
  }

  /**
   * Marca o desmarca administrador. Sin toast del interceptor: la ficha avisa
   * el resultado con su propio texto.
   */
  setAdministrador(membershipId: number, administrador: boolean): Observable<unknown> {
    return this.contenedor.setAdministrador(membershipId, administrador, { errorToast: false });
  }

  /** Busca usuarios de la plataforma para invitar (mínimo 3 caracteres). */
  searchUsuarios(term: string): Observable<readonly UserSearchResult[]> {
    return this.contenedor.searchUsers(term);
  }

  /** Aplicaciones de la membresía (`id` de `lista-usuario`, no el `usuario_id`). */
  getAplicacionesMiembro(
    usuarioClienteId: number,
  ): Observable<readonly UsuarioClienteAplicacion[]> {
    return this.contenedor.getMemberAplicaciones(usuarioClienteId);
  }

  /** Da una aplicación a la membresía. El panel avisa cualquier error. */
  addAplicacion(
    usuarioClienteId: number,
    aplicacionId: number,
  ): Observable<UsuarioClienteAplicacion> {
    return this.contenedor.addMemberAplicacion(usuarioClienteId, aplicacionId, {
      errorToast: false,
    });
  }

  /** Quita una aplicación por el `id` de su fila. El panel avisa cualquier error. */
  removeAplicacion(asignacionId: number): Observable<unknown> {
    return this.contenedor.removeMemberAplicacion(asignacionId, { errorToast: false });
  }

  /**
   * Invita a un usuario al contenedor con lo que entra: sus aplicaciones
   * (módulos que verá y de los que salen sus modelos iniciales).
   *
   * **Sin rol**: el rol no viaja en la invitación, se cambia desde la fila del
   * listado. Las aplicaciones solo viajan cuando se eligió alguna.
   */
  invite(usuarioId: number, aplicacionIds: readonly number[] = []): Observable<unknown> {
    return this.contenedor.sendInvitation({
      cliente_id: this.requireClienteId(),
      usuario_id: usuarioId,
      ...(aplicacionIds.length > 0 ? { aplicacion_ids: aplicacionIds } : {}),
    });
  }

  /** Catálogo de aplicaciones (global) para elegir con qué entra el invitado. */
  getAplicaciones(): Observable<readonly Aplicacion[]> {
    return this.contenedor.getAplicaciones();
  }

  /**
   * Quita uno o varios miembros. El backend borra de a uno, así que el lote se
   * dispara en paralelo y el caller ve un único resultado; si alguna falla, el
   * `forkJoin` propaga el error y el caller recarga para ver qué quedó.
   */
  remove(membershipIds: readonly number[]): Observable<unknown> {
    if (membershipIds.length === 0) return of(null);
    return forkJoin(membershipIds.map((id) => this.contenedor.removeMember(id)));
  }

  /** Exporta el listado con los mismos filtros activos en pantalla. */
  exportExcel(filters: readonly FilterCondition[]): Observable<void> {
    return this.fileDownload.download(SEGURIDAD_USUARIOS_EXPORT_URL, {
      method: 'POST',
      // Endpoint del schema público: no lleva `X-Tenant`, lleva `cliente_id`.
      tenantScoped: false,
      body: { cliente_id: this.requireClienteId(), filtros: buildFiltros(filters) },
      fallbackFilename: 'usuarios.xlsx',
    });
  }

  private requireClienteId(): number {
    const clienteId = this.clienteId();
    if (clienteId == null) throw new ContenedorNoResueltoError();
    return clienteId;
  }
}
