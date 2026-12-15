import { NO_ERRORS_SCHEMA, signal } from '@angular/core';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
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
import { DataTableComponent, DataToolbarComponent } from '@reddoc/feature-base';
import { ImportDialogComponent } from '@erp/core/components/import-dialog/import-dialog.component';
import { dictionaries } from '@erp/i18n';
import { CAPACIDADES_VACIAS } from '../../programacion.estado';
import { ProgramacionAdicionalesTabComponent } from './programacion-adicionales-tab.component';

const LISTA = '/api/humano/adicional/lista/';

describe('ProgramacionAdicionalesTabComponent · sin permiso de Adicional', () => {
  let fixture: ComponentFixture<ProgramacionAdicionalesTabComponent>;
  let http: HttpTestingController;

  const toast = { success: jest.fn(), error: jest.fn(), info: jest.fn(), warn: jest.fn() };
  const elemento = (): HTMLElement => fixture.nativeElement as HTMLElement;
  const responder = (status: number, body: object) => {
    http.expectOne((r) => r.url === LISTA).flush(body, { status, statusText: 'x' });
    fixture.detectChanges();
  };

  beforeEach(() => {
    jest.clearAllMocks();
    TestBed.configureTestingModule({
      imports: [ProgramacionAdicionalesTabComponent],
      providers: [
        // El interceptor real: lo que se prueba es que su 403 no tape la pantalla.
        provideHttpClient(withInterceptors([errorInterceptor])),
        provideHttpClientTesting(),
        provideRouter([]),
        { provide: ENVIRONMENT, useValue: { apiUrl: '/api', turnstileSiteKey: '' } },
        { provide: AUTH_SERVICE, useValue: {} },
        { provide: AUTH_SKIP_URLS, useValue: [] },
        { provide: ROUTE_PATHS_TOKEN, useValue: {} },
        { provide: I18nService, useValue: { t: signal(dictionaries.es), lang: signal('es') } },
        { provide: ToastService, useValue: toast },
      ],
    });
    TestBed.overrideComponent(ProgramacionAdicionalesTabComponent, {
      remove: { imports: [DataTableComponent, DataToolbarComponent, ImportDialogComponent] },
      add: { schemas: [NO_ERRORS_SCHEMA] },
    });
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(ProgramacionAdicionalesTabComponent);
    fixture.componentRef.setInput('programacionId', 1);
    fixture.componentRef.setInput('capacidades', CAPACIDADES_VACIAS);
    fixture.detectChanges();
  });

  afterEach(() => http.verify());

  it('un 403 se avisa dentro de la pestaña, sin bloquear la pantalla ni lanzar toast', () => {
    responder(403, { detail: 'No tienes permiso.' });

    expect(elemento().querySelector('lib-access-denied')).not.toBeNull();
    expect(elemento().querySelector('lib-data-table')).toBeNull();
    expect(TestBed.inject(ForbiddenPageStore).message()).toBeNull();
    expect(toast.error).not.toHaveBeenCalled();
  });

  it.each([400, 500])('un %i avisa una sola vez y deja la tabla', (status) => {
    responder(status, { detail: 'Falló.' });

    expect(toast.error).toHaveBeenCalledTimes(1);
    expect(elemento().querySelector('lib-access-denied')).toBeNull();
    expect(elemento().querySelector('lib-data-table')).not.toBeNull();
  });

  it('al recargar con el permiso ya dado, vuelve la tabla', () => {
    responder(403, { detail: 'No tienes permiso.' });
    fixture.componentRef.setInput('reloadToken', 1);
    fixture.detectChanges();
    responder(200, { count: 0, next: null, previous: null, results: [] });

    expect(elemento().querySelector('lib-access-denied')).toBeNull();
    expect(elemento().querySelector('lib-data-table')).not.toBeNull();
  });
});
