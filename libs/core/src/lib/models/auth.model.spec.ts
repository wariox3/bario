import { cuentaSinClave, type BaseUsuario } from './auth.model';

const usuario = (extra: Partial<BaseUsuario> = {}): BaseUsuario => ({
  id: 1,
  email: 'ana@ejemplo.com',
  ...extra,
});

describe('cuentaSinClave', () => {
  it('es verdadero solo con tiene_clave en false (cuenta de Google)', () => {
    expect(cuentaSinClave(usuario({ tiene_clave: false }))).toBe(true);
  });

  it('con clave, o sin el campo, se asume que la cuenta tiene clave', () => {
    expect(cuentaSinClave(usuario({ tiene_clave: true }))).toBe(false);
    expect(cuentaSinClave(usuario())).toBe(false);
  });

  it('sin sesión no hay cuenta sin clave', () => {
    expect(cuentaSinClave(null)).toBe(false);
    expect(cuentaSinClave(undefined)).toBe(false);
  });
});
