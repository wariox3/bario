# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

All tasks run through Nx. Use `npx nx <target> <project>`.

```bash
# Serve
npx nx serve landing       # SSR/SSG dev server  → http://localhost:4200
npx nx serve erp           # ERP SPA             → http://localhost:4201
npx nx serve cuenta        # Cuenta SPA          → http://localhost:4203
npx nx serve transporte    # Transporte SPA      → http://localhost:4204
npx nx serve pos           # POS SPA             → http://localhost:4205
npx nx serve turnos        # Turnos SPA          → http://localhost:4206
npx nx serve cliente       # Cliente SPA         → http://localhost:4207

# Build
npx nx build landing       # Static + SSR build
npx nx build erp           # SPA build
npx nx run-many -t build   # all projects

# Lint
npx nx lint <project>
npx nx run-many -t lint

# Affected (CI-style, based on git diff vs main)
npx nx affected -t build
npx nx affected -t lint

# Release
npm run release            # commit-and-tag-version bump + changelog
```

**Installing packages:** always pass `--legacy-peer-deps` due to a pre-existing peer conflict between `angular-eslint@21` and `@angular/cli@20`.

## Architecture

```
apps/
  landing/      Angular 20 SSR/SSG, Tailwind, port 4200 — public marketing site
  erp/          Angular 20 SPA, PrimeNG 20, port 4201 — ERP application
  cuenta/       SPA + PrimeNG, port 4203 — perfil y seguridad de la cuenta
  transporte/   SPA + PrimeNG, port 4204 — gestión de transporte
  pos/          SPA + PrimeNG, port 4205 — punto de venta
  turnos/       SPA + PrimeNG, port 4206 — gestión de turnos
  cliente/      SPA + PrimeNG, port 4207 — portal de clientes
libs/
  core/         Auth, tokens, theme, i18n, tenant + data-list building blocks (cross-app)
  ui/           Shared standalone components: TurnstileComponent + auth pages + AppSwitcherComponent
  feature-base/ DataTableComponent (tonto, cross-app)
  feature-documentos/ Piezas de la ficha y del formulario de un documento (líneas, resumen, pagos, estados, menú Electrónico, widgets del form) — erp y pos
  styles/       SCSS design tokens + Tailwind @theme (brand colors, animations)
```

Path aliases:

- **Cross-app (libs)**: `@reddoc/core`, `@reddoc/ui`, `@reddoc/feature-base`, `@reddoc/styles`. Entry points aparte para lo que se carga eager: `@reddoc/ui/auth` (páginas de auth), `@reddoc/ui/i18n` (diccionarios) y `@reddoc/feature-contenedores/i18n`. Importarlos desde el barrel mete en el bundle inicial todo lo que el barrel re-exporta y alguna pantalla lazy usa (el POS bajó de 1.45 a 1.14 MB y el ERP de 1.89 a 1.55 MB al dejar de hacerlo). Al revés, `@reddoc/core/formulario` (lógica de los formularios de documentos: filas de líneas y pagos, tablas en vivo, líneas diferidas, salir sin guardar, modelo de las notas) va aparte porque solo lo usan pantallas lazy: colgado del barrel, esbuild lo subía a un chunk inicial.
- **Intra-app (solo erp)**: `@erp/*` → `apps/erp/src/app/*`. Permitido por excepción en `@nx/enforce-module-boundaries` para evitar paths relativos profundos (los masters viven anidados en `features/<modulo>/masters/<entity>/pages/<page>/`). Úsalo para imports cross-feature (`@erp/core/...`, `@erp/i18n`, `@erp/layouts/...`). Para hermanos del mismo bounded context, sigue con relativos cortos (`./contacto.service`). `@turnos/*` y `@pos/*` son el equivalente en sus apps; ESLint impide que una app importe el alias de otra.

**Lo que ES cross-app va en libs/. Lo que es ERP-específico vive en `apps/erp/src/app/core/`.** El **núcleo compartido** del framework configuracional de documentos (tipos, gateway y `DocumentoDetalleService`) vive en `libs/core/documento` porque también lo consume `apps/turnos`; solo el registry, resolvers y `BaseDocumentListComponent` quedan en el ERP.

### landing

- **SSG** — `outputMode: static` with pre-rendered routes from `routes.txt`. Has a real Express `server.ts`.
- **i18n** — translation files under `src/app/i18n/`; components consume them via a translation pipe/service.
- **Tailwind** — imported via `src/tailwind.css`. Shared SCSS tokens not used here; use Tailwind utilities.
- No PrimeNG. No auth.

### apps/erp + cuenta + transporte + pos + turnos + cliente (SPAs)

