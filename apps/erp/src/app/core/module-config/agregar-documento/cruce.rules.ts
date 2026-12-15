import type { CarteraTipo, DocumentoPendienteApi } from './agregar-documento.types';

/**
 * Reglas del **cruce de cartera**: dado un documento pendiente elegido en el
 * modal de "agregar documento", con qué cuenta contable y con qué naturaleza
 * entra como línea del documento que lo cruza (pago o egreso).
 *
 * Viven acá —y no en el mapper de la línea contable— porque dependen del
 * contrato de `DocumentoPendienteApi`: si cambia lo que manda el backend, se
 * toca este archivo y nada más.
 */

/** Naturaleza contable de la línea que nace del cruce: **D**ébito o **C**rédito. */
export type NaturalezaCruce = 'D' | 'C';

/** Cuenta contable con la que entra la línea del cruce. */
export interface CuentaCruce {
  readonly id: number;
  readonly codigo: string;
  readonly nombre: string;
}

/** Cuenta y naturaleza resueltas para un documento cruzado. */
export interface CruceResuelto {
  /** `null` cuando ni el documento ni su tipo traen cuenta: la línea nace sin ella. */
  readonly cuenta: CuentaCruce | null;
  readonly naturaleza: NaturalezaCruce;
}

/**
 * En un **recaudo** (CxC) una factura (operación `1`) se abona con **crédito** y
 * una nota crédito (operación `-1`) descuenta con **débito**; en un pago a
 * proveedor (CxP) es el espejo.
 *
 * Un tipo sin operación declarada cae al caso normal (`1`), el de la factura.
 */
function naturalezaDeCruce(operacion: number | null, carteraTipo: CarteraTipo): NaturalezaCruce {
  if (carteraTipo === 'cobrar') return operacion === -1 ? 'D' : 'C';
  return operacion === -1 ? 'C' : 'D';
}

/**
 * Cuenta de cruce. En CxC la define el **tipo** de documento. En CxP manda la
 * `cuenta` del propio documento y la del tipo es el respaldo: al aprobar, el
 * backend deja ahí la cuenta contra la que se cruza el egreso, que no siempre es
 * la del tipo (en seguridad social depende de la clase del aporte y en una
 * compra, de la forma de pago). La nómina, por ejemplo, llega sin cuenta propia
 * y usa la del tipo.
 *
 * Si no hay ninguna, la línea nace sin cuenta y la elige el usuario.
 */
function cuentaDeCruce(doc: DocumentoPendienteApi, carteraTipo: CarteraTipo): CuentaCruce | null {
  const esCobrar = carteraTipo === 'cobrar';
  if (!esCobrar && doc.cuenta != null) {
    return { id: doc.cuenta, codigo: doc.cuenta_codigo ?? '', nombre: doc.cuenta_nombre ?? '' };
  }
  const id = esCobrar ? doc.documento_tipo_cuenta_cobrar_id : doc.documento_tipo_cuenta_pagar_id;
  if (id == null) return null;
  return {
    id,
    codigo:
      (esCobrar
        ? doc.documento_tipo_cuenta_cobrar_codigo
        : doc.documento_tipo_cuenta_pagar_codigo) ?? '',
    nombre:
      (esCobrar
        ? doc.documento_tipo_cuenta_cobrar_nombre
        : doc.documento_tipo_cuenta_pagar_nombre) ?? '',
  };
}

/**
 * Resuelve con qué cuenta y con qué naturaleza entra un documento pendiente como
 * línea del documento que lo cruza. Punto único de cambio si el backend mueve
 * esos campos (ver `agregar-documento.types.ts`).
 */
export function resolverCruce(doc: DocumentoPendienteApi, carteraTipo: CarteraTipo): CruceResuelto {
  return {
    cuenta: cuentaDeCruce(doc, carteraTipo),
    naturaleza: naturalezaDeCruce(doc.documento_tipo_operacion, carteraTipo),
  };
}
