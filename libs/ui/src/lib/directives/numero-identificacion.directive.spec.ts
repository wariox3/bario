import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { NumeroIdentificacionDirective } from './numero-identificacion.directive';

@Component({
  standalone: true,
  imports: [ReactiveFormsModule, NumeroIdentificacionDirective],
  template: `<input
    libNumeroIdentificacion
    [soloDigitos]="soloDigitos()"
    [formControl]="control"
  />`,
})
class HostComponent {
  readonly soloDigitos = signal(true);
  readonly control = new FormControl('', { nonNullable: true });
}

describe('NumeroIdentificacionDirective', () => {
  function escribir(valor: string, soloDigitos: boolean) {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.componentInstance.soloDigitos.set(soloDigitos);
    fixture.detectChanges();
    const input: HTMLInputElement = fixture.nativeElement.querySelector('input');
    input.value = valor;
    input.dispatchEvent(new Event('input'));
    return { input, control: fixture.componentInstance.control };
  }

  it('con soloDigitos, deja solo los dígitos en la vista y en el control', () => {
    const { input, control } = escribir('1.020.345-678', true);
    expect(input.value).toBe('1020345678');
    expect(control.value).toBe('1020345678');
  });

  it('sin soloDigitos, conserva las letras y quita espacios y símbolos', () => {
    const { input, control } = escribir('J1118-260.344   /', false);
    expect(input.value).toBe('J1118260344');
    expect(control.value).toBe('J1118260344');
  });

  it('deja el cursor donde se estaba escribiendo', () => {
    const { input } = escribir('AB12', false);
    input.value = 'AB 12';
    input.setSelectionRange(3, 3);
    input.dispatchEvent(new Event('input'));
    expect(input.selectionStart).toBe(2);
  });
});
