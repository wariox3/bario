import type { ContenedorAccess } from '../tenant.types';

/**
 * Prefijo de las flags de acceso por módulo (`acceso_venta`, `acceso_compra`, …).
 * El backend ya no las manda: hoy las deriva `readModuleAccessFlags` de las
 * aplicaciones, y siguen siendo el idioma de los descriptores del ERP y de los guards.
 */
export const MODULE_ACCESS_PREFIX = 'acceso_';

export type ContenedorAccesoId =
  | 'venta'
  | 'compra'
  | 'tesoreria'
  | 'cartera'
  | 'inventario'
  | 'humano'
  | 'contabilidad'
  | 'turno';

export type AccesoFlagName = `${typeof MODULE_ACCESS_PREFIX}${ContenedorAccesoId}`;

/** Nombre de la flag de un acceso del catálogo. */
export const accesoFlag = (id: ContenedorAccesoId): AccesoFlagName =>
  `${MODULE_ACCESS_PREFIX}${id}`;

/**
 * Aplicación (`CtnAplicacion`) → acceso. Los ids son fijos en todos los
 * entornos (catálogo del backend, los mismos de los grupos del producto), así
 * que el mapa vive acá y no se consulta. Un `Map` y no un objeto: `get()`
 * responde `undefined` para una aplicación que no abre ningún módulo, y el tipo
 * lo dice.
 */
export const APLICACION_ACCESO: ReadonlyMap<number, ContenedorAccesoId> = new Map([
  [1, 'venta'],
  [2, 'compra'],
  [3, 'tesoreria'],
  [4, 'cartera'],
  [5, 'inventario'],
  [6, 'humano'],
  [7, 'contabilidad'],
  [8, 'turno'],
]);

/** El contenedor activo, o lo mínimo de él que decide los accesos. */
type AccesoDeMembresia = Pick<ContenedorAccess, 'aplicaciones' | 'propietario'> &
  Partial<Pick<ContenedorAccess, 'soporte' | 'administrador'>>;

/**
 * ¿El usuario administra la empresa? Propietario o administrador: invitan,
 * editan la empresa, gestionan la suscripción y entran a Seguridad y Mi
 * empresa. Eliminar y transferir siguen siendo solo del propietario.
 *
 * Soporte no cuenta: entra a todos los módulos para ayudar, no a administrar.
 */
export function administraContenedor(
  contenedor: Pick<ContenedorAccess, 'propietario' | 'administrador'> | null | undefined,
): boolean {
  return contenedor?.propietario === true || contenedor?.administrador === true;
}

/**
 * Accesos del usuario en el contenedor activo, como nombres de flag
 * (`'acceso_venta'`). Quién mapea flag → módulo es el `ErpModuleDescriptor`
 * (vía su `accessFlag`) o el guard de cada app.
 *
 * **Se decide por las aplicaciones de la membresía**
 * (`SegUsuarioClienteAplicacion`), que mandan tanto `lista-usuario` como
 * `/seguridad/usuario-cliente/usuario/`: cada aplicación de `APLICACION_ACCESO`
 * habilita su módulo y las demás no habilitan nada. Un `Set` vacío deja solo
 * General. Los `grupos` de la membresía ya no deciden el menú.
 *
 * `null` significa **sin restricción**:
 *  - sin contenedor en memoria (todavía no se validó; los guards de acceso
 *    corren después de `tenantAccessGuard`);
 *  - propietario, administrador o membresía de soporte: no se les cierra ningún
 *    módulo de su propia empresa, ni al staff que entra a ayudar.
 */
export function readModuleAccessFlags(
  contenedor: AccesoDeMembresia | null,
): ReadonlySet<AccesoFlagName> | null {
  if (contenedor === null) return null;
  if (administraContenedor(contenedor) || contenedor.soporte) return null;

  const flags = new Set<AccesoFlagName>();
  // `?? []`: una membresía sin `aplicaciones` (respuesta de un backend anterior
  // al campo) no debe tumbar el menú; queda solo General.
  for (const aplicacion of contenedor.aplicaciones ?? []) {
    const acceso = APLICACION_ACCESO.get(aplicacion);
    if (acceso !== undefined) flags.add(accesoFlag(acceso));
  }
  return flags;
}
