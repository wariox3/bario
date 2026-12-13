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

import type {
  DocumentoAcciones,
  DocumentoFila,
  GrupoModeloAcciones,
  ModeloFila,
  PermisoFila,
} from '../grupos/grupo.model';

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

/** Fila de `gen_seguridad_usuario_modelo`: lo propio de la persona sobre un modelo. */
export interface UsuarioModelo extends ModeloFila {
  readonly usuario_id: number;
}

export interface UsuarioModeloPayload extends GrupoModeloAcciones {
  usuario_id: number;
  modelo: number;
}

/** Fila de `gen_seguridad_usuario_documento`: lo propio de la persona sobre un tipo. */
export interface UsuarioDocumento extends DocumentoFila {
  readonly usuario_id: number;
}

export interface UsuarioDocumentoPayload extends DocumentoAcciones {
  usuario_id: number;
  documento_tipo: number;
}

/** Fila de `gen_seguridad_usuario_permiso`: un permiso propio de la persona. */
export interface UsuarioPermiso extends PermisoFila {
  readonly usuario_id: number;
}

export interface UsuarioPermisoPayload {
  usuario_id: number;
  permiso: number;
  permitir: boolean;
}
