import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { ConfirmationService } from 'primeng/api';
import { of } from 'rxjs';
import { ENVIRONMENT, I18nService, ToastService } from '@reddoc/core';
import { es } from '../../../../../i18n/app.es';
import { VentaPosService } from '../../../../../core/documento/venta-pos.service';
import { ConfiguracionCajaStore } from '../../../../configuracion/configuracion-caja.store';
import { TurnoActualStore } from '../../../../turno/turno-actual.store';
import { CarritosStore } from '../../../carrito/carritos.store';
import type { CobroPendiente } from '../../../carrito/carrito.model';
import { CobroService } from '../../cobro.service';
import { CuentasCobroService } from '../../cuentas-cobro';
import { CobroDialogComponent } from './cobro-dialog.component';

/**
 * El diálogo con su plantilla de verdad: que cada fila quede enlazada a su grupo
 * y que combinar y separar pagos pinte lo que toca.
 */
async function abrir(pendiente: CobroPendiente | null = null) {
  const caja = { id: 9, nombre: 'Caja general', tipo: 3 };
  const banco = { id: 11, nombre: 'Bancolombia', tipo: 1 };
  const cobrar = jest.fn(() => of({ tipo: 'listo', documentoId: 55, total: null }));
  TestBed.configureTestingModule({
    providers: [
      provideHttpClient(),
      provideHttpClientTesting(),
      provideNoopAnimations(),
      { provide: ENVIRONMENT, useValue: { apiUrl: '/api' } },
      { provide: I18nService, useValue: { t: signal(es) } },
      { provide: ToastService, useValue: {} },
      { provide: ConfirmationService, useValue: {} },
      {
        provide: CarritosStore,
        useValue: {
          activo: signal({ uuid: 'u1', nombre: 'Venta 2', contacto: null, lineas: [] }),
          tipoDocumento: signal(27),
          resumen: signal({ total: 47_600 }),
          cobroPendiente: signal(pendiente),
          cerrarCobrada: jest.fn(),
        },
      },
      {
        provide: ConfiguracionCajaStore,
        useValue: {
          configuracion: signal({ almacen: { id: 2, nombre: 'A' }, sede: null, asesor: null }),
        },
      },
      { provide: TurnoActualStore, useValue: { turno: signal({ id: 12 }) } },
      { provide: CobroService, useValue: { cobrar } },
      { provide: VentaPosService, useValue: {} },
      {
        provide: CuentasCobroService,
        useValue: { cuentas: () => of([caja, banco]), recordada: () => null, recordar: jest.fn() },
      },
    ],
  });
  const fixture = TestBed.createComponent(CobroDialogComponent);
  fixture.componentRef.setInput('visible', true);
  const pintar = async () => {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  };
  await pintar();
  const pulsar = async (key: string) => {
    document.dispatchEvent(new KeyboardEvent('keydown', { key }));
    await pintar();
  };
  const interno = fixture.componentInstance as unknown as { usarMonto(m: number): void };
  return { fixture, pintar, pulsar, interno, cobrar };
}

const q = <T extends HTMLElement>(selector: string) => document.querySelector<T>(selector);
const texto = () => document.body.textContent ?? '';

describe('CobroDialogComponent (plantilla)', () => {
  it('con un medio: las tarjetas, un monto y su cuenta', async () => {
    await abrir();
    expect(q('[role=radiogroup]')).not.toBeNull();
    expect(document.querySelectorAll('[id^=cobro-monto-]')).toHaveLength(1);
    expect(texto()).toContain('Caja general');
  });

  it('si falta, ofrece completar; combinar pinta una fila por pago y quitar vuelve', async () => {
    const { interno, pintar, pulsar } = await abrir();
    expect(texto()).not.toContain('Completar con');
    interno.usarMonto(30_000);
    await pintar();
    expect(texto()).toContain('Completar con transferencia');

    await pulsar('F6');
    expect(q('[role=radiogroup]')).toBeNull();
    expect(q<HTMLInputElement>('#cobro-monto-0')?.value).toBe('30.000');
    expect(q<HTMLInputElement>('#cobro-monto-1')?.value).toBe('17.600');
    expect(q('#cobro-referencia-0')).toBeNull();
    expect(q('#cobro-referencia-1')).not.toBeNull();
    expect(texto()).toContain('Bancolombia');

    q('[aria-label="Quitar efectivo"]')?.click();
    await pintar();
    expect(q('[role=radiogroup]')).not.toBeNull();
    expect(q<HTMLInputElement>('#cobro-monto-0')?.value).toBe('17.600');
    expect(texto()).toContain('Completar con efectivo');
  });

  it('lo escrito en la referencia de cada fila llega al cobro, y el éxito lista los pagos', async () => {
    const { interno, pintar, pulsar, cobrar } = await abrir();
    interno.usarMonto(30_000);
    await pulsar('F6');
    const referencia = q<HTMLInputElement>('#cobro-referencia-1');
    if (!referencia) throw new TypeError('sin campo de referencia');
    referencia.value = 'M1';
    referencia.dispatchEvent(new Event('input'));
    q('form')?.dispatchEvent(new Event('submit'));
    await pintar();
    expect(cobrar).toHaveBeenCalledWith(
      expect.objectContaining({ comentario: 'Transferencia, ref. M1' }),
    );
    expect(texto()).toContain('Transferencia · Bancolombia');
    expect(texto()).toContain('Efectivo · Caja general');
  });

  it('el cobro pendiente muestra con qué pagos se retoma', async () => {
    await abrir({
      documentoId: 55,
      pagado: false,
      pagos: [{ medio: 'transferencia', cuentaBanco: { id: 11, nombre: 'Nequi' }, monto: 100 }],
    });
    expect(texto()).toContain('Transferencia · Nequi');
  });
});
