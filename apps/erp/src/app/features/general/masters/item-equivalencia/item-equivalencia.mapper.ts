import { buildContactoLabel, toItemOption } from '@reddoc/core';
import type { ItemEquivalencia, ItemEquivalenciaPayload } from './item-equivalencia.model';
import type { ItemEquivalenciaFormRawValue } from './pages/item-equivalencia-form/item-equivalencia-form.types';

/**
 * Read-model → form-model. Las FK se rehidratan como opciones con la misma
 * etiqueta que pintan sus selectores (`NIT - nombre` y `código - nombre`).
 */
export function itemEquivalenciaToFormValue(
  e: ItemEquivalencia,
): Partial<ItemEquivalenciaFormRawValue> {
  return {
    contacto: {
      id: e.contacto,
      nombre: buildContactoLabel(e.contacto_numero_identificacion, e.contacto_nombre_corto),
    },
    codigo: e.codigo,
    descripcion: e.descripcion ?? '',
    item: toItemOption({
      id: e.item,
      codigo: e.item_codigo ?? undefined,
      nombre: e.item_nombre ?? '',
    }),
  };
}

/** Texto opcional: el backend no acepta vacío, así que viaja como `null`. */
function textoOpcional(valor: string | null): string | null {
  const texto = valor?.trim() ?? '';
  return texto || null;
}

/** Form-model → write-model. Las FK se envían como id pelado. */
export function formValueToPayload(v: ItemEquivalenciaFormRawValue): ItemEquivalenciaPayload {
  return {
    contacto: v.contacto?.id ?? null,
    codigo: v.codigo?.trim() ?? '',
    descripcion: textoOpcional(v.descripcion),
    item: v.item?.id ?? null,
  };
}
