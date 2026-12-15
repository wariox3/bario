import { map, shareReplay, type Observable } from 'rxjs';
import type {
  DocumentoFila,
  DocumentoTipoOpcion,
  ModeloFila,
  ModeloOpcion,
} from '../../sections/grupos/grupo.model';
import { ACCIONES_DOCUMENTO, ACCIONES_MODELO } from '../../sections/grupos/grupo.model';
import { normalizarBusqueda } from '../../sections/grupos/grupos.utils';
import { mapPagina, paginar } from '../pagina-remota/pagina-remota';
import type { AccionesFila, FilaMatriz, MatrizFuente, OpcionMatriz } from './acciones-matriz.types';
import { extraerAcciones } from './acciones-matriz.utils';

/**
 * Normalizan lo que responde el backend a la forma de la matriz. Los usan los
 * paneles del grupo y del usuario para armar su `MatrizFuente`.
 */

/**
 * La banda es la aplicación por su nombre. Si el backend aún no manda el nombre,
 * cae al código (`venta`): la plantilla le sube la primera letra.
 */
export function filaDeModelo(fila: ModeloFila): FilaMatriz {
  return {
    id: fila.id,
    item: fila.modelo,
    nombre: fila.modelo_nombre ?? '',
    grupo: fila.modelo_aplicacion_nombre || fila.modelo_app || '',
    acciones: extraerAcciones(fila, ACCIONES_MODELO),
  };
}

export function opcionDeModelo(modelo: ModeloOpcion): OpcionMatriz {
  const grupo = modelo.aplicacion_nombre || modelo.app;
  return {
    id: modelo.id,
    nombre: modelo.nombre,
    grupo,
    detalle: `${grupo} · ${modelo.tipo_nombre}`,
  };
}

export function filaDeDocumento(fila: DocumentoFila): FilaMatriz {
  return {
    id: fila.id,
    item: fila.documento_tipo,
    nombre: fila.documento_tipo_nombre ?? '',
    grupo: fila.documento_tipo_aplicacion_nombre ?? '',
    acciones: extraerAcciones(fila, ACCIONES_DOCUMENTO),
  };
}

export function opcionDeDocumentoTipo(tipo: DocumentoTipoOpcion): OpcionMatriz {
  const grupo = tipo.aplicacion_nombre ?? '';
  return {
    id: tipo.id,
    nombre: tipo.nombre,
    grupo,
    detalle: grupo,
  };
}

/**
 * El catálogo de tipos de documento llega completo (37 fijos): se pide una vez,
 * al abrir el picker, y se ordena, se filtra y se pagina acá. La búsqueda no
 * distingue tildes y solo salen las aplicaciones que tienen algún documento.
 */
export function catalogoDeDocumentos(
  pedir: Observable<readonly DocumentoTipoOpcion[]>,
): Pick<MatrizFuente, 'catalogo' | 'aplicaciones'> {
  // Tras un fallo, la siguiente suscripción lo vuelve a pedir.
  const tipos = pedir.pipe(
    map((todos) => [...todos].sort(porAplicacionYNombre)),
    shareReplay(1),
  );
  return {
    catalogo: ({ pagina, busqueda, aplicacionId }) => {
      const termino = normalizarBusqueda(busqueda.trim());
      return tipos.pipe(
        map((todos) =>
          todos.filter(
            (tipo) =>
              (aplicacionId === null || tipo.aplicacion === aplicacionId) &&
              normalizarBusqueda(tipo.nombre).includes(termino),
          ),
        ),
        map((filtrados) => mapPagina(paginar(filtrados, pagina), opcionDeDocumentoTipo)),
      );
    },
    aplicaciones: () =>
      tipos.pipe(
        map((todos) => {
          const nombres = new Map<number, string>();
          for (const { aplicacion, aplicacion_nombre } of todos)
            if (aplicacion !== null) nombres.set(aplicacion, aplicacion_nombre ?? '');
          return [...nombres].map(([id, nombre]) => ({ id, nombre }));
        }),
      ),
  };
}

/** Los que no tienen aplicación van al final. */
function porAplicacionYNombre(a: DocumentoTipoOpcion, b: DocumentoTipoOpcion): number {
  const aplicacion = (a.aplicacion ?? Infinity) - (b.aplicacion ?? Infinity);
  return aplicacion || a.nombre.localeCompare(b.nombre, 'es');
}

/**
 * Todas las banderas de `lista`, con `false` en las que no vengan: el alta las
 * pide completas.
 */
export function completarAcciones<A extends string>(
  acciones: AccionesFila,
  lista: readonly A[],
): Record<A, boolean> {
  return Object.fromEntries(lista.map((accion) => [accion, acciones[accion] ?? false])) as Record<
    A,
    boolean
  >;
}
