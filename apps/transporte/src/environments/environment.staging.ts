import type { ReddocEnvironment } from '@reddoc/core';

export const environment: ReddocEnvironment & { production: boolean } = {
  production: false,
  apiUrl: '/api',
  turnstileSiteKey: 'REEMPLAZAR_STAGING',
  googleClientId: '661269425708-0o8382v0gtpbfbm7058f3417vdbqb9dk.apps.googleusercontent.com',
  landingUrl: 'https://reddoc.uk',
};
