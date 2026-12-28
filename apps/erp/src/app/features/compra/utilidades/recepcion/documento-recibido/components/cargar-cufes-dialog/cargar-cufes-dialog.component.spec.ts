import { HttpErrorResponse } from '@angular/common/http';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { I18nService } from '@reddoc/core';
import { of, throwError } from 'rxjs';
import { es } from '@erp/i18n/app.es';
import { DocumentoRecibidoService } from '../../documento-recibido.service';
import { CargarCufesDialogComponent } from './cargar-cufes-dialog.component';

const cufe = (n: number): string => n.toString(16).padStart(96, '0');
const cufes = (n: number): string[] => Array.from({ length: n }, (_, i) => cufe(i + 1));

describe('CargarCufesDialogComponent', () => {
  const cargarPorCufes = jest.fn();
  let fixture: ComponentFixture<CargarCufesDialogComponent>;

  const texto = (): string => document.body.textContent ?? '';
  const pegar = (valor: string): void => {
    const event = new Event('paste', { cancelable: true });
    Object.assign(event, { clipboardData: { getData: () => valor } });
    document.querySelector('#cc-cufes')?.dispatchEvent(event);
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
    cargarPorCufes.mockReset();
    TestBed.configureTestingModule({
      imports: [CargarCufesDialogComponent, NoopAnimationsModule],
      providers: [
        { provide: DocumentoRecibidoService, useValue: { cargarPorCufes } },
        { provide: I18nService, useValue: { t: () => es } },
      ],
    });
    fixture = TestBed.createComponent(CargarCufesDialogComponent);
    fixture.componentRef.setInput('visible', true);
    fixture.detectChanges();
  });

  afterEach(() => fixture.destroy());

  const editar = (fila: number, valor: string): void => {
    document.querySelectorAll<HTMLButtonElement>('[aria-label="Editar CUFE"]')[fila].click();
    fixture.detectChanges();
    const editor = document.querySelector<HTMLTextAreaElement>('ol textarea');
    if (!editor) throw new TypeError('No se abrió el editor');
    editor.value = valor;
    editor.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  };
  const guardar = (): void => {
    document.querySelector<HTMLButtonElement>('[aria-label="Guardar cambio"]')?.click();
    fixture.detectChanges();
  };

  it('con varios los encola y muestra las cantidades', () => {
    cargarPorCufes.mockReturnValue(of({ encolados: 2, repetidos: 1 }));
    pegar(cufes(3).join('\n'));
    pulsar('Cargar');
    expect(cargarPorCufes).toHaveBeenCalledWith(cufes(3));
    expect(texto()).toContain('En proceso: 2');
    expect(texto()).toContain('Ya estaban cargados: 1');
  });

  it('de 202 pegados envía los 200 primeros y avisa de los otros', () => {
    cargarPorCufes.mockReturnValue(of({ encolados: 200, repetidos: 0 }));
    pegar(cufes(202).join('\n'));
    expect(texto()).toContain('Quedaron 2 por fuera');
    pulsar('Cargar');
    expect(cargarPorCufes).toHaveBeenCalledWith(cufes(200));
  });

  it('no envía los mal copiados y los deja para corregir', () => {
    cargarPorCufes.mockReturnValue(of({ encolados: 1, repetidos: 0 }));
    pegar(`${cufe(1)}\n${cufe(2).slice(1)}`);
    expect(texto()).toContain('Tiene 95 caracteres');
    pulsar('Cargar');
    expect(cargarPorCufes).toHaveBeenCalledWith([cufe(1)]);
    expect(texto()).toContain('Sin enviar por error en el CUFE: 1');
    pulsar('Corregir');
    expect(document.querySelectorAll('ol li')).toHaveLength(1);
  });

  it('corrige uno mal copiado y lo envía en su lugar', () => {
    cargarPorCufes.mockReturnValue(of({ encolados: 2, repetidos: 0 }));
    pegar(`${cufe(1).slice(1)}\n${cufe(2)}`);
    editar(0, cufe(1));
    guardar();
    pulsar('Cargar');
    expect(cargarPorCufes).toHaveBeenCalledWith(cufes(2));
  });

  it('no guarda ni envía una corrección con formato malo o repetida', () => {
    pegar(cufes(2).join('\n'));
    editar(0, 'hola');
    expect(texto()).toContain('Tiene 4 caracteres');
    guardar();
    pulsar('Cargar');
    expect(cargarPorCufes).not.toHaveBeenCalled();
    document.querySelector<HTMLButtonElement>('[aria-label="Descartar cambio"]')?.click();
    fixture.detectChanges();
    editar(0, cufe(2));
    expect(texto()).toContain('ya está en la lista');
  });

  it('no deja pasar de 200 al corregir', () => {
    pegar([...cufes(200), cufe(201).slice(1)].join('\n'));
    editar(200, cufe(201));
    expect(texto()).toContain('Ya hay 200 por cargar');
  });

  it('el 429 de la cola no dice que espere un minuto', () => {
    cargarPorCufes.mockReturnValue(throwError(() => new HttpErrorResponse({ status: 429 })));
    pegar(cufes(2).join('\n'));
    pulsar('Cargar');
    expect(texto()).toContain('límite de cargas de varios CUFE');
    expect(document.querySelectorAll('ol li')).toHaveLength(2);
  });
});
