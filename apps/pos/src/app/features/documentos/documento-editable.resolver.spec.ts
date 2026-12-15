import { TestBed } from '@angular/core/testing';
import {
  RedirectCommand,
  Router,
  convertToParamMap,
  type ActivatedRouteSnapshot,
  type RouterStateSnapshot,
} from '@angular/router';
import { firstValueFrom, isObservable, of, throwError, type Observable } from 'rxjs';
import { ENTITY_DATA_GATEWAY, I18nService, TenantService, ToastService } from '@reddoc/core';
import { FACTURA_POS } from './documentos.config';
import { documentoEditableResolver } from './documento-editable.resolver';

const AVISO = { title: 'No se puede editar', desc: 'Ya está aprobado.' };

function setup(getById: () => Observable<unknown>) {
  const toast = { warn: jest.fn(), error: jest.fn() };
  TestBed.configureTestingModule({
    providers: [
      { provide: ENTITY_DATA_GATEWAY, useValue: { getById: jest.fn(getById) } },
      { provide: TenantService, useValue: { currentSlug: () => 'acme' } },
      { provide: ToastService, useValue: toast },
      {
        provide: I18nService,
        useValue: { t: () => ({ documentos: { formulario: { editBloqueado: AVISO } } }) },
      },
    ],
  });
  return { toast };
}

function resolver(data: Record<string, unknown>, id: string | null = '7'): Promise<unknown> {
  const route = {
    data,
    paramMap: convertToParamMap(id ? { id } : {}),
  } as unknown as ActivatedRouteSnapshot;
  const result = TestBed.runInInjectionContext(() =>
    documentoEditableResolver(route, {} as RouterStateSnapshot),
  );
  return isObservable(result) ? firstValueFrom(result) : Promise.resolve(result);
}

describe('documentoEditableResolver', () => {
  it('entrega la cabecera leída si el documento no está aprobado', async () => {
    const read = { id: 7, estado_aprobado: false };
    const { toast } = setup(() => of(read));

    await expect(resolver({ documento: FACTURA_POS })).resolves.toBe(read);
    expect(toast.warn).not.toHaveBeenCalled();
  });

  it('avisa y redirige a la ficha si el documento ya está aprobado', async () => {
    const { toast } = setup(() => of({ id: 7, estado_aprobado: true }));

    const result = await resolver({ documento: FACTURA_POS });

    expect(result).toBeInstanceOf(RedirectCommand);
    const url = TestBed.inject(Router).serializeUrl((result as RedirectCommand).redirectTo);
    expect(url).toBe(`/t/acme/${FACTURA_POS.config.routes.detail}/7`);
    expect(toast.warn).toHaveBeenCalledWith(AVISO.title, AVISO.desc);
  });

  it('si la lectura falla vuelve al listado sin avisar: el error ya lo avisó el interceptor', async () => {
    const { toast } = setup(() => throwError(() => new Error('404')));

    const result = await resolver({ documento: FACTURA_POS });

    expect(result).toBeInstanceOf(RedirectCommand);
    const url = TestBed.inject(Router).serializeUrl((result as RedirectCommand).redirectTo);
    expect(url).toBe(`/t/acme/${FACTURA_POS.config.routes.list}`);
    expect(toast.warn).not.toHaveBeenCalled();
    expect(toast.error).not.toHaveBeenCalled();
  });

  it('sin documento en la ruta o sin id no consulta nada', async () => {
    setup(() => of({}));
    const gateway = TestBed.inject(ENTITY_DATA_GATEWAY);

    await expect(resolver({})).resolves.toBeNull();
    await expect(resolver({ documento: FACTURA_POS }, null)).resolves.toBeNull();
    expect(gateway.getById).not.toHaveBeenCalled();
  });
});
