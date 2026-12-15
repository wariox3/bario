import { SENTRY_PRODUCCION, type ReddocEnvironment } from '@reddoc/core';

export const environment: ReddocEnvironment & { production: boolean } = {
  production: true,
  apiUrl: '/api',
  turnstileSiteKey: '0x4AAAAAAGNy9XOEJpOisnrx',
  googleClientId: '661269425708-0o8382v0gtpbfbm7058f3417vdbqb9dk.apps.googleusercontent.com',
  landingUrl: 'https://reddoc.co',
  cuentaUrl: 'https://cuenta.reddoc.co',
  turnosUrl: 'https://turnos.reddoc.co',
  posUrl: 'https://pos.reddoc.co',
  sentry: SENTRY_PRODUCCION,
};
