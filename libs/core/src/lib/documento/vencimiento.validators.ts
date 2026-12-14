import type { AbstractControl, FormControl, ValidationErrors } from '@angular/forms';
import { daysBetween } from '../utils/date.utils';

/**
 * Un vencimiento anterior a la fecha de emisión no es una excepción comercial:
 * es un dato imposible. Esta es la única regla **dura** del campo —el resto de
 * las diferencias con el plazo se avisan, no se bloquean—.
 */
export function vencimientoAnteriorAFecha(
  fecha: FormControl<Date | null>,
): (control: AbstractControl) => ValidationErrors | null {
  return (control) => {
    const emision = fecha.value;
    const vence = control.value;
    if (!(emision instanceof Date) || !(vence instanceof Date)) return null;
    return daysBetween(emision, vence) < 0 ? { vencimientoAnterior: true } : null;
  };
}
