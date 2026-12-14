import { urlEnPos } from './documentos-en-pos';

const POS = 'https://pos.reddoc.co';

describe('urlEnPos', () => {
  it('lleva la ficha al mismo documento del POS', () => {
    expect(urlEnPos(POS, '/t/acme/venta/factura-pos/detalle/5')).toBe(
      `${POS}/t/acme/documentos/factura-pos/detalle/5`,
    );
  });

  it('el listado del ERP (`list` o nada) es el listado del POS', () => {
    const listado = `${POS}/t/acme/documentos/nota-ajuste-pos`;
    expect(urlEnPos(POS, '/t/acme/venta/nota-ajuste-pos/list')).toBe(listado);
    expect(urlEnPos(POS, '/t/acme/venta/nota-ajuste-pos')).toBe(listado);
    expect(urlEnPos(POS, '/t/acme/venta/nota-ajuste-pos/')).toBe(listado);
  });

  it('conserva nuevo, editar y la query', () => {
    expect(urlEnPos(POS, '/t/acme/venta/devolucion-pos/editar/9')).toBe(
      `${POS}/t/acme/documentos/devolucion-pos/editar/9`,
    );
    expect(urlEnPos(`${POS}/`, '/t/acme/venta/factura-pos-electronica/nuevo?x=1')).toBe(
      `${POS}/t/acme/documentos/factura-pos-electronica/nuevo?x=1`,
    );
  });

  it('no toca lo que no es uno de los documentos del POS', () => {
    expect(urlEnPos(POS, '/t/acme/venta/factura-venta/detalle/5')).toBeNull();
    expect(urlEnPos(POS, '/t/acme/compra/factura-pos/detalle/5')).toBeNull();
    expect(urlEnPos(POS, '/otra/cosa')).toBeNull();
  });
});
