/**
 * Equivalencia de ítem (`/general/item-equivalencia/`).
 *
 * El ítem propio que corresponde al código con que un **proveedor** factura un
 * producto. La compra desde el XML recibido busca por `(contacto, codigo)` para
 * resolver cada línea, y aprende equivalencias nuevas al registrarla. El par
 * `(contacto, codigo)` es único: el mismo código de dos proveedores son
 * productos distintos.
 *
 * Las FK se leen y escriben sin `_id`; sus etiquetas llegan resueltas en los
 * companions `contacto_*` e `item_*`.
 */
export interface ItemEquivalencia {
  readonly id: number;
  readonly codigo: string;
  /** La última descripción con que llegó en una factura; opcional. */
  readonly descripcion: string | null;
  readonly contacto: number;
  readonly contacto_numero_identificacion: string | null;
  readonly contacto_nombre_corto: string | null;
  readonly item: number;
  readonly item_nombre: string | null;
  readonly item_codigo: string | null;
}

/**
 * Write-model para crear/editar. FK como id pelado; `null` solo si el form se
 * saltó la validación, y entonces el backend responde el 400 del campo.
 */
export interface ItemEquivalenciaPayload {
  readonly codigo: string;
  readonly descripcion: string | null;
  readonly contacto: number | null;
  readonly item: number | null;
}
