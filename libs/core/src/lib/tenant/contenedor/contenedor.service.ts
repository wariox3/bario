import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import {
  BaseHttpService,
  type ParamValue,
  type RequestOptions,
} from '../../services/base-http.service';
import type { PaginatedResponse } from '../../models/pagination.model';
import { fetchAllPages } from '../../data-list/data/fetch-all-pages';
import {
  Aplicacion,
  Contenedor,
  ContenedorDetalle,
  ContenedorEstadoResponse,
  ContenedorInvitacionesPendientesResponse,
  InvitacionesRecibidasResponse,
  ContenedorMember,
  ContenedorMembersResponse,
  ContenedoresResponse,
  CreateContenedorRequest,
  MembresiaContenedor,
  SendInviteRequest,
  TransferirContenedorRequest,
  UserSearchResult,
  UsuarioClienteAplicacion,
} from './contenedor.model';

export interface UpdateContenedorRequest {
  nombre: string;
  celular?: string;
  correo?: string;
}

/** Lo que devuelve el `PATCH`: el eco de los tres campos editables, nada más. */
export type UpdateContenedorResponse = Required<UpdateContenedorRequest>;

/** Lo que devuelve `ingresar/`: el instante que quedó como última conexión. */
export interface IngresarContenedorResponse {
  readonly fecha_ultima_conexion: string;
}

@Injectable({ providedIn: 'root' })
export class ContenedorService extends BaseHttpService {
  // Endpoints en el schema público (/contenedor/, /seguridad/usuario…): sin X-Tenant.
  protected override readonly tenantScoped = false;

  getAccesos(): Observable<ContenedoresResponse> {
    return this.get<ContenedoresResponse>('/contenedor/cliente/lista-usuario/');
  }

  /**
   * Membresía del usuario en el contenedor `schemaName`: lo que valida la
   * entrada a `/t/:slug`. Sin toast: quien llama decide qué hacer con el 404.
   */
  getMembresia(schemaName: string): Observable<MembresiaContenedor> {
    return this.get<MembresiaContenedor>(
      '/seguridad/usuario-cliente/usuario/',
      { schema_name: schemaName },
      { errorToast: false },
    );
  }

  /**
   * Ficha de la empresa. Otro serializer que el de la lista: `id`/`nombre` sin
   * el prefijo del FK, con `celular` y `correo`, sin accesos ni suscripción.
   */
  getContenedor(id: number): Observable<ContenedorDetalle> {
    return this.get<ContenedorDetalle>(`/contenedor/cliente/${id}/`);
  }

  /**
   * Responde 202 con el contenedor en `estado: creando`: la creación sigue en
   * segundo plano y se sigue con `getEstado` hasta que deje de estar `creando`.
   */
  createContenedor(payload: CreateContenedorRequest): Observable<ContenedorDetalle> {
    return this.post<ContenedorDetalle>('/contenedor/cliente/', payload);
  }

  getEstado(id: number): Observable<ContenedorEstadoResponse> {
    return this.get<ContenedorEstadoResponse>(`/contenedor/cliente/${id}/estado/`);
  }

  updateContenedor(
    id: number,
    payload: UpdateContenedorRequest,
  ): Observable<UpdateContenedorResponse> {
    return this.patch<UpdateContenedorResponse>(`/contenedor/cliente/${id}/`, payload);
  }

  /**
   * Marca la última conexión de la empresa con la hora actual. Se llama una vez
   * al entrar, no en cada petición; cualquier miembro puede, y una empresa que
   * no está `listo` responde 409.
   *
   * Sin toast de error: es contabilidad, no algo que la persona pidió. Que
   * falle no debe interrumpir ni ensuciar el ingreso.
   */
  ingresar(id: number): Observable<IngresarContenedorResponse> {
    return this.post<IngresarContenedorResponse>(
      `/contenedor/cliente/${id}/ingresar/`,
      {},
      undefined,
      { errorToast: false },
    );
  }

  /**
   * Carga o reemplaza la imagen de la empresa (multipart, campo `imagen`). El
   * backend acepta JPEG, PNG o WEBP de hasta 5 MB, genera el original y la
   * miniatura en WEBP y responde la ficha con las dos URLs. Solo el propietario.
   */
  subirImagen(id: number, imagen: File): Observable<ContenedorDetalle> {
    return this.postFile<ContenedorDetalle>(
      `/contenedor/cliente/${id}/imagen/`,
      imagen,
      undefined,
      'imagen',
    );
  }

