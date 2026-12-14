import type { ComercialDetalleRead } from '@reddoc/core';
import { DEVOLUCION_POS, NOTA_AJUSTE_POS } from '../../documentos.config';
import type { DocumentoPosRead } from '../documento-ficha/documento-ficha.model';
import {
  acotarCantidad,
  cambiosLineas,
  devolucionCabeceraToPayload,
  devolucionToPayload,
  mismoReintegro,
  notaSobreFactura,
  lineaDevuelta,
  lineasDesdeFactura,
  recortarLotes,
  reintegroToPayload,
} from './devolucion';

const LINEA: ComercialDetalleRead = {
  id: 501,
  item: 8,
  item_nombre: 'Café',
  cantidad: '4',
  precio: '1000',
  porcentaje_descuento: '0',
  impuestos: [{ impuesto: 1, impuesto_nombre: 'IVA 19%', total: '760', impuesto_operacion: 1 }],
  lotes: [
    { lote: 'A', cantidad: '3', fecha_vence: null, fecha_fabricacion: null },
    { lote: 'B', cantidad: '1', fecha_vence: null, fecha_fabricacion: null },
  ],
} as ComercialDetalleRead;

const FACTURA = {
  id: 77,
  contacto: 3,
  sede: 1,
  almacen: 2,
  metodo_pago: 4,
} as DocumentoPosRead;

