import { HttpErrorResponse, HttpStatusCode } from '@angular/common/http';
import type { AppDict } from '@erp/i18n';
import { parseRedEDocError } from '@erp/features/asistente-electronico/rededoc-error';
import { CUFE_LONGITUD } from './cargar-cufe.model';

/** Lo que dicen igual las dos ventanas de carga por CUFE: la de uno y la de varios. */
type TextosCarga = AppDict['entities']['documentoRecibido']['cargaCufe'];

/** Qué tiene de malo un CUFE inválido. */
export function motivoCufeInvalido(cufe: string, c: TextosCarga): string {
  return cufe.length === CUFE_LONGITUD
    ? c.noHexadecimal
    : c.longitud.replace('{n}', String(cufe.length));
}

/** ¿Falló sin saberse si RedEDoc alcanzó a registrar algo? */
export function esCargaIncierta(err: unknown): boolean {
  return err instanceof HttpErrorResponse && (err.status === 0 || err.status >= 500);
}

/** Los mensajes del backend tal cual; el 429 lleva el `limite` de cada endpoint. */
export function mensajesCargaCufe(err: unknown, c: TextosCarga, limite: string): readonly string[] {
  if (err instanceof HttpErrorResponse && err.status === HttpStatusCode.TooManyRequests) {
    return [limite];
  }
  const { mensajes } = parseRedEDocError(err, c.errorGenerico);
  return esCargaIncierta(err) ? [...mensajes, c.reintentar] : mensajes;
}
