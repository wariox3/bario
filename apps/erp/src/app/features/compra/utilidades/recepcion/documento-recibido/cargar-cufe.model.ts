import type { DocumentoRecibido } from './documento-recibido.model';

/**
 * Carga de documentos recibidos por su CUFE. Uno solo se registra en el momento
 * (`documento-cargar-cufe/`); varios se encolan (`documento-cargar-cufes/`).
 *
 * El backend rechaza la petición entera si un CUFE está mal formado, así que lo
 * pegado se separa y se valida aquí antes de enviarlo.
 */

/** Tope de CUFE por petición (`RECEPCION_CUFES_MAXIMO` en el backend). */
export const CUFES_MAXIMO = 200;

/** Caracteres hexadecimales de un CUFE. */
export const CUFE_LONGITUD = 96;

/** Desde este largo, un texto corrido se toma como un CUFE mal copiado y no como otra columna. */
const LONGITUD_SOSPECHOSA = 40;

const CUFE = /^[0-9a-f]{96}$/;

/** Un texto con pinta de CUFE hallado en lo pegado. */
export interface CufeLeido {
  /** En minúsculas. */
  readonly cufe: string;
  readonly valido: boolean;
}

/** Carga de uno solo: el documento, y si se creó (201) o ya estaba (200). */
export interface CufeCargado {
  readonly creado: boolean;
  readonly documento: DocumentoRecibido;
}

/**
 * Carga de varios (202): solo cantidades. Los encolados van apareciendo en la
 * bandeja; los que no se pueden registrar se descartan sin avisar.
 */
export interface CufesEncolados {
  readonly encolados: number;
  readonly repetidos: number;
}

/**
 * Saca los CUFE de un texto pegado: una columna de Excel, varias columnas con
 * encabezado o el enlace del QR de la DIAN. Une los repetidos y respeta el orden.
 * Uno solo partido en renglones (como sale de un PDF) se vuelve a unir.
 */
export function leerCufes(texto: string): readonly CufeLeido[] {
  const unido = texto.replace(/\s+/g, '').toLowerCase();
  if (CUFE.test(unido)) return [{ cufe: unido, valido: true }];

  const palabras = texto.toLowerCase().match(/[0-9a-z]+/g) ?? [];
  const candidatos = palabras.filter((palabra) => palabra.length >= LONGITUD_SOSPECHOSA);
  return [...new Set(candidatos)].map((cufe) => ({ cufe, valido: CUFE.test(cufe) }));
}

/** `6812945af6b6…7fc0e0e6`: lo que basta para reconocerlo en pantalla. */
export function abreviarCufe(cufe: string): string {
  return `${cufe.slice(0, 12)}…${cufe.slice(-8)}`;
}

/** Lee un solo CUFE, el que se corrige en su fila; lo irreconocible vuelve como inválido. */
export function leerCufe(texto: string): CufeLeido {
  const leidos = leerCufes(texto);
  return leidos.length === 1
    ? leidos[0]
    : { cufe: texto.replace(/\s+/g, '').toLowerCase(), valido: false };
}
