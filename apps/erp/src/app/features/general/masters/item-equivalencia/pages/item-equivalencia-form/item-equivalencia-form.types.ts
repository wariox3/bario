import type { ErpSelectOption, ItemOption } from '@reddoc/core';

/** Forma cruda del FormGroup (lo que devuelve `form.getRawValue()`). */
export interface ItemEquivalenciaFormRawValue {
  readonly contacto: ErpSelectOption | null;
  readonly codigo: string | null;
  readonly descripcion: string | null;
  readonly item: ItemOption | null;
}
