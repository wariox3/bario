import type { ReddocEnvironment } from '@reddoc/core';

export const environment: ReddocEnvironment & { production: boolean } = {
  production: false,
  apiUrl: '/api',
  turnstileSiteKey: '1x00000000000000000000AA',
  googleClientId: '661269425708-0o8382v0gtpbfbm7058f3417vdbqb9dk.apps.googleusercontent.com',
  landingUrl: 'http://localhost:4200',
  wompiPublicKey: 'pub_test_HrxfoMdxFQFlRQ5be2n0jplrqpAViOKb',
  wompiRedirectOrigin: 'https://app.reddoc.uk',
};