  /** Quita la imagen de la empresa. Quitarla a una que no tiene no es error. */
  quitarImagen(id: number): Observable<ContenedorDetalle> {
    return this.delete<ContenedorDetalle>(`/contenedor/cliente/${id}/imagen/`);
  }

  /**
   * Hace al staff miembro del contenedor como soporte (con todos los
   * accesos), sin invitación. Solo staff con MFA activo (403 si no); 409 si el
   * contenedor no está `listo` o ya es miembro. Responde la membresía con la
   * forma de `lista-usuario`. No vence: se cierra saliendo de la empresa.
   *
   * `id` es el del cliente (`/contenedor/cliente/administrar/`), no una membresía.
   */
  abrirSoporte(id: number, opts?: RequestOptions): Observable<Contenedor> {
    return this.post<Contenedor>(`/contenedor/cliente/${id}/soporte/`, {}, undefined, opts);
  }

  deleteContenedor(id: number): Observable<unknown> {
    return this.delete(`/contenedor/cliente/${id}/`);
  }

  /**
   * Una página de los miembros de un contenedor (la primera si `params` no
   * trae `page`).
   *
   * `params` viaja tal cual como query params junto al `cliente_id`: es lo que
   * usa Seguridad del ERP para filtrar y buscar **en el backend** en vez de en
   * memoria.
   */
  getMembers(
    contenedorId: number,
    params?: Record<string, ParamValue>,
    opts?: RequestOptions,
  ): Observable<ContenedorMembersResponse> {
    return this.get<ContenedorMembersResponse>(
      '/seguridad/usuario-cliente/lista-cliente/',
      { cliente_id: contenedorId, ...params },
      opts,
    );
  }

  /**
   * Un miembro por el `id` de su membresía. El backend busca en todas las
   * empresas de quien consulta: quien llama valida que `cliente_id` sea la suya.
   */
  getMember(membershipId: number, opts?: RequestOptions): Observable<ContenedorMember> {
    return this.get<ContenedorMember>(
      `/seguridad/usuario-cliente/${membershipId}/`,
      undefined,
      opts,
    );
  }

  getPendingInvitations(
    contenedorId: number,
  ): Observable<ContenedorInvitacionesPendientesResponse> {
    return this.get<ContenedorInvitacionesPendientesResponse>(
      `/contenedor/invitacion/pendiente-cliente/?cliente_id=${contenedorId}`,
    );
  }

  sendInvitation(payload: SendInviteRequest): Observable<unknown> {
    return this.post('/contenedor/invitacion/', payload);
  }

  /** Invitaciones pendientes que recibió el usuario autenticado. */
  getInvitacionesRecibidas(opts?: RequestOptions): Observable<InvitacionesRecibidasResponse> {
    return this.get<InvitacionesRecibidasResponse>(
      '/contenedor/invitacion/pendiente-usuario/',
      undefined,
      opts,
    );
  }

  /** Acepta una invitación recibida: el usuario pasa a ser miembro (409 si ya lo era). */
  aceptarInvitacion(id: number, opts?: RequestOptions): Observable<unknown> {
    return this.post(`/contenedor/invitacion/${id}/aceptar/`, {}, undefined, opts);
  }

  /** Rechaza una invitación recibida. No se deshace: hace falta otra invitación. */
  rechazarInvitacion(id: number, opts?: RequestOptions): Observable<unknown> {
    return this.post(`/contenedor/invitacion/${id}/rechazar/`, {}, undefined, opts);
  }

  /**
   * Catálogo de aplicaciones (módulos) para invitar: global, del schema
   * público, sin `X-Tenant`. `configuracion/` las trae todas, ordenadas por id
   * y sin paginar.
   */
  getAplicaciones(): Observable<readonly Aplicacion[]> {
    return this.get<readonly Aplicacion[]>('/contenedor/aplicacion/configuracion/');
  }

