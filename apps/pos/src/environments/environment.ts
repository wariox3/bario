import type { ReddocEnvironment } from '@reddoc/core';

export const environment: ReddocEnvironment & { production: boolean } = {
  production: false,
  consultaDianSimulada: true,
  apiUrl: '/api',
  turnstileSiteKey: '1x00000000000000000000AA',
  googleClientId: '661269425708-0o8382v0gtpbfbm7058f3417vdbqb9dk.apps.googleusercontent.com',
  landingUrl: 'http://localhost:4200',
  erpUrl: 'http://localhost:4201',
  cuentaUrl: 'http://localhost:4203',
  turnosUrl: 'http://localhost:4206',
};
