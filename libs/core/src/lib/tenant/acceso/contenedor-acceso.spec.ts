import {
  APLICACION_ACCESO,
  administraContenedor,
  readModuleAccessFlags,
} from './contenedor-acceso';

const MIEMBRO = { propietario: false, administrador: false, soporte: false } as const;

describe('readModuleAccessFlags', () => {
  it('cada aplicación del catálogo habilita su módulo y las demás se ignoran', () => {
    const flags = readModuleAccessFlags({ ...MIEMBRO, aplicaciones: [1, 7, 42] });
    expect(flags).toEqual(new Set(['acceso_venta', 'acceso_contabilidad']));
  });

  it('el catálogo cubre los 8 accesos, uno por aplicación', () => {
    const flags = readModuleAccessFlags({
      ...MIEMBRO,
      aplicaciones: [...APLICACION_ACCESO.keys()],
    });
    expect(flags?.size).toBe(8);
  });

  it('sin aplicaciones no habilita ningún módulo (Set vacío, no null)', () => {
    expect(readModuleAccessFlags({ ...MIEMBRO, aplicaciones: [] })).toEqual(new Set());
  });

  it('una membresía sin el campo aplicaciones no rompe: Set vacío', () => {
    const sinCampo = { ...MIEMBRO } as Parameters<typeof readModuleAccessFlags>[0];
    expect(readModuleAccessFlags(sinCampo)).toEqual(new Set());
  });

  it.each(['propietario', 'administrador', 'soporte'] as const)(
    '%s entra a todo aunque no tenga aplicaciones',
    (bandera) => {
      expect(readModuleAccessFlags({ ...MIEMBRO, aplicaciones: [], [bandera]: true })).toBeNull();
    },
  );

  it('sin contenedor en memoria no restringe', () => {
    expect(readModuleAccessFlags(null)).toBeNull();
  });
});

describe('administraContenedor', () => {
  it('propietario y administrador administran', () => {
    expect(administraContenedor({ propietario: true, administrador: false })).toBe(true);
    expect(administraContenedor({ propietario: false, administrador: true })).toBe(true);
  });

  it('un miembro, sin banderas o sin contenedor no administra', () => {
    expect(administraContenedor({ propietario: false, administrador: false })).toBe(false);
    expect(administraContenedor({ propietario: false })).toBe(false);
    expect(administraContenedor(null)).toBe(false);
  });
});
