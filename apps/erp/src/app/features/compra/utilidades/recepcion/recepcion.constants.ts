/**
 * Pestañas de Recepción. Cada una es una ruta hija de `utilidades/recepcion`:
 * el enlace se puede compartir y el botón atrás del navegador pasa entre ellas.
 */
export const RECEPCION_TAB = {
  documentos: 'documentos',
  correos: 'correos',
} as const;

export type RecepcionTab = (typeof RECEPCION_TAB)[keyof typeof RECEPCION_TAB];

/** Orden en que se pintan las pestañas; la primera es la que abre por defecto. */
export const RECEPCION_TABS: readonly RecepcionTab[] = [
  RECEPCION_TAB.documentos,
  RECEPCION_TAB.correos,
];
