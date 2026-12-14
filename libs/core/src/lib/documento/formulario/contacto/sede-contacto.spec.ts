import { DestroyRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl } from '@angular/forms';
import type { ErpSelectOption } from '../../../data/erp-select-data.service';
import { setupSedeDesdeContacto } from './sede-contacto';

const conSede = (id: number, sedeId: number, nombre: string): ErpSelectOption => ({
  id,
  nombre: `Cliente ${id}`,
  sede_id: sedeId,
  sede_nombre: nombre,
});
const sinSede = (id: number): ErpSelectOption => ({
  id,
  nombre: `Cliente ${id}`,
  sede_id: null,
  sede_nombre: null,
});

const SEDE_USUARIO: ErpSelectOption = { id: 1, nombre: 'Principal' };

describe('setupSedeDesdeContacto', () => {
  let contacto: FormControl<ErpSelectOption | null>;
  let sede: FormControl<ErpSelectOption | null>;
  let respaldo: ErpSelectOption | null;

  beforeEach(() => {
    respaldo = SEDE_USUARIO;
    contacto = new FormControl<ErpSelectOption | null>(null);
    sede = new FormControl<ErpSelectOption | null>(null);
    setupSedeDesdeContacto({
      contacto,
      sede,
      respaldo: () => respaldo,
      destroyRef: TestBed.inject(DestroyRef),
    });
  });

  it('la sede del cliente gana sobre la del usuario', () => {
    sede.setValue(SEDE_USUARIO);
    contacto.setValue(conSede(10, 5, 'Norte'));

    expect(sede.value).toEqual({ id: 5, nombre: 'Norte' });
  });

  it('un cliente sin sede deja la del usuario', () => {
    sede.setValue(SEDE_USUARIO);
    contacto.setValue(sinSede(10));

    expect(sede.value).toEqual(SEDE_USUARIO);
  });

  it('al cambiar a un cliente sin sede vuelve a la que había antes', () => {
    sede.setValue({ id: 2, nombre: 'Sur' });
    contacto.setValue(conSede(10, 5, 'Norte'));
    contacto.setValue(sinSede(11));

    expect(sede.value?.id).toBe(2);
  });

  it('sin sede previa vuelve a la del usuario', () => {
    contacto.setValue(conSede(10, 5, 'Norte'));
    contacto.setValue(sinSede(11));

    expect(sede.value).toEqual(SEDE_USUARIO);
  });

  it('entre clientes con sede recuerda la de antes del primero', () => {
    sede.setValue(SEDE_USUARIO);
    contacto.setValue(conSede(10, 5, 'Norte'));
    contacto.setValue(conSede(11, 6, 'Centro'));
    contacto.setValue(sinSede(12));

    expect(sede.value).toEqual(SEDE_USUARIO);
  });

  it('un cliente sin sede respeta la elegida a mano', () => {
    contacto.setValue(conSede(10, 5, 'Norte'));
    sede.setValue({ id: 3, nombre: 'Elegida' });
    contacto.setValue(sinSede(11));

    expect(sede.value?.id).toBe(3);
  });

  it('sin respaldo ni previa conserva la del cliente anterior', () => {
    respaldo = null;
    contacto.setValue(conSede(10, 5, 'Norte'));
    contacto.setValue(sinSede(11));

    expect(sede.value?.id).toBe(5);
  });
});
