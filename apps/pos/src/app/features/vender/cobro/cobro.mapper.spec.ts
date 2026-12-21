import { DOCUMENT_TYPE_ID, type PagoRead } from '@reddoc/core';
import type { Carrito, LineaCarrito } from '../carrito/carrito.model';
import { ajustarPagos, pagosFaltantes, pagosToPayload, solicitudToPayload } from './cobro.mapper';
import type { SolicitudCobro } from './cobro.model';
import type { PagoCobro } from './pago-cobro.model';

const linea: LineaCarrito = {
  id: null,
  item: { id: 7, nombre: 'A-01 - Café', precio: 1000 },
  cantidad: 2,
  precio: 1000,
  descuento: 0,
  impuestos_ids: [10],
  impuestos_totales: [{ id: 10, nombre: 'IVA 19%', total: 380 }],
  impuestos_disponibles: [],
  detalle: null,
  almacen: { id: 1, nombre: 'Viejo' },
  centro_costo: null,
  documento_detalle_afectado: null,
  codigo: 'A-01',
  imagenUrl: null,
  disponible: 5,
  precioBase: 1000,
  precioEditado: false,
  lotes: [],
};

const venta: Carrito = {
  uuid: 'u1',
  nombre: 'Venta 1',
  contacto: { id: 3, nombre: '222 - Consumidor final' },
  lineas: [linea],
};

const solicitud: SolicitudCobro = {
  venta,
  turno: 12,
  documentoTipoId: DOCUMENT_TYPE_ID.FACTURA_POS,
  pagos: [{ medio: 'efectivo', cuentaBanco: { id: 9, nombre: 'Caja general' }, monto: 2380 }],
  almacen: { id: 2, nombre: 'Principal' },
  sede: null,
  asesor: { id: 4, nombre: 'Ana' },
  soporte: null,
  comentario: null,
};

describe('solicitudToPayload', () => {
  const payload = solicitudToPayload(
    solicitud,
    { id: 1, nombre: 'Contado' },
    new Date(2026, 9, 14),
  );

  it('factura y vence hoy, a contado, con el método fijo y el tipo de la caja', () => {
    expect(payload).toMatchObject({
      documento_tipo: DOCUMENT_TYPE_ID.FACTURA_POS,
      contacto: 3,
      fecha: '2026-10-14',
      fecha_vence: '2026-10-14',
      plazo_pago: 1,
      metodo_pago: 1,
      almacen: 2,
      asesor: 4,
      sede: null,
    });
  });

  it('la venta queda en el turno de quien cobra', () => {
    expect(payload.turno).toBe(12);
  });

  it('las líneas salen del almacén de la caja al cobrar, con sus impuestos', () => {
    expect(payload.detalles).toEqual([
      expect.objectContaining({
        item: 7,
        cantidad: 2,
        precio: '1000.00',
        almacen: 2,
        impuestos_ids: [10],
      }),
    ]);
  });

  it('el comentario de la solicitud llega al documento', () => {
    const conReferencia = solicitudToPayload(
      { ...solicitud, comentario: 'Transferencia, ref. M123' },
      { id: 1, nombre: 'Contado' },
      new Date(2026, 9, 14),
    );
    expect(conReferencia.comentario).toBe('Transferencia, ref. M123');
  });

  it('el soporte de la solicitud llega al documento', () => {
    const conSoporte = solicitudToPayload(
      { ...solicitud, soporte: 'OC-881' },
      { id: 1, nombre: 'Contado' },
      new Date(2026, 9, 14),
    );
    expect(conSoporte.soporte).toBe('OC-881');
  });
});

describe('pagosToPayload', () => {
  it('registra cada pago contra el documento con dos decimales', () => {
    expect(pagosToPayload(55, solicitud.pagos)).toEqual([
      { documento: 55, cuenta_banco: 9, pago: '2380.00' },
    ]);
  });
});

describe('ajustarPagos', () => {
  const caja = { id: 9, nombre: 'Caja' };
  const banco = { id: 4, nombre: 'Banco' };

  it('deja los pagos como están si suman el total', () => {
    const pagos: PagoCobro[] = [{ medio: 'efectivo', cuentaBanco: caja, monto: 8000 }];
    expect(ajustarPagos(pagos, 8000)).toBe(pagos);
  });

  it('lleva la diferencia al último pago, hacia abajo o hacia arriba', () => {
    expect(ajustarPagos([{ medio: 'efectivo', cuentaBanco: caja, monto: 8000 }], 7999.99)).toEqual([
      { medio: 'efectivo', cuentaBanco: caja, monto: 7999.99 },
    ]);
    expect(
      ajustarPagos(
        [
          { medio: 'efectivo', cuentaBanco: caja, monto: 5000 },
          { medio: 'transferencia', cuentaBanco: banco, monto: 3000 },
        ],
        8000.01,
      ),
    ).toEqual([
      { medio: 'efectivo', cuentaBanco: caja, monto: 5000 },
      { medio: 'transferencia', cuentaBanco: banco, monto: 3000.01 },
    ]);
  });

  it('un último pago que quedaría en cero no se registra', () => {
    expect(
      ajustarPagos(
        [
          { medio: 'transferencia', cuentaBanco: banco, monto: 7999.99 },
          { medio: 'efectivo', cuentaBanco: caja, monto: 0.01 },
        ],
        7999.99,
      ),
    ).toEqual([{ medio: 'transferencia', cuentaBanco: banco, monto: 7999.99 }]);
  });
});

describe('pagosFaltantes', () => {
  const pago = (id: number, monto: number): PagoCobro => ({
    medio: 'transferencia',
    cuentaBanco: { id, nombre: 'Cuenta' },
    monto,
  });
  const registrado = (cuenta_banco: number, valor: string, estado_anulado = false): PagoRead => ({
    id: 1,
    documento: 55,
    cuenta_banco,
    cuenta_banco_nombre: 'Cuenta',
    pago: valor,
    estado_anulado,
  });

  it('deja solo los que no están en el documento', () => {
    expect(pagosFaltantes([pago(4, 600), pago(9, 400)], [registrado(4, '600.000000')])).toEqual([
      pago(9, 400),
    ]);
  });

  it('dos pagos iguales son dos: con uno registrado falta el otro', () => {
    expect(pagosFaltantes([pago(4, 500), pago(4, 500)], [registrado(4, '500.000000')])).toEqual([
      pago(4, 500),
    ]);
  });

  it('un pago anulado no cuenta', () => {
    expect(pagosFaltantes([pago(4, 600)], [registrado(4, '600.000000', true)])).toHaveLength(1);
  });

  it('con un pago ajeno al cobro no dice qué falta', () => {
    expect(pagosFaltantes([pago(4, 600)], [registrado(4, '100.000000')])).toBeNull();
  });
});
