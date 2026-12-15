import type { DocumentoPendienteApi } from './agregar-documento.types';
import { resolverCruce } from './cruce.rules';

function documento(campos: Partial<DocumentoPendienteApi>): DocumentoPendienteApi {
  return {
    cuenta: null,
    cuenta_codigo: null,
    cuenta_nombre: null,
    documento_tipo_cuenta_cobrar_id: null,
    documento_tipo_cuenta_cobrar_codigo: null,
    documento_tipo_cuenta_cobrar_nombre: null,
    documento_tipo_cuenta_pagar_id: null,
    documento_tipo_cuenta_pagar_codigo: null,
    documento_tipo_cuenta_pagar_nombre: null,
    documento_tipo_operacion: 1,
    ...campos,
  } as DocumentoPendienteApi;
}

const PROPIA = { cuenta: 41, cuenta_codigo: '237045', cuenta_nombre: 'Fondos' };
const TIPO_PAGAR = {
  documento_tipo_cuenta_pagar_id: 139,
  documento_tipo_cuenta_pagar_codigo: '250505',
  documento_tipo_cuenta_pagar_nombre: 'Salarios por pagar',
};

describe('resolverCruce — cuenta', () => {
  it('por pagar usa la cuenta del documento cuando el tipo no tiene (seguridad social)', () => {
    expect(resolverCruce(documento(PROPIA), 'pagar').cuenta).toEqual({
      id: 41,
      codigo: '237045',
      nombre: 'Fondos',
    });
  });

  it('por pagar la cuenta del documento gana sobre la del tipo (compra)', () => {
    expect(resolverCruce(documento({ ...PROPIA, ...TIPO_PAGAR }), 'pagar').cuenta?.id).toBe(41);
  });

  it('por pagar cae a la del tipo si el documento no trae cuenta (nómina)', () => {
    expect(resolverCruce(documento(TIPO_PAGAR), 'pagar').cuenta).toEqual({
      id: 139,
      codigo: '250505',
      nombre: 'Salarios por pagar',
    });
  });

  it('por cobrar usa siempre la del tipo', () => {
    const doc = documento({
      ...PROPIA,
      documento_tipo_cuenta_cobrar_id: 5,
      documento_tipo_cuenta_cobrar_codigo: '130505',
      documento_tipo_cuenta_cobrar_nombre: 'Clientes',
    });
    expect(resolverCruce(doc, 'cobrar').cuenta?.id).toBe(5);
  });

  it('sin ninguna cuenta la línea nace vacía', () => {
    expect(resolverCruce(documento({}), 'pagar').cuenta).toBeNull();
  });
});
