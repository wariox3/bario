/**
 * Seguridad del usuario dentro de la empresa (`GenSeguridadUsuario*`, schema del
 * tenant).
 *
 * `usuario_id` es el id de `SegUsuario` (el `usuario_id` de la membresía, no su
 * `id`): vive en el público, así que en el tenant va sin FK. Lo propio del
 * usuario se suma a lo que le dan sus grupos.
 *
 * Contrato: serializers `GenSeguridadUsuario*Serializer` de `general/` en el backend.
 */

/** Fila de `gen_seguridad_usuario_grupo`: un `GenSeguridadGrupo` del usuario. */
export interface UsuarioGrupo {
  readonly id: number;
  readonly usuario_id: number;
  readonly grupo: number;
  readonly grupo_nombre: string | null;
}

export interface UsuarioGrupoPayload {
  usuario_id: number;
  grupo: number;
}
