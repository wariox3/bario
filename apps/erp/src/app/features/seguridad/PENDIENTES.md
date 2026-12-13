# Seguridad — pendientes por revisar

Bitácora de lo que quedó **por confirmar con backend** o **por ajustar en el front** en seguridad,
permisos e ingreso. Al resolver uno, **bórralo de esta lista**.

---

## 1. Verificación contra el backend (2026-12-13)

Revisado contra el código de `api.reddoc` (`main` en `e195758`) y contra `reddocapi.uk` (tenants
`semantica` y `demo`, solo lecturas, con un usuario que lo tiene todo: `todo: true`). El backend
desplegado iba un commit atrás: todavía devolvía `formato` en `general/documento-tipo/`.

| Qué                                                                        | Resultado |
| -------------------------------------------------------------------------- | --------- |
| `GET /general/seguridad-permiso/usuario/`                                  | ok        |
| `POST …/seguridad-usuario-{documento,modelo,permiso,grupo}/lista/`         | ok        |
| `POST …/seguridad-grupo-{documento,modelo,permiso}/lista/` y `…-grupo/`    | ok        |
| `POST /general/seguridad-permiso/lista/` (catálogo, 56 filas, tipos FITUP) | ok        |
| `GET /general/modelo/seleccionar/?tipo=A,M`                                | ok        |
| `GET /general/documento-tipo/seleccionar/` (con `aplicacion`)              | ok        |

Las filas coinciden campo por campo con `grupo.model.ts` y `usuario-seguridad.model.ts`, incluidas
las seis acciones de documento y los `*_aplicacion_id` / `*_aplicacion_nombre`. El backend sigue
mandando el código de la app (`app`, `modelo_app`, `permiso_app`) junto a la FK, así que nada del
front quedó esperando un string que ya no llega. `TARJETA` y `APLICACION_ACCESO` coinciden con los
catálogos. El front no usa `formato` del tipo de documento en ninguna app.

No se probó nada que escriba (altas, cambios y bajas de permisos), ni lo que ve un miembro sin
permisos: el usuario de prueba lo tiene todo, así que **ningún 403 se pudo provocar en vivo**.

## 2. Por ajustar en el front

### 2.1 Un 403 en un informe deja dos toasts y la tabla vacía

Los informes, utilidades y procesos ahora exigen su permiso (`TienePermisoSeguridad`): a un miembro
sin él le responden 403. El interceptor solo reemplaza la pantalla por el acceso denegado cuando el
403 viene de un `POST …/lista/` (`isPageContentRequest`, `libs/core/src/lib/interceptors/error-handlers.ts`).
Las rutas nuevas (`/<modulo>/informe/<informe>/`, `/<modulo>/utilidad/emitir-electronico/`,
`GET /compra/utilidad/recepcion/documento/`) no terminan en `lista/`, así que cae en el toast
«Acceso denegado» y, encima, la página suma su «No se pudo cargar».

**Corregido el 2026-12-13.** En vez de adivinar por la URL, la petición declara si trae el
contenido de la pantalla con el `HttpContextToken` `PAGE_CONTENT` (`{ pageContent: true }` en
`BaseHttpService`); sin declarar sigue valiendo `POST …/lista/`. Llevan la marca el `list()` de los
informes (y `totales/` de los contables), la lista de las utilidades de emisión y los listados de
recepción. El Excel sale del mismo endpoint sin la marca, así que un 403 al exportar sigue siendo un
toast. Cubierto con tests del interceptor; sigue sin poder provocarse en vivo.

### 2.2 El error del ingreso con Google se avisa dos veces

`loginGoogle` (`libs/core/src/lib/auth/base-auth.service.ts`) va sin `errorToast: false` y el
`error:` de `onGoogle` (login y registro) pinta el mensaje en la tarjeta. Para 409
(`google_requiere_clave`: la cuenta existe y hay que entrar con la clave), 403 (cuenta desactivada) y
503 (Google no responde) el interceptor además muestra su toast. El 401 no, porque la ruta está en
`AUTH_DEFAULT_SKIP_URLS`.

**Corregido el 2026-12-13:** `loginGoogle` va con `ERROR_TOAST` en `false`; el aviso queda solo en
la tarjeta, para cualquier status.

### 2.3 Cuentas sin clave (`tiene_clave`)

Una cuenta creada con Google nace sin clave y `/seguridad/me/` lo dice con `tiene_clave: false`
(`docs/google.md` del backend). El front no lee ese campo en ninguna app. En `cuenta`, cambiar la
clave, desactivar el MFA, regenerar los códigos de respaldo, eliminar la cuenta y transferir una
empresa piden una clave que esa persona no tiene. Falta mandarla a crear una
(`POST /seguridad/usuario/recuperar-clave/`).

**Capa 1 hecha el 2026-12-13 (front).** `BaseUsuario.tiene_clave` y `cuentaSinClave()` en
`libs/core` (solo un `false` explícito cuenta). Diálogo compartido `lib-crear-clave-dialog`
(`libs/ui`): manda el enlace de `recuperar-clave` al correo de la sesión, con Turnstile, y la persona
la crea en la página de restablecer clave. Lo usan:

- Seguridad de `cuenta`: «Cambiar contraseña» pasa a «Crear contraseña» (también desde la bitácora
  de accesos).
- Desactivar el MFA: sin clave se ofrece crearla **antes** de pedir el código, para no gastarlo.
- Transferir un contenedor (`libs/feature-contenedores`, cuenta y ERP): el campo de clave se
  reemplaza por la nota y el botón; transferir queda bloqueado hasta tenerla.

