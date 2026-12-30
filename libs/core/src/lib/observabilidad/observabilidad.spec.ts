import { HttpErrorResponse } from '@angular/common/http';
import { extraerError } from './observabilidad';

jest.mock('@sentry/angular', () => ({}));

describe('extraerError', () => {
  const porDefecto = jest.fn((error: unknown) => `extraído: ${String(error)}`);

  beforeEach(() => porDefecto.mockClear());

  it('deja pasar entero un HttpErrorResponse, para que beforeSend lo descarte', () => {
    const http = new HttpErrorResponse({ status: 502, url: '/api/x/' });

    expect(extraerError(http, porDefecto)).toBe(http);
    expect(porDefecto).not.toHaveBeenCalled();
  });

  it('reconoce el HttpErrorResponse que zone.js envuelve en ngOriginalError', () => {
    const http = new HttpErrorResponse({ status: 0 });

    expect(extraerError({ ngOriginalError: http }, porDefecto)).toBe(http);
  });

  it('el resto de errores sigue por el extractor por defecto', () => {
    const error = new TypeError('x is not iterable');

    expect(extraerError(error, porDefecto)).toBe(`extraído: ${String(error)}`);
    expect(extraerError(null, porDefecto)).toBe('extraído: null');
  });
});
