import { HttpErrorResponse } from '@angular/common/http';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { I18nService } from '@reddoc/core';
import { of, throwError } from 'rxjs';
import { es } from '@erp/i18n/app.es';
import { DocumentoRecibidoService } from '../../documento-recibido.service';
import { CargarCufeDialogComponent } from './cargar-cufe-dialog.component';

const CUFE = 'a1'.repeat(48);

describe('CargarCufeDialogComponent', () => {
  const cargarPorCufe = jest.fn();
  let fixture: ComponentFixture<CargarCufeDialogComponent>;

  const documento = {
    id: 'uuid-1',
    numero: 'FE1',
    proveedor_razon_social: 'Acme',
    fecha_emision: '2026-12-01',
    verificacion_estado: 'pendiente',
  };
  const texto = (): string => document.body.textContent ?? '';
  const escribir = (valor: string): void => {
    const campo = document.querySelector<HTMLTextAreaElement>('#cc-cufe');
    if (!campo) throw new TypeError('No está el campo');
    campo.value = valor;
    campo.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  };
  const pulsar = (label: string): void => {
    const boton = [...document.querySelectorAll('button')].find(
      (b) => b.textContent?.trim() === label,
    );
    if (!boton) throw new TypeError(`No está el botón ${label}`);
    boton.click();
    fixture.detectChanges();
  };

  beforeEach(() => {
    cargarPorCufe.mockReset();
    TestBed.configureTestingModule({
      imports: [CargarCufeDialogComponent, NoopAnimationsModule],
      providers: [
        { provide: DocumentoRecibidoService, useValue: { cargarPorCufe } },
        { provide: I18nService, useValue: { t: () => es } },
      ],
    });
    fixture = TestBed.createComponent(CargarCufeDialogComponent);
    fixture.componentRef.setInput('visible', true);
    fixture.detectChanges();
  });

  afterEach(() => fixture.destroy());

  it('carga el CUFE, también desde el enlace del QR, y abre el documento', () => {
    const abierto = jest.fn();
    fixture.componentInstance.verDocumento.subscribe(abierto);
    cargarPorCufe.mockReturnValue(of({ creado: true, documento }));
    escribir(`https://catalogo-vpfe.dian.gov.co/document/searchqr?documentkey=${CUFE}`);
    pulsar('Cargar');
    expect(cargarPorCufe).toHaveBeenCalledWith(CUFE);
    expect(texto()).toContain('Documento cargado');
    expect(texto()).toContain('FE1 · Acme · 01/12/2026');
    pulsar('Ver documento');
    expect(abierto).toHaveBeenCalledWith('uuid-1');
  });

  it('distingue el que ya estaba', () => {
    cargarPorCufe.mockReturnValue(of({ creado: false, documento }));
    escribir(CUFE);
    pulsar('Cargar');
    expect(texto()).toContain('ya estaba cargado');
  });

  it.each([
    ['', 'Escribe o pega el CUFE'],
    [CUFE.slice(1), 'Tiene 95 caracteres'],
    [`z${CUFE.slice(1)}`, 'de la A a la F'],
    [`${CUFE}\n${'b2'.repeat(48)}`, 'más de un CUFE'],
  ])('no envía un formato malo (%#)', (valor, motivo) => {
    escribir(valor);
    pulsar('Cargar');
    expect(cargarPorCufe).not.toHaveBeenCalled();
    expect(texto()).toContain(motivo);
  });

  it('muestra el mensaje del back tal cual y deja corregir', () => {
    const detail = `La DIAN no entregó el XML: 404 Xml con CUFE: '${CUFE}' no encontrado.`;
    const error = { detail, errores: [{ codigo: 'solicitud_invalida', mensaje: detail }] };
    cargarPorCufe.mockReturnValue(throwError(() => new HttpErrorResponse({ status: 400, error })));
    escribir(CUFE);
    pulsar('Cargar');
    expect(document.querySelector('[role="alert"]')?.textContent).toContain(detail);
    escribir('b2'.repeat(48));
    expect(document.querySelector('[role="alert"]')).toBeNull();
  });

  it('con un 429 pide esperar', () => {
    cargarPorCufe.mockReturnValue(throwError(() => new HttpErrorResponse({ status: 429 })));
    escribir(CUFE);
    pulsar('Cargar');
    expect(texto()).toContain('Espera un minuto');
  });
});
