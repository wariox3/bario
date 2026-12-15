import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ENVIRONMENT, MODELO, TenantService } from '@reddoc/core';
import {
  INFORME,
  PermisosUsuarioService,
  PROCESO,
  TARJETA,
  type PermisosUsuario,
} from './permisos-usuario.service';

const URL = '/api/general/seguridad-permiso/usuario/';

function permisos(todo: boolean, ...codigos: readonly [string, string][]): PermisosUsuario {
  return {
    todo,
    modelos: [],
    permisos: codigos.map(([app, codigo], i) => ({ permiso_id: i + 1, app, tipo: 'T', codigo })),
  };
}

describe('PermisosUsuarioService', () => {
  let http: HttpTestingController;
  let tenant: TenantService;
  let service: PermisosUsuarioService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: ENVIRONMENT, useValue: { apiUrl: '/api', turnstileSiteKey: '' } },
      ],
    });
    http = TestBed.inject(HttpTestingController);
    tenant = TestBed.inject(TenantService);
    service = TestBed.inject(PermisosUsuarioService);
  });

  afterEach(() => http.verify());

  /** Fija el tenant y deja correr el efecto que dispara la petición. */
  function entrar(slug: string): void {
    tenant.setSlug(slug);
    TestBed.tick();
  }

  it('no sabe nada sin tenant ni mientras la petición está en vuelo', () => {
    const cartera = service.puedeVerTarjeta(TARJETA.cartera);
    expect(cartera()).toBeNull();

    entrar('acme');
    expect(cartera()).toBeNull();
    http.expectOne(URL).flush(permisos(false));
  });

  it('solo deja ver las tarjetas permitidas', () => {
    const cartera = service.puedeVerTarjeta(TARJETA.cartera);
    const tesoreria = service.puedeVerTarjeta(TARJETA.tesoreria);
    entrar('acme');
    http.expectOne(URL).flush(permisos(false, ['cartera', 'resumen']));

    expect(cartera()).toBe(true);
    expect(tesoreria()).toBe(false);
  });

  it('no confunde el mismo código en dos apps', () => {
    const venta = service.puedeVerTarjeta(TARJETA.venta);
    const compra = service.puedeVerTarjeta(TARJETA.compra);
    entrar('acme');
    http.expectOne(URL).flush(permisos(false, ['venta', 'resumen']));

    expect(venta()).toBe(true);
    expect(compra()).toBe(false);
  });

  it('con `todo` deja ver todas', () => {
    const contrato = service.puedeVerTarjeta(TARJETA.contrato);
    entrar('acme');
    http.expectOne(URL).flush(permisos(true));

    expect(contrato()).toBe(true);
  });

  it('si la consulta falla, deja ver todas: decide el backend', () => {
    const cartera = service.puedeVerTarjeta(TARJETA.cartera);
    entrar('acme');
    http.expectOne(URL).flush({ detail: 'x' }, { status: 500, statusText: 'Error' });

    expect(cartera()).toBe(true);
  });

  it('al cambiar de tenant olvida lo del anterior y vuelve a pedir', () => {
    const cartera = service.puedeVerTarjeta(TARJETA.cartera);
    entrar('acme');
    http.expectOne(URL).flush(permisos(false, ['cartera', 'resumen']));
    expect(cartera()).toBe(true);

    entrar('otra');
    expect(cartera()).toBeNull();
    http.expectOne(URL).flush(permisos(false));
    expect(cartera()).toBe(false);
  });

  it('para un proceso espera la respuesta y mira su tipo y su app', () => {
    const respuestas: boolean[] = [];
    entrar('acme');
    service.puedeAbrir(PROCESO.regenerarAfectadoVenta).subscribe((r) => respuestas.push(r));
    service.puedeAbrir(PROCESO.regenerarAfectadoCompra).subscribe((r) => respuestas.push(r));
    TestBed.tick();
    expect(respuestas).toEqual([]);

    http.expectOne(URL).flush({
      todo: false,
      modelos: [],
      permisos: [{ permiso_id: 1, app: 'venta', tipo: 'P', codigo: 'regenerar_afectado' }],
    });
    TestBed.tick();

    expect(respuestas).toEqual([true, false]);
  });

  it('no deja abrir un informe con el permiso de la tarjeta del mismo código', () => {
    const respuestas: boolean[] = [];
    entrar('acme');
    service.puedeAbrir(INFORME.estadoResultados).subscribe((r) => respuestas.push(r));
    service.puedeAbrir(INFORME.balancePrueba).subscribe((r) => respuestas.push(r));
    TestBed.tick();

    http.expectOne(URL).flush({
      todo: false,
      modelos: [],
      permisos: [
        { permiso_id: 1, app: 'contabilidad', tipo: 'T', codigo: 'estado_resultados' },
        { permiso_id: 2, app: 'contabilidad', tipo: 'I', codigo: 'balance_prueba' },
      ],
    });
    TestBed.tick();

    expect(respuestas).toEqual([false, true]);
  });

  describe('por modelo', () => {
    const { periodo, cuenta } = MODELO.contabilidad;

    function consultar(respuesta: PermisosUsuario): boolean[] {
      const respuestas: boolean[] = [];
      entrar('acme');
      service.puedeAbrir({ modelo: periodo, accion: 'ver' }).subscribe((r) => respuestas.push(r));
      service.puedeAbrir({ modelo: periodo, accion: 'crear' }).subscribe((r) => respuestas.push(r));
      service.puedeAbrir({ modelo: cuenta, accion: 'ver' }).subscribe((r) => respuestas.push(r));
      http.expectOne(URL).flush(respuesta);
      TestBed.tick();
      return respuestas;
    }

    it('mira la acción pedida, y niega el modelo que no viene', () => {
      const soloLeer = {
        modelo_id: periodo,
        leer: true,
        crear: false,
        editar: false,
        eliminar: false,
      };
      expect(consultar({ ...permisos(false), modelos: [soloLeer] })).toEqual([true, false, false]);
    });

    it('con `todo` los permite aunque no vengan', () => {
      expect(consultar(permisos(true))).toEqual([true, true, true]);
    });
  });
});