describe('devolución de una factura POS', () => {
  it('copia las líneas con ítem como nuevas, con lo facturado como tope', () => {
    const vacia = { ...LINEA, id: 502, item: null } as ComercialDetalleRead;
    const [linea, ...resto] = lineasDesdeFactura([LINEA, vacia]);
    expect(resto).toEqual([]);
    expect(linea.facturado).toBe(4);
    expect(linea.origen.id).toBeNull();
  });

  it('acota la cantidad entre cero y lo facturado', () => {
    expect(acotarCantidad(9, 4)).toBe(4);
    expect(acotarCantidad(-1, 4)).toBe(0);
    expect(acotarCantidad(null, 4)).toBe(0);
    expect(acotarCantidad(2.5, 4)).toBe(2.5);
  });

  it('escala los impuestos y recorta los lotes a lo devuelto', () => {
    const [linea] = lineasDesdeFactura([LINEA]);
    const devuelta = lineaDevuelta(linea, 2);
    expect(devuelta.cantidad).toBe(2);
    expect(devuelta.impuestos_totales).toEqual([{ id: 1, nombre: 'IVA 19%', total: 380 }]);
    expect(devuelta.lotes.map((l) => [l.lote, l.cantidad])).toEqual([['A', 2]]);
  });

  it('los lotes se toman en orden hasta cubrir la cantidad', () => {
    const lotes = [
      { lote: 'A', cantidad: 3, fecha_vence: null, fecha_fabricacion: null },
      { lote: 'B', cantidad: 1, fecha_vence: null, fecha_fabricacion: null },
    ];
    expect(recortarLotes(lotes, 4).map((l) => l.cantidad)).toEqual([3, 1]);
    expect(recortarLotes(lotes, 3.5).map((l) => [l.lote, l.cantidad])).toEqual([
      ['A', 3],
      ['B', 0.5],
    ]);
    expect(recortarLotes(lotes, 0)).toEqual([]);
  });

  it('la nota de ajuste lleva la cabecera de la factura, el concepto y solo lo devuelto', () => {
    const [linea] = lineasDesdeFactura([LINEA]);
    const payload = devolucionToPayload(
      FACTURA,
      NOTA_AJUSTE_POS.config,
      { fecha: new Date(2026, 7, 5), concepto: { id: 9, nombre: 'Devolución' }, comentario: '  ' },
      [lineaDevuelta(linea, 1), lineaDevuelta(linea, 0)],
    );
    expect(payload).toMatchObject({
      documento_tipo: NOTA_AJUSTE_POS.config.documentTypeId,
      contacto: 3,
      fecha: '2026-08-05',
      documento_referencia: 77,
      sede: 1,
      almacen: 2,
      metodo_pago: 4,
      documento_concepto_correccion: 9,
      comentario: null,
    });
    expect(payload.detalles).toHaveLength(1);
    expect(payload.detalles[0]).toMatchObject({ item: 8, cantidad: 1 });
  });

  it('la devolución POS no lleva concepto aunque llegue uno', () => {
    const payload = devolucionToPayload(
      FACTURA,
      DEVOLUCION_POS.config,
      { fecha: new Date(2026, 7, 5), concepto: { id: 9, nombre: 'x' }, comentario: null },
      [],
    );
    expect(payload.documento_concepto_correccion).toBeNull();
  });

  it('el reintegro va contra la nota y descarta pagos sin cuenta o en cero', () => {
    expect(
      reintegroToPayload(90, [
        { id: null, cuenta_banco: { id: 5, nombre: 'Caja' }, pago: 1500, estado_anulado: false },
        { id: null, cuenta_banco: null, pago: 100, estado_anulado: false },
        { id: null, cuenta_banco: { id: 6, nombre: 'Banco' }, pago: 0, estado_anulado: false },
      ]),
    ).toEqual([{ documento: 90, cuenta_banco: 5, pago: '1500.00' }]);
  });

  describe('edición de una nota', () => {
    const PAN = {
      ...LINEA,
      id: 503,
      item: 9,
      item_nombre: 'Pan',
      cantidad: '2',
    } as ComercialDetalleRead;
    const lineas = lineasDesdeFactura([LINEA, PAN]);

    it('empareja las líneas de la nota con las de la factura por ítem', () => {
      const nota = [
        { ...PAN, id: 901, cantidad: '1' },
        { ...LINEA, id: 902, item: 7, cantidad: '1' },
      ] as ComercialDetalleRead[];
      expect(notaSobreFactura(lineas, nota)).toEqual({
        cantidades: [0, 1],
        lineasNota: [null, 901],
        sinPareja: 1,
      });
    });

    it('crea, actualiza y elimina solo lo que cambió', () => {
      const guardada = { cantidades: [0, 1], lineasNota: [null, 901], sinPareja: 0 };
      const sinCambios = cambiosLineas(lineas, [0, 1], guardada, true);
      expect(sinCambios).toEqual({ crear: [], actualizar: [], eliminar: [] });

      const cambios = cambiosLineas(lineas, [3, 2], guardada, true);
      expect(cambios.crear).toHaveLength(1);
      expect(cambios.crear[0]).toMatchObject({ item: 8, cantidad: 3 });
      expect(cambios.actualizar).toEqual([
        { id: 901, payload: expect.objectContaining({ item: 9, cantidad: 2 }) },
      ]);
      expect(cambiosLineas(lineas, [0, 0], guardada, true).eliminar).toEqual([901]);
    });

    it('la cabecera de la edición no lleva líneas', () => {
      const cabecera = devolucionCabeceraToPayload(FACTURA, DEVOLUCION_POS.config, {
        fecha: new Date(2026, 7, 5),
        concepto: null,
        comentario: 'Cliente cambió de idea',
      });
      expect(cabecera).not.toHaveProperty('detalles');
      expect(cabecera.comentario).toBe('Cliente cambió de idea');
    });

    it('el reintegro se reemplaza solo si cambió, sin contar los anulados', () => {
      const guardados = [
        {
          id: 1,
          documento: 90,
          cuenta_banco: 5,
          cuenta_banco_nombre: 'Caja',
          pago: '1500.000000',
          estado_anulado: false,
        },
        {
          id: 2,
          documento: 90,
          cuenta_banco: 6,
          cuenta_banco_nombre: 'Banco',
          pago: '10',
          estado_anulado: true,
        },
      ];
      const caja = {
        id: null,
        cuenta_banco: { id: 5, nombre: 'Caja' },
        pago: 1500,
        estado_anulado: false,
      };
      expect(mismoReintegro(guardados, [caja])).toBe(true);
      expect(mismoReintegro(guardados, [{ ...caja, pago: 1000 }])).toBe(false);
      expect(mismoReintegro(guardados, [])).toBe(false);
    });
  });
});
