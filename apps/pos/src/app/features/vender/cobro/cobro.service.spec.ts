import { TestBed } from '@angular/core/testing';
import * as Sentry from '@sentry/angular';
import { lastValueFrom, of, throwError, toArray } from 'rxjs';
import { DOCUMENT_TYPE_ID, DocumentoPagoService, LoteService, type PagoRead } from '@reddoc/core';
import type { LineaCarrito } from '../carrito/carrito.model';
import { LotesInsuficientesError } from './lotes-cobro';
import type { Carrito } from '../carrito/carrito.model';
import { CatalogosCobroService } from './catalogos-cobro.service';
import {
  CobroError,
  PagosDistintosError,
  TotalDescuadradoError,
  type EventoCobro,
  type SolicitudCobro,
} from './cobro.model';
import { CobroService } from './cobro.service';
import { VentaPosService } from '../../../core/documento/venta-pos.service';

jest.mock('@sentry/angular', () => ({ captureException: jest.fn() }));
const capturar = Sentry.captureException as jest.Mock;

const venta: Carrito = {
  uuid: 'u1',
  nombre: 'Venta 1',
  contacto: { id: 3, nombre: 'CF' },
  lineas: [],
};

const solicitud = (cambios: Partial<Carrito> = {}): SolicitudCobro => ({
  venta: { ...venta, ...cambios },
  turno: 12,
  documentoTipoId: DOCUMENT_TYPE_ID.FACTURA_POS,
  pagos: [{ medio: 'efectivo', cuentaBanco: { id: 9, nombre: 'Caja' }, monto: 1000 }],
  almacen: { id: 2, nombre: 'Principal' },
  sede: null,
  asesor: null,
  soporte: null,
  comentario: null,
});

function preparar() {
  const ventas = {
    crear: jest.fn().mockReturnValue(of(55)),
    aprobar: jest.fn().mockReturnValue(of(undefined)),
    estaAprobado: jest.fn().mockReturnValue(of(false)),
    leer: jest.fn().mockReturnValue(of({ total: 1000, aprobado: false })),
  };
  const pagos = {
    crear: jest.fn().mockReturnValue(of({})),
    listarPorDocumento: jest.fn().mockReturnValue(of<PagoRead[]>([])),
  };
  const catalogos = {
    plazoContado: jest.fn().mockReturnValue(of({ id: 1, nombre: 'Contado' })),
  };
  const lotes = {
    disponibles: jest
      .fn()
      .mockReturnValue(
        of([{ lote: 'L1', maximo: 5, fecha_vence: '2027-01-01', fecha_fabricacion: null }]),
      ),
  };
  TestBed.configureTestingModule({
    providers: [
      { provide: VentaPosService, useValue: ventas },
      { provide: DocumentoPagoService, useValue: pagos },
      { provide: CatalogosCobroService, useValue: catalogos },
      { provide: LoteService, useValue: lotes },
    ],
  });
  return { servicio: TestBed.inject(CobroService), ventas, pagos, catalogos, lotes };
}

const registrado = (cuenta_banco: number, pago: string): PagoRead => ({
  id: 1,
  documento: 77,
  cuenta_banco,
  cuenta_banco_nombre: 'Cuenta',
  pago,
  estado_anulado: false,
});

const eventos = (obs: ReturnType<CobroService['cobrar']>) => lastValueFrom(obs.pipe(toArray()));