Regenerar los códigos de respaldo y eliminar la cuenta no tienen pantalla en el front todavía:
cuando la tengan, usan el mismo `cuentaSinClave` y el mismo diálogo.

**Por confirmar con backend:** el enlace se arma con `FRONTEND_URL` + `/auth/restablecer-clave`.
Esa ruta existe en `cuenta`; hay que confirmar que `FRONTEND_URL` apunte a esa app en cada entorno.

**Capa 2 (pedir a backend):**

- Confirmar las acciones sensibles sin clave: aceptar, si la cuenta no tiene, un código al correo o
  volver a confirmar con Google (_step-up_), en vez de exigir crear una clave para desactivar el MFA
  o transferir.
- Un endpoint autenticado para crear la primera clave (sin Turnstile ni correo tecleado): hoy se
  reutiliza `recuperar-clave`, que es público.

### 2.4 Exportar usuarios a Excel no existe

`SEGURIDAD_USUARIOS_EXPORT_URL` (`/seguridad/usuario-cliente/excel/`) sigue siendo un supuesto y el
backend no lo tiene: `SegUsuarioClienteViewSet` no trae la acción `excel` y la ruta no está
desplegada. El botón del listado falla siempre. Pedirlo a backend o quitar el botón.

**Resuelto por backend el 2026-12-13** (`28b313d`): `POST /seguridad/usuario-cliente/excel/` con
`{ cliente_id, filtros }`, sin `X-Tenant`, que es justo lo que ya mandaba el front. Acepta
`usuario_nombre_corto` y `usuario_email` (`=`, `!=`, `contiene`, `comienza_con`, `termina_con`,
`is_null`) y `propietario` y `administrador` (`=`, `!=`), los mismos que `lista-cliente/`. Verificado
en vivo en `lumber`: sin filtros y con filtros responde el `.xlsx`, y una propiedad fuera de la lista
da 400 con su `detail`. La búsqueda rápida no viaja al Excel: el endpoint no la recibe. El front solo
quitó los comentarios de supuesto.

### 2.5 Código muerto contra rutas retiradas

`ContenedorService` (`libs/core/src/lib/tenant/contenedor/contenedor.service.ts`) conserva
`getGrupos`, `getPermisos`, `getMemberGrupos`, `addMemberGrupo`, `removeMemberGrupo`,
`getMemberPermisos`, `addMemberPermiso` y `removeMemberPermiso` contra `/seguridad/grupo/`,
`/seguridad/permiso/`, `/seguridad/usuario-cliente-grupo/` y `/seguridad/usuario-cliente-permiso/`,
que el backend retiró el 2026-12-02. Nadie los llama.

**Corregido el 2026-12-13:** borrados los ocho métodos y los tipos que solo ellos usaban
(`GrupoSeguridad`, `PermisoSeguridad`, `PermisoCatalogoFiltros`, `UsuarioClienteGrupo`,
`UsuarioClientePermiso`; el ERP tiene su propio `GrupoSeguridad`). Las aplicaciones de la membresía
(`/seguridad/usuario-cliente-aplicacion/`) siguen vivas y se quedan.

`SuscripcionPagoService.consultarPago` (`apps/cuenta`, `GET /contenedor/suscripcion/pago/<ref>/`)
**no** es código muerto: es el endpoint que espera la página de resultado del pago con Wompi y está
anotado como pendiente de backend en `docs/wompi-integracion-pendientes.md`. Se deja.

## 3. Por decidir

### 3.1 El backend ya publica la consulta masiva de permisos

`GET /general/seguridad-permiso/usuario/` devuelve en una sola petición `todo`, `modelos` (cuatro
acciones por modelo), `documentos` (seis acciones por tipo de documento) y `permisos` (informes,
tarjetas, utilidades, procesos y funciones). El front solo lee las tarjetas
(`PermisosUsuarioService`). Es la «consulta masiva» que `GRANTS_COMPLETOS` y `canShowInMenu`
estaban esperando, y la fuente que le falta a `ModelPermissionsService.fetch()`, que hoy permite
todo por decisión de negocio.

Mientras siga así, un miembro sin permisos ve el menú entero: los documentos de tipos que no puede
leer salen como lista vacía o 404 en la ficha, y crear, editar, aprobar o anular responden 403 con
los tipos que faltan. Si se decide podar, alcanza para el menú (por `modelo`, por tipo de documento
y por código de informe/utilidad/proceso/función) y para los botones de documento.

### 3.2 Documentación desactualizada

- `docs/guides/permisos-erp.md` dice que falta que el backend discrimine los documentos por tipo y
  que falta el endpoint masivo. Las dos cosas ya existen.
- `CLAUDE.md` y `ModelPermissionsService` dicen que `GET /general/modelo/<id>/permiso/` «se retiró».
  Se retiró del front; el backend lo mantiene y lo responde (200 en `semantica`), ahora también
  para las funciones.

### 3.3 Google en producción

`googleClientId` está en `environment.ts` y `environment.staging.ts` de las seis apps, pero no en
ningún `environment.prod.ts`: en producción el botón no se pinta. Confirmar si es a propósito.

## 4. Para backend

- `docs/permisos.md` se contradice: las secciones 2 y 8 dicen que los documentos todavía no validan
  permisos y la 10 describe cómo se exigen. El código los exige (`filtrar_documentos` y
  `exigir_documentos` en las vistas de `general`).
- `reddocapi.uk` responde los 404 y los 500 con la página de depuración de Django (`DEBUG = True`):
  expone rutas, configuración y trazas.