The 6 SPAs share the same skeleton:

- No SSR, no hydration provider.
- **Proxy** — `proxy.conf.json` rewrites `/api/*` to `https://reddocapi.uk` (the staging/prod API). All HTTP uses the relative `/api` prefix injected via `ENVIRONMENT.apiUrl`.
- **PrimeNG theme** — single `ReddocPreset` exported from `@reddoc/core` (navy `#143049` primary, sky `#77aad7` accent), used by every app via `providePrimeNG({ theme: { preset: ReddocPreset, ... } })`.
- **Environments** — `src/environments/environment.ts` (dev), `.staging.ts`, `.prod.ts`. Swap via `fileReplacements` in `project.json`.
- **Auth pages** — every app loads `LoginComponent`/`RegisterComponent`/etc. directly from `@reddoc/ui`. Per-app branding is provided via the `APP_BRANDING` token (`{ appName, tagline }`).
- **Botón estándar** — cada `src/styles.scss` arranca con `@use` de `libs/styles/src/primeng/button` (y `overlays`): botones compactos de 32px, `fluid` a 43px. Una app nueva que lo omita queda con el botón por defecto de PrimeNG.
- **Sentry (observabilidad)** — cada SPA llama `iniciarObservabilidad({ app, sentry: environment.sentry })` en `main.ts` antes del bootstrap, suma `provideObservabilidad()` a sus providers y `observabilidadInterceptor` **último** en `withInterceptors`. Solo `environment.prod.ts` declara `sentry: SENTRY_PRODUCCION`; el DSN vive únicamente en `libs/core/src/lib/observabilidad/sentry.config.ts`. HTTP lo reporta solo el interceptor (5xx); nunca se envían cuerpos, cabeceras ni datos del usuario salvo su id. Una app nueva que omita esto queda sin reporte de errores y nada avisa. Lo pendiente (secrets de source maps, alertas, túnel contra bloqueadores) está en `docs/sentry-integracion-pendientes.md`.
- **Tailwind brand tokens** — each app's `src/tailwind.css` imports `libs/styles/src/tailwind/brand.css`, which exposes `--color-brand-*` and the `fade-up` / `drift1` / `drift2` animations as Tailwind v4 `@theme` values.
- **Logos** — `libs/ui/src/assets/logos/` is wired in each app's `project.json` so `<img src="/logos/reddoc.svg">` resolves.

### libs/core — auth infrastructure + data-list cross-app

The auth pattern is an abstract generic service extended per-app:

```
BaseAuthService<TUser extends BaseUsuario>   (libs/core)
  └── AuthService extends BaseAuthService<Usuario>  (apps/<app>)
```

`BaseAuthService` handles login, me, refresh, logout, forgotPassword, resetPassword, verifyEmail, resendVerification, register using **HTTP-only cookies** — no tokens in localStorage.

**Injection tokens** that must be provided in each app's `app.config.ts`:

| Token               | Purpose                                                                                                                                                                           |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ENVIRONMENT`       | `{ apiUrl, turnstileSiteKey, googleClientId?, cuentaUrl?, erpUrl?, turnosUrl?, posUrl? }` — las `<app>Url` alimentan el app-switcher; sin `googleClientId` no hay botón de Google |
| `ROUTE_PATHS_TOKEN` | `{ auth: { login, register, forgotPassword, resetPassword, resendVerification, verifyEmail }, dashboard: { root } }`                                                              |
| `AUTH_SERVICE`      | `useExisting: AuthService` — exposes `AuthServiceContract` to interceptors, guards, and shared auth pages                                                                         |
| `AUTH_SKIP_URLS`    | String array of API paths that bypass the 401-refresh logic                                                                                                                       |
| `APP_BRANDING`      | `{ appName, tagline? }` — consumed by the shared auth pages in `@reddoc/ui` to render per-app brand panel                                                                         |
| `CURRENT_APP`       | `ReddocAppId` (`'erp' \| 'turnos' \| 'pos'`) — quién soy; el app-switcher lo usa para excluirse de su propia lista                                                                |

**Guards** (`authGuard`, `publicGuard`) inject `AUTH_SERVICE` and `ROUTE_PATHS_TOKEN`.

**errorInterceptor** — on 401, attempts one token refresh via `AUTH_SERVICE.refresh()`. Uses `TokenRefreshService` (signal + Subject) to queue concurrent requests while refresh is in-flight. Skips refresh for URLs listed in `AUTH_SKIP_URLS`.

**`data-list/` cross-app building blocks** (`libs/core/src/lib/data-list/`):

- Tipos: `ColumnDef`, `FilterField`, `ListQuery`, `ListResponse`, `FilterCondition`, `SortSpec`.
- `serializeListQuery(query)` — convención Django REST de query-params (filtros `field__operator=value`, ordering, paginación).
- `FilterStorageService` — persistencia agnóstica de filtros en localStorage por `storageKey: string`. Separa por tenant: antepone el slug activo (`acme:contratos:filters:v1`), así que la clave del consumidor describe solo el recurso y no lleva el tenant.
- **Paginación fija de 25** — el backend pagina siempre de a `LIST_PAGE_SIZE` (25) e ignora `limit`/`page_size`. No se manda tamaño (`ListQuery` no tiene `pageSize`; `buildListParams` solo arma `?page=`) y `<lib-data-table>` no ofrece selector. Pedir otro tamaño desalinea el paginador: con 10 se ven 10 de 25 y la página siguiente da 404 «Página inválida». **No se usa `fetchAllPages` en código nuevo: siempre se pagina** (la lista con su paginador; la búsqueda y los filtros, en el backend). Si un caso de verdad necesita el recurso completo, **se le consulta antes al usuario**, diciéndole cuál es y por qué se considera viable; no se agrega por cuenta propia. Tampoco se reemplaza por un `limit: 1000`. Los usos que ya existen se migran cuando se toque esa pantalla. Excepciones con contrato propio: `lista-dian/` (10) y recepción electrónica (`page_size`).

Cualquier app del monorepo puede usarlos para construir listas paginadas.

**Bloques comerciales cross-app** (los comparten el ERP y el POS; nada de PrimeNG):

- `lib/item/` — `Item`, `ItemService` (`item/lista/`, `item/{id}/`, `validar-uso/`), `ItemOption` + `toItemOption`.
- `lib/precio/` — `PrecioDetalleService` (`consultarPrecioItem` cotiza un ítem en la lista del cliente).
- `lib/documento/comercial/` — modelos y mapper de la línea comercial (`tasasDelItem`, `toLineaCalculo`, `comercialDetalleToPayload`, `precioUnitarioCon/SinImpuestos`…) y `precioListaDeContacto`.
- `lib/documento/pagos/` — `DocumentoPagoService` (`documento-pago/`, recurso aparte del documento) y `calcularPagos`.
- `lib/documento/pos/` — cabecera de la familia POS (`PosDocumentoRead/Payload/Valores`, `posDocumentoToPayload`).
- `lib/contacto/` — `TIPO_PERSONA`, `calcularDigitoVerificacion`, `construirNombreCorto` y `numeroIdentificacionUnicoValidator` (recibe la función `validar`).
- `lib/permisos/` — `ModelPermissionsService` (`GET /general/modelo/<id>/permiso/`), el catálogo `MODELO` y sus tipos. El resto de la capa de permisos (guards, menú, módulos) sigue en el ERP, que re-exporta esto desde `@erp/core/permissions`.

Los formularios (`FormGroup`) y las tablas editables de esas líneas siguen en el ERP: el POS tiene otra UX y solo comparte datos y cálculo.

### libs/ui — shared standalone components

- `TurnstileComponent` (`lib-turnstile`) — Cloudflare Turnstile widget. Reads `turnstileSiteKey` from `ENVIRONMENT`. Dev key `1x00000000000000000000AA` always passes.
- `GoogleSigninComponent` (`lib-google-signin`) — botón «Continuar con Google» (Google Identity Services). Solo emite `credencial` (el ID token); el login y el registro lo mandan a `AUTH_SERVICE.loginGoogle`, que responde igual que `login()` (sesión o desafío MFA). Lee `googleClientId` de `ENVIRONMENT`: está en dev, staging y prod (el mismo cliente OAuth en los tres). Cada origen que lo muestre (puertos de dev, dominios de staging y prod) debe estar en los _Authorized JavaScript origins_ del cliente OAuth en Google Cloud, o Google responde `origin_mismatch`.
- Auth pages (`LoginComponent`, `RegisterComponent`, `ForgotPasswordComponent`, `ResetPasswordComponent`, `ResendVerificationComponent`, `VerifyEmailComponent`) — fully implemented; each app routes to them via eager `component:` (Nx prohibits mixing lazy + static imports of the same lib).
- `AppSwitcherComponent` (`lib-app-switcher`) — waffle en el header (`app-header__actions`) que salta entre apps hermanas. Requiere que la app provea `CURRENT_APP` y declare las `<app>Url` de sus hermanas en `ENVIRONMENT`. Trae su propio dict (`AppSwitcherTranslationsHost` + `appSwitcherEs/En`), igual que las auth pages. Lo usan erp, turnos y pos.
- `SoporteComponent` (`lib-soporte`) — contacto con soporte en el header (`app-header__actions`, antes del app-switcher): despliega WhatsApp y correo, y el mensaje sale con empresa, app y pantalla ya escritas. Los datos viven en `libs/ui/src/lib/soporte/soporte.constants.ts`. Trae su propio dict (`SoporteTranslationsHost` + `soporteEs/En`). Lo usan erp, turnos, pos y cuenta; una app nueva lo suma a su header y a su `AppDict`.
- `AccessDeniedComponent` (`lib-access-denied`) — el estado de acceso denegado (403) que se pinta en lugar del contenido. Lo usan erp y pos; cada app declara `common.accessDenied` (`title`, `sub`, `back`) en su diccionario. En el POS lo monta el workspace-layout cuando `ForbiddenPageStore` bloquea la pantalla, salvo en Vender.
- `PageActionsComponent` (`lib-page-actions`) — la fila de botones de una página (volver / guardar). Se pega bajo el header al hacer scroll y solo entonces se viste de fondo + filete. Se usa envolviendo los botones, sin inputs. El sangrado lateral sale de `--page-gutter`, que **cada layout declara sobre su scrollport** con el valor de su padding (ya lo hacen los `workspace-layout` de erp, turnos y pos); un layout que no la declare cae al default de `1.75rem`. El scrollport **no debe llevar `padding-top`** (los navegadores no acuerdan desde dónde ancla un sticky con padding superior): el gutter de arriba va como espaciador `::before` en el flujo. Ver el patrón completo en `.interface-design/system.md`.
- Assets: `src/assets/logos/reddoc.svg` and `reddoc-on-dark.svg` — copied into each app's build via `project.json` assets glob.

### libs/feature-documentos — piezas de la ficha y del formulario de un documento

- `lib-comercial-documento-lineas-table`, `lib-lotes-linea-resumen`, `lib-comercial-documento-resumen`, `lib-documento-pagos-table` y `lib-document-estados`: componentes tontos de solo lectura que comparten las fichas del ERP y del POS.
- `lib-documento-electronico-menu`: el menú «Electrónico» de la ficha (emitir a la DIAN, corregir la cabecera electrónica, información de envíos). El botón lo pone la ficha en su `p-buttongroup` y abre el menú con `toggle($event)`; el menú va fuera del grupo. Los servicios de emisión (`DocumentoElectronicoEmisionService`, `DocumentoElectronicoErrorService`) viven en `@reddoc/core`; la pantalla de emisión por lotes sigue en el ERP (`@erp/core/documento-electronico`).
- Diálogos de la ficha: `lib-archivos-dialog` (adjuntos de un documento o de un registro, contra `general/archivo/`), `lib-contabilidad-dialog` (el libro contable del documento, contabilizar y descontabilizar; `DocumentoContabilizacionService` también lo usa la utilidad Contabilizar del ERP) y `lib-corregir-documento-dialog` (corrección contable sin desaprobar). El ERP los usa desde su botonera de detalle y sus maestros; el POS, desde el menú «Opciones» de su ficha. La zona de carga que usan (`lib-file-dropzone`) vive en `@reddoc/ui` y `formatBytes` en `@reddoc/core`.
- Widgets del **formulario**, sin nada del ERP: `lib-documento-pagos` (pagos editables), `lib-lotes-linea-boton` y su diálogo, `lib-impuesto-select`, `lib-item-autocomplete`, `lib-documento-referencia-select` (la factura que referencia una nota), `lib-cambios-sin-guardar`, `lib-mas-informacion` y `lib-vencimiento-hint`. Su lógica (filas, líneas diferidas, salir sin guardar, modelo de las notas) está en `@reddoc/core/formulario`. Las **pantallas** (formularios y tabla editable de líneas) no se comparten: cada app tiene su copia con su navegación y sus diálogos de alta.
- Traen su propio dict: `FichaDocumentoTranslationsHost` + `fichaDocumentoEs/En` y `FormularioDocumentoTranslationsHost` + `formularioDocumentoEs/En`, desde `@reddoc/feature-documentos/i18n`. Cada app los suma a su `AppDict` como `fichaDocumento` y `formularioDocumento`.
- Las reglas de qué acciones admite un documento según sus banderas (`capacidadesDocumento`), `DIAN_DOCUMENT_URL`, `PagoFormRawValue` y `pagoReadToFormValue` viven en `@reddoc/core`.

### libs/feature-base — building blocks de listados

- `DataTableComponent` (`lib-data-table`) — tabla "tonta": recibe `columns`, `items`, `rowActions` por input y emite eventos. Sin HTTP, sin config. Reusable por cualquier app.
- Tipos `RowAction`, `RowActionInvokedEvent`, `PageChangeEvent`.

### apps/erp — module architecture

El ERP usa un **enfoque híbrido** (documentado en `docs/architecture/erp-module-architecture.md`):

| Camino                                   | A quién aplica                                                                                                       | Cómo se implementa                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| ---------------------------------------- | -------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Framework configuracional (camino A)** | Documentos transaccionales (factura, nota crédito, etc.) sobre `/api/documento` discriminado por `documento_tipo_id` | `DocumentEntityConfig` declarativo + `MODULE_REGISTRY` lazy + resolvers + `BaseDocumentListComponent`. El **núcleo compartido** (tipos, `ENTITY_DATA_GATEWAY`/`HttpEntityDataGateway`, `DocumentoDetalleService`, `DOCUMENT_TYPE_ID`) vive en **`libs/core/documento`** (vía `@reddoc/core`, lo consumen erp y turnos); lo **ERP-específico** (registry, resolvers, store, actions, storage, `BaseDocumentListComponent`) vive en **`apps/erp/src/app/core/module-config/`**. |
| **Features directos (camino B)**         | Masters administrativos (contacto, ítem, sede, almacén, etc.) con endpoint propio                                    | Cada master: `services/*.service.ts` (extends `BaseHttpService`) + `pages/*-list/*-list.component.ts` que compone `<lib-data-table>` con inputs concretos                                                                                                                                                                                                                                                                                                                     |
| **Building blocks compartidos**          | Ambos caminos + otras apps potencialmente                                                                            | `<lib-data-table>` (`@reddoc/feature-base`), tipos `ColumnDef`/`FilterField`/`ListQuery`, `serializeListQuery`, `FilterStorageService` (todos en `@reddoc/core` data-list)                                                                                                                                                                                                                                                                                                    |

**Estructura del framework configuracional**:

El **núcleo compartido** vive en `libs/core/documento/` (expuesto por `@reddoc/core`, consumido por erp y turnos):

```
libs/core/src/lib/documento/
├── entity-config.types.ts       DocumentEntityConfig, ModuleConfig, EntityConfig, capabilities
├── module-config.types.ts       ModuleConfig
├── documento.types.ts           Read/Payload base de documento y detalle
├── document-types.constants.ts  DOCUMENT_TYPE_ID
├── entity-data-gateway.ts       ENTITY_DATA_GATEWAY (token) + EntityDataGateway (interface)
├── http-entity-data-gateway.service.ts  HttpEntityDataGateway
├── documento-detalle.service.ts DocumentoDetalleService
└── index.ts
```

Lo **ERP-específico** queda en `apps/erp/src/app/core/module-config/`:

```
apps/erp/src/app/core/module-config/
├── module-registry.token.ts     InjectionToken + ModuleConfigLoader / ModuleRegistry
├── module-registry.constant.ts  ERP_MODULE_REGISTRY (módulos transaccionales)
├── module-registry.service.ts   Carga lazy + cache + validación
├── module-navigation.store.ts   Signals del módulo/documento activos
├── resolvers/                   activeModuleResolver, activeDocumentResolver
├── data/                        documento.service.ts (el gateway compartido vive en libs/core/documento)
├── storage/                     buildEntityStorageKey (usa EntityConfig)
├── errors/                      Errores tipados del dominio
├── importar-documento/          Importación desde documento afectado
├── components/
│   └── base-document-list/      BaseDocumentListComponent (lazy load — NO exportar desde el barrel)
└── index.ts                     Re-exporta los tipos desde @reddoc/core; sin BaseDocumentListComponent (evita PrimeNG en el initial bundle)
```

El `BaseDocumentListComponent` se importa **siempre vía `loadComponent`** desde las rutas de documentos, no por barrel.

**Módulos como contexto de navegación**: el ERP se organiza en módulos (General, Compra, Venta, Inventario…). El módulo activo deriva del primer segmento de la URL tras el tenant: `/t/:slug/<modulo>/<entidad>`. Cada módulo aporta su `ErpModuleDescriptor` (en `apps/erp/src/app/features/<modulo>/<modulo>.module-descriptor.ts`) que declara su id, nombre, icono, ruta hija por defecto y las secciones del sidebar que muestra cuando está activo. La lista está en `apps/erp/src/app/core/erp-modules/erp-modules.registry.ts`.

- **Topbar** (`apps/erp/src/app/layouts/module-bar/`): renderiza un link por cada módulo habilitado por `PermissionsService`. Highlight al activo.
- **Sidebar** (`apps/erp/src/app/layouts/workspace-layout/`): se filtra al módulo activo leyendo `ActiveModuleStore.activeDescriptor().menu`. Empty state cuando no hay módulo activo (ej: `/t/:slug/dashboard`).
- **Active module store** (`apps/erp/src/app/core/erp-modules/active-module.store.ts`): signal escrito por `erpModuleResolver(id)` puesto en la ruta raíz de cada `<modulo>.routes.ts`.
- **Permisos** (`apps/erp/src/app/core/permissions/`): tres ejes ortogonales — a qué módulos entra el usuario (sus **aplicaciones** en la membresía: 1 Venta, 2 Compra, 3 Tesorería, 4 Cartera, 5 Inventario, 6 Humano, 7 Contabilidad, 8 Turno — `APLICACION_ACCESO` en `libs/core`; propietario, superusuario y soporte entran a todo), qué puede hacer el usuario sobre cada modelo del backend (hoy permite todo: `GET /general/modelo/<id>/permiso/` se retiró y solo cambia `ModelPermissionsService.fetch()` para conectar otra fuente) y si administra el contenedor (`rol_id`). Ver `docs/guides/permisos-erp.md` antes de tocarlo.

**Estructura de carpetas dentro de un módulo (camino B)**: cada master es un bounded context auto-contenido bajo `masters/<entity>/`:

```
apps/erp/src/app/features/<modulo>/
├── <modulo>.routes.ts              · dispatcher: delega cada master vía loadChildren
├── <modulo>.module-descriptor.ts   · ErpModuleDescriptor
├── shared/                         · solo si surge algo compartido entre masters del módulo
└── masters/
    └── <entity>/                   · singular, kebab-case (contacto, cuenta-banco, forma-pago)
        ├── <entity>.routes.ts      · list / new / edit / detail
        ├── <entity>.model.ts
        ├── <entity>.service.ts
        ├── <entity>.constants.ts
        ├── pages/
        │   ├── <plural>-list/      · plural para la lista
        │   ├── <entity>-form/      · singular — compartido create+edit
        │   └── <entity>-detail/
        ├── components/             · solo si surgen (NO crear preventivo)
        └── utils/                  · lógica de negocio específica
```

Regla: lo que solo importa a un master vive dentro del master.

**Para agregar un master nuevo** (camino B):

1. Crear `apps/erp/src/app/features/<modulo>/masters/<entity>/` con `<entity>.model.ts`, `<entity>.service.ts` (extends `BaseHttpService`), `<entity>.constants.ts`, `<entity>.routes.ts` y `pages/<plural>-list/<plural>-list.component.ts` componiendo `<lib-data-table>`.
2. En `<modulo>.routes.ts`, delegar: `{ path: '<plural>', loadChildren: () => import('./masters/<entity>/<entity>.routes').then(m => m.<ENTITY>_ROUTES) }`. URL: `/t/:slug/<modulo>/<plural>`.
3. Entrada en el `menu` del `<modulo>.module-descriptor.ts` (path relativo: `<plural>`).
4. Claves i18n `entities.<entity>.*` en `app.es.ts` / `app.en.ts`.

**Formularios (masters y documentos):** el botón de guardar **no** se deshabilita por `form.invalid` — un botón muerto no explica qué falta ni deja avanzar. Va `[disabled]="isSaving()"` y `libFocusInvalid` (`FocusInvalidDirective`, de `@reddoc/ui`) sobre el `<form>`: al intentar guardar en blanco marca todo como tocado —así aparece cada `<lib-field-error>`— y lleva a la persona al primer campo que falta. El guard `if (form.invalid …) return;` del `onSubmit` no cambia.

**Todo error se avisa, y una sola vez.** Ningún error HTTP puede quedar callado. El `errorInterceptor` (contrato completo en su cabecera, `libs/core/src/lib/interceptors/error.interceptor.ts`) muestra toast para red, 403, 404, 409, 429, otros 4xx y 5xx, pero **no para 400/422** (validación) ni para 401: esos los avisa la pantalla. Hay dos formas válidas, y no se mezclan:

- **El componente avisa todo:** la petición va con `{ errorToast: false }` y el `error:` hace `toast.error(titulo, extractErrorMessage(err, desc))` (o `extractBlobErrorMessage` en descargas) **para cualquier status**. Así los listados al eliminar (`deleteError`, los `remove(ids)` y el `HttpEntityDataGateway` ya lo pasan) y las acciones de una ficha (aprobar, desaprobar, imprimir).
- **Formulario con `FormErrorService.handle`:** la petición va **sin** `errorToast: false`. `handle` solo avisa la validación (400/422, inline o en toast) e ignora el resto, que lo avisa el interceptor.

`errorToast: false` + `FormErrorService` deja callado todo 500/403/404 (pasó con interrumpir vacación). Antes de cerrar, revisa qué hace el `error:` con un 400 **y** con un 500.

**Al guardar un documento se cae en su ficha, no en el listado:** crear y editar terminan en `routes.detail` para que la persona revise lo que quedó almacenado. En alta el id sale de la respuesta del `POST` (`extractDocumentoId`, en `@erp/core/module-config`); si no viniera, se cae al listado antes que navegar a una URL inválida. Excepción viva: depreciación y cierre, que al crear entran a `editar/:id` porque el documento nace vacío y sus líneas se cargan desde el form. Cancelar sigue volviendo al listado.

**Lo mismo vale para los masters:** crear y editar terminan en `detalle/:id` (con `masterNav`, `this.nav.ir('detalle', id)`; si no, un `navigateToDetail(id)` junto al `navigateToList()`). En alta el id sale de la entidad que devuelve el `create` del servicio; si no viniera, se cae al listado. Si el master se abre como modal (ítem desde la línea de un documento), cierra el modal y devuelve lo guardado.

**Para agregar un documento nuevo** (camino A):

1. Crear `<modulo>.config.ts` que exporte `ModuleConfig` con sus `documents`.
2. Registrar en `ERP_MODULE_REGISTRY` (1 línea).
3. Lazy route bajo `<modulo>.routes.ts` que cargue `BaseDocumentListComponent` vía `loadComponent`. URL final: `/t/:slug/<modulo>/<documento>/list`.
4. Sumar la entrada al `menu` de `<modulo>.module-descriptor.ts`.

**Para agregar un módulo nuevo**:

1. Crear `features/<id>/<id>.module-descriptor.ts` con el `ErpModuleDescriptor`.
2. Crear `features/<id>/<id>.routes.ts` con `erpModuleResolver('<id>')` y rutas hijas (o placeholder).
3. Registrarlo en `apps/erp/src/app/core/erp-modules/erp-modules.registry.ts`.
4. Agregar la entrada `loadChildren` en `app.routes.ts` bajo `/t/:tenantSlug`.
5. Sumar las claves i18n `modules.<id>.name` en `app.es.ts` / `app.en.ts`.

**No usar el framework para**: `contenedores`, `dashboard`, settings de usuario, wizards. Esas son features tradicionales sin tabla genérica.

### Tenant scoping de las peticiones HTTP (`X-Tenant`)

El `tenantInterceptor` (`libs/core`) agrega la cabecera `X-Tenant` con el slug del tenant activo. **No conoce ninguna feature**: cada petición declara su scope mediante el `HttpContextToken` `TENANT_SCOPED` (default `true` — la mayoría de los endpoints del ERP son tenant-scoped).

- **Master tenant-scoped** (lo normal): nada que hacer. `BaseHttpService` ya marca `tenantScoped = true`.
- **Servicio global** (endpoint en el schema público — `/contenedor/`, `/seguridad/usuario…`, catálogos globales): declarar `protected override readonly tenantScoped = false;` **en el propio servicio**. No se toca `libs/core`. Si el servicio inicializa una petición en un field initializer, el override debe declararse **antes** de ese campo.
- **Servicio con endpoints mixtos** (raro): pasar un `HttpContext` con `TENANT_SCOPED` por petición.
- `BaseAuthService` ya marca sus llamadas `/seguridad/*` como globales.

Olvidar marcar un servicio global → el backend resuelve contra el schema del tenant y responde **404**. El fix es local al servicio, visible en su code review.

## Key conventions

- **Standalone components** throughout — no NgModules.
- **Signals** for local state (`signal()`, `computed()`); no `BehaviorSubject` in new code.
- **Lazy loading** — feature routes use `loadComponent` / `loadChildren`. Exception: pages from `@reddoc/ui` are eager-loaded (Nx module-boundaries rule).
- **`provideAppInitializer`** in each SPA's `app.config.ts` calls `auth.me()` on startup to rehydrate session from cookie.
- **Commits** follow Conventional Commits (`feat:`, `fix:`, `chore:`, etc.) — enforced by commitlint on PRs. Body lines max 100 chars.
- **SCSS** — component styles are scoped; global Tailwind brand tokens live in `libs/styles/src/tailwind/brand.css`. Avoid inline styles.
- **Typed errors** — never `throw new Error('msg')` generic. Define a specific class extending `Error`.
- **No `any`** — use `unknown` + narrowing where the type is genuinely unknown.
- **Fechas** — el formato sale de `FORMATO_FECHA` (`@reddoc/core`), única fuente para las tres
  notaciones (PrimeNG, `| date` de Angular, y con hora). Para pintar: `formatFechaCorta`
  (`05/08/2026` — campos, tablas, fichas) o `formatFechaLarga` (`05 de agosto de 2026` — solo la
  cabecera de un documento). Un `<p-datepicker>` **no declara `dateFormat`**: lo hereda del
  translation global (`REDDOC_PRIMENG_ES`); solo se declara para mostrar otra cosa, como `mm/yy`
  al elegir un mes. Nada de `toLocaleDateString` suelto ni de `iso.slice(0, 10)`. Todo componente
  que use `<p-datepicker>` suma `MascaraFechaDirective` (`@reddoc/ui`) a sus `imports`: el selector
  es el propio elemento, así que sin el import el calendario queda sin máscara y nada avisa.
- **Readonly by default** — prefer `readonly` properties and `readonly` arrays in configs and contracts.

## Tener en cuenta

- Para los textos no crees por ejemplo "Nueva Empresa" esta mal para nosotros, debe ser "Nueva empresa" no uses mayusculas al inicio de las palabras despues de la primera palabra
- No comitees sin que yo te lo pida explicitamente
- siempre procura usar clases de tailwind
- Cuando un valor viene vacío (`null`, `undefined`, `''`) se deja la celda o el campo **vacío**: nada de `—`, `-` ni `N/A` como relleno. En plantillas basta `{{ valor }}` (Angular pinta vacío un `null`), sin `?? '—'` ni `|| '—'`; en helpers, `formatFechaCorta(valor, '')` y `return ''`

## Documentación de arquitectura

- `docs/architecture/erp-module-architecture.md` — decisión arquitectónica completa del framework de módulos del ERP (enfoque híbrido v2.0). Leerlo antes de agregar masters o documentos al ERP.
- `docs/guides/agregar-modulo-erp.md` — guía paso a paso (recetario) para agregar un módulo nuevo al ERP sin perderse: esqueleto navegable en 5 pasos + cómo sumar masters/documentos y el menú del sidebar.
- `docs/guides/agregar-documento-erp.md` — guía paso a paso para agregar un documento transaccional (camino A): `DocumentEntityConfig`, registro en el `ModuleConfig`/registry, rutas con resolvers y capabilities. Incluye el caso "primer documento del módulo".
- `docs/guides/permisos-erp.md` — cómo se decide qué ve y qué puede abrir un usuario dentro del tenant, explicado como recorrido en 6 pasos (de dónde salen los permisos → topbar → sidebar → ruta → botones → 403 del backend). Cubre los tres ejes (plan del tenant / permisos del usuario / rol de contenedor), el catálogo de modelos del backend (`MODELO`, espejo de `gen_modelo`), `withPermission` y el `ForbiddenPageStore`. Leerlo antes de tocar permisos o de sumar un master a un módulo ya migrado.
- `docs/guides/importar-erp.md` — cómo funciona la **importación por Excel** de un listado: el `ImportDialogComponent` (tonto) + el `importar(file)` multipart del servicio + `parseImportErrors`. Distingue las tres cosas que el diálogo ofrece y que se confunden: el archivo del usuario, la **plantilla** (`…/importar-ejemplo/`, del backend) y los **maestros** (XLSX públicos de consulta, declarados por listado con `IMPORT_MASTER.*`). Leerlo antes de sumar importación a un master.
- `docs/guides/agregar-accion-extra-erp.md` — guía paso a paso para agregar una **acción extra** a un documento (botón en el dropdown "Acciones" que abre su propio modal y endpoint): patrón `EntityActionStrategy` + registro en `ENTITY_ACTION_PROVIDERS` + `extraActionIds`. Ejemplo vivo: "Generar" en pedido-servicio.
- `docs/guides/hotfix.md` — cómo sale un cambio a producción: el release normal (`dev → main`) y el **hotfix** desde `main` cuando `dev` tiene cambios que no deben salir (rama `hotfix/<tema>`, release patch, PR a `main` y el PR `main → dev` que no se salta para no duplicar la versión).
- `docs/guides/pos.md` — cómo funciona la caja del POS (configuración por dispositivo, carritos, cobro reanudable, atajos, modo tablet), el mapa del código y las reglas al tocarlo (entry points de `@reddoc/ui`, sin ids fijos del tenant). El análisis de la migración, el plan por sprints y las consultas pendientes con backend están en `docs/architecture/pos-*.md`.
