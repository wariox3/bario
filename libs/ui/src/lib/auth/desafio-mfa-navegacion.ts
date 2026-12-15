import type { Router } from '@angular/router';
import type { MfaDesafio } from '@reddoc/core';

/**
 * Pasa un desafío MFA del registro al login.
 *
 * «Registrarse con Google» con un correo que ya tiene cuenta y MFA activo responde con
 * el desafío, pero el paso del código vive en el login. Se lleva en el `state` de la
 * navegación: queda en memoria, no en la URL ni en el historial visible.
 */
const CLAVE = 'desafioMfa';

export function estadoConDesafioMfa(desafio: MfaDesafio): Record<string, MfaDesafio> {
  return { [CLAVE]: desafio };
}

/**
 * El desafío que trae la navegación en curso, o `null`. Se llama en el constructor del
 * login, mientras la navegación que lo abrió sigue siendo la actual. Valida la forma en
 * vez de castear: el `state` también se restaura desde el historial.
 */
export function leerDesafioMfaDeNavegacion(router: Router): MfaDesafio | null {
  const estado: unknown = router.currentNavigation()?.extras.state?.[CLAVE];
  if (estado === null || typeof estado !== 'object') return null;

  const { mfa_token, metodo } = estado as Partial<Record<keyof MfaDesafio, unknown>>;
  if (typeof mfa_token !== 'string') return null;
  return { mfa_token, metodo: typeof metodo === 'string' ? metodo : '' };
}
