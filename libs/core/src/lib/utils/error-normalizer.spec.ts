import { HttpErrorResponse } from '@angular/common/http';
import { FormArray, FormControl, FormGroup } from '@angular/forms';
import { describeRowFieldError, normalizeHttpError } from './error-normalizer';
import { applyServerErrors } from './form-errors';

const MAX = 'Asegúrese de que este campo no tenga más de 150 caracteres.';

/** Cuerpo real del backend: DRF por fila + el `detail` que arma su manejador. */
const errorDeLinea = (): HttpErrorResponse =>
  new HttpErrorResponse({
    status: 400,
    error: {
      detail: `detalles.detalle: ${MAX}`,
      detalles: [{}, {}, { detalle: [MAX] }],
    },
  });

describe('normalizeHttpError con errores de líneas', () => {
  it('guarda el error de la fila con su índice en la clave', () => {
    const normalized = normalizeHttpError(errorDeLinea());
    expect(normalized.fieldErrors).toEqual({ 'detalles.2.detalle': [MAX] });
  });

  it('cambia el detail sin posición por uno que dice la línea', () => {
    expect(normalizeHttpError(errorDeLinea()).message).toBe(`Línea 3 · detalle: ${MAX}`);
  });

  it('respeta un detail escrito a mano por la vista', () => {
    const err = new HttpErrorResponse({
      status: 400,
      error: { detail: 'El documento ya está aprobado.', detalles: [{ detalle: [MAX] }] },
    });
    expect(normalizeHttpError(err).message).toBe('El documento ya está aprobado.');
  });
});

describe('describeRowFieldError', () => {
  it('sin índice no aplica', () => {
    expect(describeRowFieldError('contacto', 'Requerido')).toBeNull();
  });

  it('numera desde 1 también los índices anidados', () => {
    expect(describeRowFieldError('detalles.0.lotes.1.cantidad', 'Inválida')).toBe(
      'Línea 1 · lotes · 2 · cantidad: Inválida',
    );
  });
});

describe('applyServerErrors con errores de líneas', () => {
  const form = (): FormGroup =>
    new FormGroup({
      detalles: new FormArray(
        [0, 1, 2].map(() => new FormGroup({ detalle: new FormControl<string | null>(null) })),
      ),
    });

  it('marca el control de la fila y avisa la línea', () => {
    const f = form();
    const result = applyServerErrors(f, normalizeHttpError(errorDeLinea()));
    expect(f.get('detalles.2.detalle')?.errors).toEqual({ serverError: MAX });
    expect(result.appliedToForm).toBe(true);
    expect(result.unmatched).toEqual([]);
    expect(result.rowMessages).toEqual([`Línea 3 · detalle: ${MAX}`]);
  });

  it('si la fila no existe en el form, el aviso igual lleva la línea', () => {
    const result = applyServerErrors(new FormGroup({}), normalizeHttpError(errorDeLinea()));
    expect(result.unmatched).toEqual([`Línea 3 · detalle: ${MAX}`]);
  });
});
