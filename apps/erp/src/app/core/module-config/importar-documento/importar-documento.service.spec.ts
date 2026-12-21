import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ENVIRONMENT, type ListQuery } from '@reddoc/core';
import { ImportarDocumentoService, type PendientesPage } from './importar-documento.service';

const QUERY: ListQuery = { filters: [], sort: [], page: 0 };

describe('ImportarDocumentoService', () => {
  let service: ImportarDocumentoService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: ENVIRONMENT, useValue: { apiUrl: '/api', turnstileSiteKey: '' } },
      ],
    });
    service = TestBed.inject(ImportarDocumentoService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('pendiente-facturar consulta el informe y adapta los nombres de campo', () => {
    let pagina: PendientesPage | undefined;
    service.listarPendientes('pendiente-facturar', QUERY).subscribe((res) => (pagina = res));

    http
      .expectOne((req) => req.url === '/api/venta/informe/pendiente-facturar/')
      .flush({
        count: 1,
        results: [
          {
            id: 462,
            documento_id: 200,
            documento_tipo_nombre: 'PEDIDO CLIENTE',
            cantidad_pendiente: '4.000000',
          },
        ],
      });

    expect(pagina).toEqual({
      totalCount: 1,
      results: [
        {
          id: 462,
          documento: 200,
          documento_documento_tipo_nombre: 'PEDIDO CLIENTE',
          cantidad_pendiente: '4.000000',
        },
      ],
    });
  });

  it('pendiente sigue consultando las líneas de documento', () => {
    service.listarPendientes('pendiente', QUERY).subscribe();
    http
      .expectOne((req) => req.url === '/api/general/documento-detalle/pendiente/')
      .flush({ count: 0, results: [] });
  });
});
