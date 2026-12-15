import { HttpContextToken } from '@angular/common/http';

/**
 * ¿El `errorInterceptor` debe avisar del error con un toast?
 *
 * Default `true`: un error que nadie muestra es un error invisible. Se declara
 * `false` cuando **la pantalla se hace cargo** — por ejemplo un listado que ante
 * un 403 renderiza su propio estado de "no tienes acceso" en el lugar de la
 * tabla. Ahí el toast sería el mismo mensaje dos veces.
 *
 * Silenciar el toast **no** silencia el error: el observable sigue fallando y el
 * componente lo recibe en su `error:`. Lo único que se pierde es el aviso
 * genérico, que es justamente lo que se está reemplazando.
 *
 * No aplica al 401: el refresh de token corre igual, porque no es un aviso sino
 * un mecanismo.
 */
export const ERROR_TOAST = new HttpContextToken<boolean>(() => true);

/**
 * ¿La petición trae **el contenido de la pantalla**?
 *
 * Decide qué hace el `errorInterceptor` ante un 403:
 *
 * - `true`: la pantalla no tiene qué mostrar sin esa respuesta. El interceptor la
 *   reemplaza por el estado de acceso denegado (`ForbiddenPageStore`) y corta el
 *   error, para que la página no sume su «No se pudo cargar».
 * - `false`: es una acción puntual (guardar, exportar, borrar). Un toast y la
 *   pantalla sigue sirviendo.
 * - `null` (default, sin declarar): manda la convención de los listados del
 *   monorepo, un `POST` a `…/lista/`.
 *
 * Se declara en el servicio y no se deduce de la URL porque los informes migrados
 * (`/<modulo>/informe/<x>/`) responden la página y el Excel en el mismo endpoint:
 * la misma URL es contenido o acción según quién la llame.
 */
export const PAGE_CONTENT = new HttpContextToken<boolean | null>(() => null);
