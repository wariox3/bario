import type {
  DocumentoFila,
  DocumentoTipoOpcion,
  ModeloFila,
  ModeloOpcion,
} from '../../sections/grupos/grupo.model';
import { ACCIONES_DOCUMENTO, ACCIONES_MODELO } from '../../sections/grupos/grupo.model';
import type { AccionesFila, FilaMatriz, OpcionMatriz } from './acciones-matriz.types';
import { GRUPO_SIN_ORDEN, extraerAcciones } from './acciones-matriz.utils';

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
    grupoOrden: fila.modelo_aplicacion_id ?? GRUPO_SIN_ORDEN,
    acciones: extraerAcciones(fila, ACCIONES_MODELO),
  };
}

export function opcionDeModelo(modelo: ModeloOpcion): OpcionMatriz {
  const grupo = modelo.aplicacion_nombre || modelo.app;
  return {
    id: modelo.id,
    nombre: modelo.nombre,
    grupo,
    grupoOrden: modelo.aplicacion ?? GRUPO_SIN_ORDEN,
    detalle: `${grupo} · ${modelo.tipo_nombre}`,
  };
}

export function filaDeDocumento(fila: DocumentoFila): FilaMatriz {
  return {
    id: fila.id,
    item: fila.documento_tipo,
    nombre: fila.documento_tipo_nombre ?? '',
    grupo: fila.documento_tipo_aplicacion_nombre ?? '',
    grupoOrden: fila.documento_tipo_aplicacion_id ?? GRUPO_SIN_ORDEN,
    acciones: extraerAcciones(fila, ACCIONES_DOCUMENTO),
  };
}

export function opcionDeDocumentoTipo(tipo: DocumentoTipoOpcion): OpcionMatriz {
  const grupo = tipo.aplicacion_nombre ?? '';
  return {
    id: tipo.id,
    nombre: tipo.nombre,
    grupo,
    grupoOrden: tipo.aplicacion ?? GRUPO_SIN_ORDEN,
    detalle: grupo,
  };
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