  /**
   * Aplicaciones de una membresía (`usuario_cliente_id` = `id` de
   * `lista-usuario`). Schema público: sin `X-Tenant`. Son 8 como máximo: caben en
   * una página.
   */
  getMemberAplicaciones(usuarioClienteId: number): Observable<readonly UsuarioClienteAplicacion[]> {
    return this.get<PaginatedResponse<UsuarioClienteAplicacion>>(
      '/seguridad/usuario-cliente-aplicacion/',
      { usuario_cliente_id: usuarioClienteId },
    ).pipe(map((respuesta) => respuesta.results));
  }

  /** Da una aplicación a la membresía; devuelve la fila (su `id` sirve para quitarla). */
  addMemberAplicacion(
    usuarioClienteId: number,
    aplicacionId: number,
    opts?: RequestOptions,
  ): Observable<UsuarioClienteAplicacion> {
    return this.post<UsuarioClienteAplicacion>(
      '/seguridad/usuario-cliente-aplicacion/',
      { usuario_cliente: usuarioClienteId, aplicacion: aplicacionId },
      undefined,
      opts,
    );
  }

  /** Quita una aplicación borrando su fila. */
  removeMemberAplicacion(asignacionId: number, opts?: RequestOptions): Observable<unknown> {
    return this.delete(`/seguridad/usuario-cliente-aplicacion/${asignacionId}/`, opts);
  }

  /**
   * Borra una membresía: el propietario saca a un miembro, o un miembro sale
   * de la empresa con la suya (el `id` de `lista-usuario`). `opts` deja que la
   * pantalla apague el toast del interceptor cuando avisa el fallo por su cuenta.
   */
  removeMember(membershipId: number, opts?: RequestOptions): Observable<unknown> {
    return this.delete(`/seguridad/usuario-cliente/${membershipId}/`, opts);
  }

  /**
   * Marca o desmarca administrador a una membresía. Lo puede el propietario o un
   * administrador; nunca sobre el propietario ni sobre una membresía de soporte
   * (400 con `detail`). Responde la membresía actualizada.
   */
  setAdministrador(
    membershipId: number,
    administrador: boolean,
    opts?: RequestOptions,
  ): Observable<MembresiaContenedor> {
    return this.post<MembresiaContenedor>(
      `/seguridad/usuario-cliente/${membershipId}/administrador/`,
      { administrador },
      undefined,
      opts,
    );
  }

  /**
   * Membresías que pueden recibir la propiedad del contenedor: todas menos la del
   * propietario y las de soporte (los administradores sí salen). Solo responde al
   * propietario; a cualquier otro, 404.
   *
   * El endpoint no declara búsqueda: se trae todo y el modal filtra en memoria.
   */
  getTransferibles(clienteId: number): Observable<readonly MembresiaContenedor[]> {
    return fetchAllPages((page) =>
      this.get<PaginatedResponse<MembresiaContenedor>>('/seguridad/usuario-cliente/transferible/', {
        cliente_id: clienteId,
        page,
      }),
    );
  }

  /**
   * Pasa la propiedad a otro miembro. El destino queda `propietario` y quien
   * transfiere, como `administrador`; se borran las invitaciones pendientes que
   * había enviado. No pide aceptación del destino.
   *
   * 400 con `detail` si la clave es incorrecta o la membresía no sirve; `opts`
   * deja que el modal apague el toast del interceptor y lo avise en línea.
   */
  transferir(
    clienteId: number,
    payload: TransferirContenedorRequest,
    opts?: RequestOptions,
  ): Observable<ContenedorDetalle> {
    return this.post<ContenedorDetalle>(
      `/contenedor/cliente/${clienteId}/transferir/`,
      payload,
      undefined,
      opts,
    );
  }

  /**
   * Usuarios que matchean el término, para el autocomplete de la invitación.
   *
   * El endpoint responde el envelope paginado de DRF; acá se devuelve solo la
   * página de resultados: el autocomplete muestra las primeras coincidencias y
   * el resto se acota tecleando, no paginando. Se tolera además el array plano
   * por si algún despliegue todavía responde el shape viejo.
   */
  searchUsers(query: string): Observable<readonly UserSearchResult[]> {
    return this.get<UserSearchResult[] | PaginatedResponse<UserSearchResult>>(
      '/seguridad/usuario/seleccionar/',
      { search: query },
    ).pipe(map((r) => (Array.isArray(r) ? r : (r.results ?? []))));
  }
}
