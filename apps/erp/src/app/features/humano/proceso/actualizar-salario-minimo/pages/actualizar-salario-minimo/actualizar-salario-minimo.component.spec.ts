import { signal } from '@angular/core';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideRouter } from '@angular/router';
import {
  AUTH_SERVICE,
  AUTH_SKIP_URLS,
  ENVIRONMENT,
  ForbiddenPageStore,
  I18nService,
  ROUTE_PATHS_TOKEN,
  ToastService,
  errorInterceptor,
} from '@reddoc/core';
import { dictionaries } from '@erp/i18n';
import { ActualizarSalarioMinimoComponent } from './actualizar-salario-minimo.component';

const VISTA = '/api/humano/proceso/actualizar-salario-minimo/';
const APLICAR = `${VISTA}aplicar/`;
const PREVIA = {
  salario_minimo_actual: '1750905.000000',
  auxilio_transporte_actual: '249095.000000',
  contratos: 12,
};

describe('ActualizarSalarioMinimoComponent', () => {
  let fixture: ComponentFixture<ActualizarSalarioMinimoComponent>;
  let http: HttpTestingController;

  const toast = { success: jest.fn(), error: jest.fn(), info: jest.fn(), warn: jest.fn() };
  const elemento = (): HTMLElement => fixture.nativeElement as HTMLElement;

  const responder = (url: string, body: object, status = 200) => {
    http.expectOne(url).flush(body, { status, statusText: 'x' });
    fixture.detectChanges();
  };
  const modal = () => document.querySelector('app-actualizar-salario-minimo-modal');
  const boton = (texto: string, raiz: Element | null = modal()) =>
    Array.from(raiz?.querySelectorAll('button') ?? []).find((b) => b.textContent?.includes(texto));
  const escribir = (id: string, valor: string) => {
    const input = modal()?.querySelector<HTMLInputElement>(`#${id}`);
    if (!input) throw new CampoAusenteError(id);
    // El inputnumber solo toma lo escrito tecla a tecla o pegado.
    const pegar = new Event('paste', { cancelable: true });
    Object.defineProperty(pegar, 'clipboardData', { value: { getData: () => valor } });
    input.focus();
    input.dispatchEvent(pegar);
    input.blur();
  };
  const abrir = () => {
    responder(VISTA, PREVIA);
    boton('Actualizar', elemento())?.click();
    fixture.detectChanges();
  };
  const enviar = (salario: string | null, auxilio: string | null) => {
    if (salario) escribir('salario_minimo', salario);
    if (auxilio) escribir('auxilio_transporte', auxilio);
    modal()?.querySelector('form')?.dispatchEvent(new Event('submit'));
  };

  beforeEach(() => {
    jest.clearAllMocks();
    Element.prototype.scrollIntoView = jest.fn();
    TestBed.configureTestingModule({
      imports: [ActualizarSalarioMinimoComponent],
      providers: [
        provideHttpClient(withInterceptors([errorInterceptor])),
        provideHttpClientTesting(),
        provideNoopAnimations(),
        provideRouter([]),
        { provide: ENVIRONMENT, useValue: { apiUrl: '/api', turnstileSiteKey: '' } },
        { provide: AUTH_SERVICE, useValue: {} },
        { provide: AUTH_SKIP_URLS, useValue: [] },
        { provide: ROUTE_PATHS_TOKEN, useValue: {} },
        { provide: I18nService, useValue: { t: signal(dictionaries.es), lang: signal('es') } },
        { provide: ToastService, useValue: toast },
      ],
    });
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(ActualizarSalarioMinimoComponent);
    fixture.detectChanges();
  });

  afterEach(() => {
    fixture.destroy();
    document.body.innerHTML = '';
    http.verify();
  });

  it('muestra los valores configurados y el conteo', () => {
    responder(VISTA, PREVIA);

    expect(elemento().textContent).toContain('1.750.905');
    expect(elemento().textContent).toContain('249.095');
    expect(elemento().textContent).toContain('12 contratos');
  });

  it('un 403 al entrar bloquea la pantalla, sin toast', () => {
    responder(VISTA, { detail: 'No tienes permiso.' }, 403);

    expect(TestBed.inject(ForbiddenPageStore).message()).not.toBeNull();
    expect(toast.error).not.toHaveBeenCalled();
  });

  it.each([400, 500])('un %i al entrar deja reintentar', (status) => {
    responder(VISTA, { detail: 'Falló.' }, status);
    expect(boton('Actualizar', elemento())).toBeUndefined();

    boton('Reintentar', elemento())?.click();
    responder(VISTA, PREVIA);
    expect(boton('Actualizar', elemento())).toBeDefined();
  });

  it('los campos se piden en el modal, no en la página', () => {
    responder(VISTA, PREVIA);
    expect(elemento().querySelector('form')).toBeNull();
    expect(modal()).toBeNull();

    boton('Actualizar', elemento())?.click();
    fixture.detectChanges();
    expect(modal()?.querySelector('#salario_minimo')).not.toBeNull();
  });

  it.each([
    [null, null],
    ['1900000', null],
    ['1750904', '260000'],
  ])('no aplica con salario %p y auxilio %p', (salario, auxilio) => {
    abrir();
    enviar(salario, auxilio);

    http.expectNone(APLICAR);
    expect(modal()?.querySelector('lib-field-error span')).not.toBeNull();
  });

  it('acepta el mismo salario, por si solo cambia el auxilio', () => {
    abrir();
    enviar('1750905', '260000');
    http.expectOne(APLICAR);
  });

  it('muestra la variación, aplica, avisa y recarga', () => {
    abrir();
    enviar('1900000', '260000');
    expect(modal()?.textContent).toContain('+8,52 %');

    const req = http.expectOne(APLICAR);
    expect(req.request.body).toEqual({ salario_minimo: 1900000, auxilio_transporte: 260000 });
    req.flush({ ejecutado: true, actualizados: 14 });

    expect(toast.success).toHaveBeenCalledWith(
      expect.any(String),
      expect.stringContaining('14 contratos'),
    );
    responder(VISTA, { ...PREVIA, salario_minimo_actual: '1900000.000000' });
    expect(elemento().textContent).toContain('1.900.000');
  });

  it('cancelar no aplica ni recarga', () => {
    abrir();
    boton('Cancelar')?.click();

    expect(toast.success).not.toHaveBeenCalled();
    http.expectNone(VISTA);
  });

  it.each([400, 403, 500])('un %i al aplicar avisa una vez y deja el modal abierto', (status) => {
    abrir();
    enviar('1900000', '260000');
    responder(APLICAR, { detail: 'Falló.' }, status);

    expect(toast.error).toHaveBeenCalledTimes(1);
    expect(modal()?.querySelector<HTMLInputElement>('#salario_minimo')?.value).toContain(
      '1.900.000',
    );
  });

  it('un ejecutado: false es un fallo', () => {
    abrir();
    enviar('1900000', '260000');
    responder(APLICAR, { ejecutado: false });

    expect(toast.error).toHaveBeenCalledTimes(1);
    expect(toast.success).not.toHaveBeenCalled();
    expect(modal()).not.toBeNull();
  });
});

class CampoAusenteError extends Error {
  constructor(id: string) {
    super(`El modal no tiene el campo ${id}`);
    this.name = 'CampoAusenteError';
  }
}
