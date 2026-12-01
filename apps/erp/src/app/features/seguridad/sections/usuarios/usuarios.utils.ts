import type { ContenedorMember, FilterCondition, ParamValue } from '@reddoc/core';
import { SEGURIDAD_USUARIOS_SEARCH_PARAM } from './usuarios.constants';

/**
 * Búsqueda + filtros de la pantalla → **query params** de `lista-cliente/`.
 *
 * El listado se pide por `GET`, no por el `POST …/lista/` de los masters, así
 * que no aplican `buildFiltros`/`buildListBody` (arman un body). Se sigue la
 * misma convención Django REST que ya usa el ERP para sus listados por `GET`
 * (ver `aporte.service.ts`): `campo=valor` para igualdad y
 * `campo__operador=valor` para el resto.
 *
 * SUPUESTOS pendientes de confirmar con backend:
 *  - La búsqueda rápida viaja como `search=` (el `SearchFilter` genérico de DRF,
 *    ya en uso en `/seguridad/usuario/seleccionar/`). Es lo único que conserva
 *    el OR sobre nombre y correo que tenía la búsqueda en memoria.
 *  - `propietario` se filtra por el mismo nombre con el que viene en la
 *    respuesta, con el `true`/`false` que serializa el constructor de filtros.
 */
export function usuariosQueryParams(
  search: string,
  filtros: readonly FilterCondition[],
): Record<string, ParamValue> {
  const params: Record<string, ParamValue> = {};

  const term = search.trim();
  if (term) params[SEGURIDAD_USUARIOS_SEARCH_PARAM] = term;

  for (const filtro of filtros) {
    const clave = filtro.operator === 'eq' ? filtro.field : `${filtro.field}__${filtro.operator}`;
    params[clave] = Array.isArray(filtro.value) ? filtro.value.join(',') : String(filtro.value);
  }

  return params;
}

/** Relación de la persona con la empresa; una sola por fila. */
export type RolMiembro = 'propietario' | 'administrador' | 'soporte' | 'miembro';

/** Fila del listado: el miembro más su rol, que la columna «Rol» pinta. */
export interface UsuarioFila extends ContenedorMember {
  readonly rol: RolMiembro;
}

/**
 * Rol que se muestra, de las tres banderas del backend. Propietario gana a todo
 * (una transferencia a un administrador puede dejar ambas en `true`); soporte va
 * antes que miembro porque no lo invitaron: entró a ayudar.
 */
export function rolDeMiembro(miembro: ContenedorMember): RolMiembro {
  if (miembro.propietario) return 'propietario';
  if (miembro.administrador) return 'administrador';
  if (miembro.soporte) return 'soporte';
  return 'miembro';
}

export const conRol = (miembro: ContenedorMember): UsuarioFila => ({
  ...miembro,
  rol: rolDeMiembro(miembro),
});
