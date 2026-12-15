import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { ToastService } from '@reddoc/core';
import type { PermisosListaDict } from '@erp/i18n';
import type { PermisoCatalogo, PermisoFila } from '../../sections/grupos/grupo.model';
import { SeguridadGruposService } from '../../sections/grupos/grupos.service';
import type { PermisosFuente } from './permisos-fuente';
import { PermisosListaComponent } from './permisos-lista.component';

const CATALOGO = Array.from({ length: 40 }, (_, i) => ({
  id: i + 1,
  aplicacion: 1,
  nombre: `Permiso ${i + 1}`,
  tipo: 'I',
})) as unknown as PermisoCatalogo[];

/** La fila del permiso `n` tiene el id `n + 100`. */
const fila = (permiso: number, permitir = true) =>
  ({ id: permiso + 100, permiso, permitir, permiso_nombre: '' }) as unknown as PermisoFila;

const TEXTOS = {
  toasts: { agregado: { title: '', desc: '' }, quitado: { title: '', desc: '' } },
} as unknown as PermisosListaDict;

/** 30 permitidas y la del permiso 31 en `false`. */
function montar() {
  let filas = [...Array.from({ length: 30 }, (_, i) => fila(i + 1)), fila(31, false)];
  const todas = jest.fn(() => of(filas));
  const dar = jest.fn((permiso: number) => {
    filas = [...filas, fila(permiso)];
    return of(fila(permiso));
  });
  const actualizar = jest.fn((id: number) => {
    filas = filas.map((f) => (f.id === id ? { ...f, permitir: true } : f));
    return of(fila(id - 100));
  });
  const quitar = jest.fn((id: number) => {
    filas = filas.filter((f) => f.id !== id);
    return of(undefined);
  });
  const catalogoPermisos = jest.fn(() => of(CATALOGO));
  TestBed.configureTestingModule({
    providers: [
      { provide: SeguridadGruposService, useValue: { catalogoPermisos } },
      { provide: ToastService, useValue: { success: jest.fn(), error: jest.fn() } },
    ],
  }).overrideComponent(PermisosListaComponent, { set: { template: '', imports: [] } });
  const fixture = TestBed.createComponent(PermisosListaComponent);
  const fuente: PermisosFuente = { todas, dar, actualizar, quitar };
  fixture.componentRef.setInput('fuente', fuente);
  fixture.componentRef.setInput('textos', TEXTOS);
  fixture.detectChanges();
  // Los miembros protegidos, que son los que usa la plantilla.
  const c = fixture.componentInstance;
  return { c, todas, dar, actualizar, catalogoPermisos };
}

describe('PermisosListaComponent', () => {
  it('pagina solo los permitidos sin volver a pedir', () => {
    const { c, todas } = montar();
    expect(c['lista'].total()).toBe(30);
    expect(c['lista'].filas()).toHaveLength(25);
    c['lista'].onPageChange({ page: 1 });
    expect(c['lista'].filas()).toHaveLength(5);
    expect(todas).toHaveBeenCalledTimes(1);
  });

  it('el modal marca lo que tiene sin consultarlo', () => {
    const { c, todas, catalogoPermisos } = montar();
    c['abrirPicker']();
    c['catalogo'].onPageChange({ page: 1 });
    const marcados = CATALOGO.filter((p) => c['yaAgregado'](p)).map((p) => p.id);
    expect(marcados).toHaveLength(30);
    expect(marcados).not.toContain(31);
    expect(todas).toHaveBeenCalledTimes(1);
    expect(catalogoPermisos).toHaveBeenCalledTimes(1);
  });

  it('reactiva la fila que estaba en false y crea la que no existe', () => {
    const { c, dar, actualizar } = montar();
    c['abrirPicker']();
    c['agregar'](CATALOGO[30]);
    c['agregar'](CATALOGO[31]);
    expect(actualizar).toHaveBeenCalledWith(131, true);
    expect(dar.mock.calls).toEqual([[32]]);
    expect(c['lista'].total()).toBe(32);
  });

  it('lo quitado deja de salir en la lista y en el modal, sin recargar', () => {
    const { c, todas } = montar();
    c['quitar'](fila(1));
    expect(c['lista'].total()).toBe(29);
    expect(c['lista'].filas()).toHaveLength(25);
    c['abrirPicker']();
    expect(c['yaAgregado'](CATALOGO[0])).toBe(false);
    expect(todas).toHaveBeenCalledTimes(1);
  });
});
