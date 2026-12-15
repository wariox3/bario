import type { PermisoCatalogo } from './grupo.model';
import { filtrarPermisos, type FiltroPermisos } from './grupos.utils';

const permiso = (cambios: Partial<PermisoCatalogo>): PermisoCatalogo => ({
  id: 1,
  app: 'humano',
  aplicacion: 6,
  aplicacion_nombre: 'Humano',
  codigo: 'nomina',
  nombre: 'Nómina',
  tipo: 'I',
  tipo_nombre: 'Informe',
  orden: 1,
  ...cambios,
});

const CATALOGO = [
  permiso({}),
  permiso({ id: 2, nombre: 'Aporte', tipo: 'F' }),
  permiso({ id: 3, nombre: 'Ventas', aplicacion: 1 }),
];

const ids = (filtro: Partial<FiltroPermisos>) =>
  filtrarPermisos(CATALOGO, { busqueda: '', tipo: null, aplicacionId: null, ...filtro }).map(
    (p) => p.id,
  );

describe('filtrarPermisos', () => {
  it('sin filtros deja el catálogo en su orden', () => {
    expect(ids({})).toEqual([1, 2, 3]);
  });

  it('busca sin distinguir tildes ni mayúsculas', () => {
    expect(ids({ busqueda: ' NOMINA ' })).toEqual([1]);
  });

  it('combina tipo y aplicación', () => {
    expect(ids({ tipo: 'I', aplicacionId: 6 })).toEqual([1]);
  });
});
