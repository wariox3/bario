import {
  Directive,
  ElementRef,
  HostListener,
  booleanAttribute,
  inject,
  input,
} from '@angular/core';
import { NgControl } from '@angular/forms';

/**
 * Limpia un número de identificación mientras se escribe y al pegar: quita
 * espacios, puntos, guiones y demás símbolos, y deja solo letras y dígitos, o
 * solo dígitos con `[soloDigitos]="true"` (cédula, NIT; lo decide
 * `esIdentificacionNumerica`, de `@reddoc/core`).
 *
 * Actualiza el `FormControl` asociado para que el modelo quede limpio, no solo la
 * vista: el número se compara y se busca, y `AB 123` y `AB123` serían dos
 * contactos distintos para el backend.
 *
 * Solo actúa al escribir. Lo que ya venía en el campo (un contacto viejo, un
 * cambio de tipo) lo marca `formatoIdentificacionValidator`, de `@reddoc/core`.
 *
 * **Para un celular no**: esos van con `<lib-phone-input>`, que compone el E.164.
 */
@Directive({
  selector: 'input[libNumeroIdentificacion]',
  standalone: true,
})
export class NumeroIdentificacionDirective {
  private readonly host = inject<ElementRef<HTMLInputElement>>(ElementRef);
  private readonly ngControl = inject(NgControl, { optional: true });

  /** El tipo de identificación elegido no admite letras. */
  readonly soloDigitos = input(false, { transform: booleanAttribute });

  @HostListener('input')
  onInput(): void {
    const campo = this.host.nativeElement;
    const original = campo.value;
    const limpio = this.limpiar(original);
    if (original === limpio) return;

    // El cursor se reubica contando los caracteres que **quedan**: al limpiar el
    // texto se acorta, y conservar el índice crudo lo haría saltar hacia adelante.
    const cursor = campo.selectionStart ?? original.length;
    const posicion = this.limpiar(original.slice(0, cursor)).length;

    this.ngControl?.control?.setValue(limpio);
    campo.value = limpio;
    campo.setSelectionRange(posicion, posicion);
  }

  private limpiar(texto: string): string {
    return texto.replace(this.soloDigitos() ? /\D/g : /[^A-Za-z0-9]/g, '');
  }
}