describe('CobroService', () => {
  it('crea, paga y aprueba en orden, y termina con el documento', async () => {
    const { servicio, ventas, pagos } = preparar();
    const resultado = await eventos(servicio.cobrar(solicitud()));
    expect(resultado).toEqual<EventoCobro[]>([
      { tipo: 'fase', fase: 'guardando' },
      { tipo: 'fase', fase: 'pagando' },
      { tipo: 'fase', fase: 'aprobando' },
      { tipo: 'listo', documentoId: 55, total: 1000 },
    ]);
    expect(pagos.crear).toHaveBeenCalledWith({ documento: 55, cuenta_banco: 9, pago: '1000.00' });
    expect(ventas.aprobar).toHaveBeenCalledWith(55);
  });

  it('si falla al aprobar, el error lleva el documento y que ya está pagado', async () => {
    const { servicio, ventas } = preparar();
    ventas.aprobar.mockReturnValue(throwError(() => new Error('400')));
    await expect(eventos(servicio.cobrar(solicitud()))).rejects.toMatchObject({
      fase: 'aprobando',
      documentoId: 55,
      pagado: true,
    });
  });

  it('si falla al crear, no hay documento que retomar', async () => {
    const { servicio, ventas } = preparar();
    ventas.crear.mockReturnValue(throwError(() => new Error('500')));
    const error = await eventos(servicio.cobrar(solicitud())).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(CobroError);
    expect(error).toMatchObject({ fase: 'guardando', documentoId: null });
  });

  it('al retomar no crea otro documento ni repite un pago que ya quedó', async () => {
    const { servicio, ventas, pagos } = preparar();
    pagos.listarPorDocumento.mockReturnValue(of([registrado(9, '1000.000000')]));
    const resultado = await eventos(
      servicio.cobrar(solicitud({ cobro: { documentoId: 77, pagado: false } })),
    );
    expect(ventas.crear).not.toHaveBeenCalled();
    expect(pagos.crear).not.toHaveBeenCalled();
    expect(ventas.aprobar).toHaveBeenCalledWith(77);
    expect(resultado.at(-1)).toEqual({ tipo: 'listo', documentoId: 77, total: 1000 });
  });

  it('al retomar no aprueba un documento que ya quedó aprobado', async () => {
    const { servicio, ventas } = preparar();
    ventas.estaAprobado.mockReturnValue(of(true));
    await eventos(servicio.cobrar(solicitud({ cobro: { documentoId: 77, pagado: true } })));
    expect(ventas.aprobar).not.toHaveBeenCalled();
  });

  describe('varios pagos', () => {
    const pagosMixtos: SolicitudCobro['pagos'] = [
      { medio: 'transferencia', cuentaBanco: { id: 4, nombre: 'Banco' }, monto: 600 },
      { medio: 'efectivo', cuentaBanco: { id: 9, nombre: 'Caja' }, monto: 400 },
    ];
    const retomada = (): SolicitudCobro => ({
      ...solicitud({ cobro: { documentoId: 77, pagado: false } }),
      pagos: pagosMixtos,
    });

    it('registra uno tras otro: si el primero falla, el segundo no se intenta', async () => {
      const { servicio, ventas, pagos } = preparar();
      pagos.crear.mockReturnValue(throwError(() => new Error('500')));
      await expect(
        eventos(servicio.cobrar({ ...solicitud(), pagos: pagosMixtos })),
      ).rejects.toMatchObject({ fase: 'pagando', documentoId: 55, pagado: false });
      expect(pagos.crear).toHaveBeenCalledTimes(1);
      expect(ventas.aprobar).not.toHaveBeenCalled();
    });

    it('al retomar con un pago ya registrado, registra solo el que falta y aprueba', async () => {
      const { servicio, ventas, pagos } = preparar();
      pagos.listarPorDocumento.mockReturnValue(of([registrado(4, '600.000000')]));
      await eventos(servicio.cobrar(retomada()));
      expect(pagos.crear.mock.calls).toEqual([
        [{ documento: 77, cuenta_banco: 9, pago: '400.00' }],
      ]);
      expect(ventas.aprobar).toHaveBeenCalledWith(77);
    });

    it('al retomar con pagos ajenos que no cubren el total, se detiene sin aprobar', async () => {
      const { servicio, ventas, pagos } = preparar();
      pagos.listarPorDocumento.mockReturnValue(of([registrado(4, '100.000000')]));
      const error = await eventos(servicio.cobrar(retomada())).catch((e: unknown) => e);
      expect((error as CobroError).causa).toBeInstanceOf(PagosDistintosError);
      expect(pagos.crear).not.toHaveBeenCalled();
      expect(ventas.aprobar).not.toHaveBeenCalled();
    });

    it('si otros pagos ya cubren el total, no registra nada más', async () => {
      const { servicio, ventas, pagos } = preparar();
      pagos.listarPorDocumento.mockReturnValue(of([registrado(30, '1000.000000')]));
      await eventos(servicio.cobrar(retomada()));
      expect(pagos.crear).not.toHaveBeenCalled();
      expect(ventas.aprobar).toHaveBeenCalledWith(77);
    });
  });

  describe('total del documento guardado', () => {
    beforeEach(() => capturar.mockClear());

    it('si coincide con el carrito, paga lo mismo y no reporta nada', async () => {
      const { servicio, pagos } = preparar();
      await eventos(servicio.cobrar(solicitud()));
      expect(pagos.crear).toHaveBeenCalledWith({ documento: 55, cuenta_banco: 9, pago: '1000.00' });
      expect(capturar).not.toHaveBeenCalled();
    });

    // El caso del documento 98: el carrito cobraba 8.000,00 y el backend guardó
    // 7.999,99; pagar el del carrito dejaba la factura sin poder aprobarse.
    it('si el backend guardó otro, paga ese total y reporta el descuadre', async () => {
      const { servicio, ventas, pagos } = preparar();
      ventas.leer.mockReturnValue(of({ total: 999.99, aprobado: false }));
      const resultado = await eventos(servicio.cobrar(solicitud()));
      expect(pagos.crear).toHaveBeenCalledWith({ documento: 55, cuenta_banco: 9, pago: '999.99' });
      expect(capturar).toHaveBeenCalledWith(expect.any(TotalDescuadradoError));
      expect(resultado.at(-1)).toEqual({ tipo: 'listo', documentoId: 55, total: 999.99 });
    });

    it('al retomar con el pago ya registrado no lee el total ni paga otra vez', async () => {
      const { servicio, ventas, pagos } = preparar();
      await eventos(servicio.cobrar(solicitud({ cobro: { documentoId: 77, pagado: true } })));
      expect(ventas.leer).not.toHaveBeenCalled();
      expect(pagos.crear).not.toHaveBeenCalled();
    });
  });

  describe('lotes', () => {
    const conLote = (cantidad: number): LineaCarrito =>
      ({
        item: { id: 7, nombre: 'Jarabe', precio: 1000, maneja_lote: true },
        cantidad,
        precio: 1000,
        descuento: 0,
        impuestos_ids: [],
        impuestos_totales: [],
        impuestos_disponibles: [],
        detalle: null,
        almacen: null,
        centro_costo: null,
        documento_detalle_afectado: null,
        lotes: [],
      }) as unknown as LineaCarrito;

    it('asigna los lotes del almacén de la caja antes de crear la factura', async () => {
      const { servicio, ventas, lotes } = preparar();
      await eventos(servicio.cobrar(solicitud({ lineas: [conLote(2)] })));
      expect(lotes.disponibles).toHaveBeenCalledWith(7, 2);
      const payload = ventas.crear.mock.calls[0][0];
      expect(payload.detalles[0].lotes).toEqual([
        { lote: 'L1', cantidad: 2, fecha_vence: '2027-01-01', fecha_fabricacion: null },
      ]);
    });

    it('si no alcanzan, no crea la factura', async () => {
      const { servicio, ventas } = preparar();
      const error = await eventos(servicio.cobrar(solicitud({ lineas: [conLote(9)] }))).catch(
        (e: unknown) => e,
      );
      expect(error).toBeInstanceOf(CobroError);
      expect((error as CobroError).causa).toBeInstanceOf(LotesInsuficientesError);
      expect((error as CobroError).documentoId).toBeNull();
      expect(ventas.crear).not.toHaveBeenCalled();
    });
  });
});
