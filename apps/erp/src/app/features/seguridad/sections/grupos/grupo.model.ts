/**
 * Grupos de seguridad de la empresa (`GenSeguridadGrupo`, schema del tenant).
 *
 * No son los grupos de la membresía (`auth.Group`, `/seguridad/grupo/` en el
 * schema público), que solo deciden los módulos del menú: estos reúnen lo que
 * se permite sobre cada modelo y los permisos sueltos (informes, tarjetas,
 * utilidades, procesos).
 *
 * Contrato: serializers `GenSeguridadGrupo*Serializer` de `general/` en el backend.
 */
export interface GrupoSeguridad {
  readonly id: number;
  readonly nombre: string;
}

export interface GrupoSeguridadPayload {
  nombre: string;
}

/** Acciones de un modelo, en el orden de las columnas de la matriz. */
export const ACCIONES_MODELO = ['leer', 'crear', 'editar', 'eliminar'] as const;
export type AccionModelo = (typeof ACCIONES_MODELO)[number];

/** Las 4 banderas de una fila de modelo. */
export type GrupoModeloAcciones = Readonly<Record<AccionModelo, boolean>>;

/**
 * Lo común a una fila de modelo, sea de un grupo o de un usuario: el modelo con
 * sus etiquetas y las 4 banderas. Es lo que pinta la matriz compartida.
 */
export interface ModeloFila extends GrupoModeloAcciones {
  readonly id: number;
  readonly modelo: number;
  readonly modelo_nombre: string | null;
  readonly modelo_app: string | null;
  readonly modelo_tipo: string | null;
}

/** Fila de `gen_seguridad_grupo_modelo`: lo que el grupo permite sobre un modelo. */
export interface GrupoModelo extends ModeloFila {
  readonly grupo: number;
  readonly grupo_nombre: string | null;
}

export interface GrupoModeloPayload extends GrupoModeloAcciones {
  grupo: number;
  modelo: number;
}

/**
 * Tipos de `GenModelo` que se manejan con permisos (`TIPOS_CON_PERMISO`:
 * administrador y movimiento). Agregar otro al grupo responde 400.
 */
export const TIPOS_MODELO_CON_PERMISO: readonly string[] = ['A', 'M'];

/**
 * Tipo de un permiso del catálogo (`GenSeguridadPermiso.Tipo`). `F` son las
 * funciones (programación, aporte, conciliación…): se tienen enteras o no, y ya
 * no se dan por modelo.
 */
export type TipoPermiso = 'F' | 'I' | 'T' | 'U' | 'P';

/**
 * Orden de las bandas de tipo dentro de cada app. Las funciones van primero: son
 * lo de más peso de la aplicación. Un tipo que falte acá no se pinta.
 */
export const TIPOS_PERMISO: readonly TipoPermiso[] = ['F', 'I', 'T', 'U', 'P'];

/** Entrada del catálogo `gen_seguridad_permiso` (sembrado, solo lectura). */
export interface PermisoCatalogo {
  readonly id: number;
  readonly app: string;
  readonly codigo: string;
  readonly nombre: string;
  readonly tipo: TipoPermiso;
  readonly tipo_nombre: string;
  readonly orden: number;
}

/** Lo común a una fila de permiso, sea de un grupo o de un usuario. */
export interface PermisoFila {
  readonly id: number;
  readonly permiso: number;
  readonly permitir: boolean;
}

/** Fila de `gen_seguridad_grupo_permiso`. */
export interface GrupoPermiso extends PermisoFila {
  readonly grupo: number;
  readonly grupo_nombre?: string | null;
  readonly permiso_app?: string | null;
  readonly permiso_codigo?: string | null;
  readonly permiso_nombre?: string | null;
  readonly permiso_tipo?: TipoPermiso | null;
  readonly permiso_tipo_nombre?: string | null;
}

export interface GrupoPermisoPayload {
  grupo: number;
  permiso: number;
  permitir: boolean;
}

/** Opción de `GET /general/modelo/seleccionar/` (ese sí existe). */
export interface ModeloOpcion {
  readonly id: number;
  readonly nombre: string;
  readonly app: string;
  readonly tipo: string;
  readonly tipo_nombre: string;
}
