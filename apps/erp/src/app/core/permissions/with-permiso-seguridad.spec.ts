import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { Router, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { of } from 'rxjs';
import { MODELO, provideI18n } from '@reddoc/core';
import { dictionaries } from '@erp/i18n';
import { AccessDeniedPageComponent } from '../components/access-denied/access-denied.page';
import { ProtectedRouteError } from './access-denied-route';
import { INFORME, PermisosUsuarioService, type PermisoRuta } from './permisos-usuario.service';
import { withPermisoSeguridad } from './with-permiso-seguridad';

@Component({ standalone: true, template: 'balance de prueba' })
class BalanceStubComponent {}

function setup(puede: boolean) {
  const puedeAbrir = jest.fn((permiso: PermisoRuta) => {
    void permiso;
    return of(puede);
  });
  TestBed.configureTestingModule({
    providers: [
      provideHttpClient(),
      provideRouter([
        ...withPermisoSeguridad(INFORME.balancePrueba, {
          path: 'informes/balance-prueba',
          children: [{ path: '', component: BalanceStubComponent }],
        }),
      ]),
      provideI18n(dictionaries),
      { provide: PermisosUsuarioService, useValue: { puedeAbrir } },
    ],
  });
  return { puedeAbrir };
}

describe('withPermisoSeguridad', () => {
  it('exige un path para poder construir la gemela', () => {
    expect(() => withPermisoSeguridad(INFORME.bases, { redirectTo: 'x' })).toThrow(
      ProtectedRouteError,
    );
    expect(() => withPermisoSeguridad(INFORME.bases, { path: '**' })).toThrow(ProtectedRouteError);
  });

  it('conserva el `data` original de la ruta junto al permiso', () => {
    const [real] = withPermisoSeguridad(INFORME.bases, { path: 'base', data: { tipo: 'x' } });
    expect(real.data).toEqual({ tipo: 'x', permisoSeguridad: INFORME.bases });
  });

  it('acepta una acción sobre un modelo', () => {
    const permiso = { modelo: MODELO.contabilidad.periodo, accion: 'crear' } as const;
    const [real, gemela] = withPermisoSeguridad(permiso, { path: 'inconsistencias' });
    expect(real.data).toEqual({ permisoSeguridad: permiso });
    expect(gemela.path).toBe('inconsistencias');
  });

  it('con el permiso, abre la pantalla y pregunta por el suyo', async () => {
    const { puedeAbrir } = setup(true);
    const harness = await RouterTestingHarness.create();
    const component = await harness.navigateByUrl('/informes/balance-prueba');

    expect(component).toBeInstanceOf(BalanceStubComponent);
    expect(puedeAbrir).toHaveBeenCalledWith(INFORME.balancePrueba);
  });

  it('sin el permiso, muestra el acceso denegado sin perder la URL', async () => {
    setup(false);
    const harness = await RouterTestingHarness.create();
    const component = await harness.navigateByUrl('/informes/balance-prueba');

    expect(component).toBeInstanceOf(AccessDeniedPageComponent);
    expect(TestBed.inject(Router).url).toBe('/informes/balance-prueba');
  });
});
