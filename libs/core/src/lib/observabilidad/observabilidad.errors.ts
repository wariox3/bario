/** El backend respondió 5xx. Lo reporta `observabilidadInterceptor`. */
export class RespuestaServidorError extends Error {
  override readonly name = 'RespuestaServidorError';

  constructor(
    readonly metodo: string,
    readonly ruta: string,
    readonly status: number,
  ) {
    super(`${metodo} ${ruta} respondió ${status}`);
  }
}

/**
 * El proxy respondió 502/503/504 (o Cloudflare, 520–524): el backend estaba
 * caído, reiniciando o no contestó a tiempo. Lo reporta `observabilidadInterceptor` en un solo issue
 * por status —una caída tumba todas las peticiones de la pantalla a la vez y,
 * agrupada por endpoint, abría un issue por cada una—. El endpoint va en el
 * tag `http.route`.
 */
export class BackendNoDisponibleError extends Error {
  override readonly name = 'BackendNoDisponibleError';

  constructor(
    readonly metodo: string,
    readonly ruta: string,
    readonly status: number,
  ) {
    super(`El backend no respondió (${status})`);
  }
}

/**
 * Una parte de la app (chunk lazy) no cargó ni después de recargar la página:
 * ya no es el caso normal de "hubo deploy y la pestaña tenía la versión vieja".
 */
export class ChunkNoCargaError extends Error {
  override readonly name = 'ChunkNoCargaError';

  constructor(readonly url: string) {
    super(`No se pudo cargar una parte de la app al navegar a ${url}, ni tras recargar`);
  }
}
