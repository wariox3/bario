import type { ReddocEnvironment } from '@reddoc/core';

export const environment: ReddocEnvironment & { production: boolean } = {
  production: false,
  apiUrl: '/api',
  turnstileSiteKey: '0x4AAAAAADSiAQzHQjzVDw1n',
  googleClientId: '661269425708-0o8382v0gtpbfbm7058f3417vdbqb9dk.apps.googleusercontent.com',
  landingUrl: 'https://reddoc.uk',
  wompiPublicKey: 'pub_test_HrxfoMdxFQFlRQ5be2n0jplrqpAViOKb',
  wompiRedirectOrigin: '',
};
