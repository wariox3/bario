import { of, type Observable } from 'rxjs';
import type { DocumentoTipoOpcion } from '../../sections/grupos/grupo.model';
import { catalogoDeDocumentos } from './acciones-matriz.fuentes';

const tipo = (id: number, nombre: string, aplicacion: number | null): DocumentoTipoOpcion => ({
  id,
  nombre,
  aplicacion,
  aplicacion_nombre: aplicacion === null ? null : `App ${aplicacion}`,
});

const TIPOS = [
  tipo(1, 'NÓMINA', 6),
  tipo(2, 'SIN APLICACIÓN', null),
  tipo(3, 'OTRO SIN APLICACIÓN', null),
  tipo(4, 'NOTA CRÉDITO', 1),
  tipo(5, 'FACTURA', 1),
];

function valor<T>(origen: Observable<T>): T | undefined {
  let ultimo: T | undefined;
  origen.subscribe((v) => (ultimo = v));
  return ultimo;
}

const ids = (busqueda: string, aplicacionId: number | null) =>
  valor(
    catalogoDeDocumentos(of(TIPOS)).catalogo({ pagina: 0, busqueda, aplicacionId }),
  )?.results.map((opcion) => opcion.id);

describe('catalogoDeDocumentos', () => {
  it('ordena por aplicación y nombre, con los que no tienen aplicación al final', () => {
    expect(ids('', null)).toEqual([5, 4, 1, 3, 2]);
  });

  it('busca sin distinguir tildes y filtra por aplicación', () => {
    expect(ids('credito', null)).toEqual([4]);
    expect(ids('', 6)).toEqual([1]);
  });

  it('ofrece solo las aplicaciones que tienen documentos', () => {
    expect(valor(catalogoDeDocumentos(of(TIPOS)).aplicaciones())).toEqual([
      { id: 1, nombre: 'App 1' },
      { id: 6, nombre: 'App 6' },
    ]);
  });
});
