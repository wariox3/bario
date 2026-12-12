import type { ErpSelectOption } from '@reddoc/core';

/**
 * Forma cruda del FormGroup del contacto (lo que devuelve `form.getRawValue()`).
 * Los selects/autocompletes devuelven el `ErpSelectOption` seleccionado;
 * los campos de texto devuelven `string | null`.
 */
export interface ContactoFormRawValue {
  readonly tipo_persona: ErpSelectOption | null;
  readonly responsabilidad: ErpSelectOption | null;
  readonly identificacion: ErpSelectOption | null;
  readonly numero_identificacion: string | null;
  readonly digito_verificacion: string | null;
  readonly nombre_corto: string | null;
  readonly nombre1: string | null;
  readonly nombre2: string | null;
  readonly apellido1: string | null;
  readonly apellido2: string | null;
  readonly telefono: string | null;
  readonly celular: string | null;
  readonly ciudad: ErpSelectOption | null;
  readonly direccion: string | null;
  readonly barrio: string | null;
  readonly correo: string | null;
  readonly cliente: boolean | null;
  readonly proveedor: boolean | null;
  readonly empleado: boolean | null;
  readonly estado_inactivo: boolean | null;
  readonly plazo_pago: ErpSelectOption | null;
  readonly precio: ErpSelectOption | null;
  readonly asesor: ErpSelectOption | null;
  readonly sede: ErpSelectOption | null;
  readonly correo_facturacion_electronica: string | null;
  readonly banco: ErpSelectOption | null;
  readonly numero_cuenta: string | null;
  readonly cuenta_banco_clase: ErpSelectOption | null;
  readonly plazo_pago_proveedor: ErpSelectOption | null;
}

/** Rol con el que un documento abre el alta de un tercero. */
export type ContactoRolInicial = 'cliente' | 'proveedor' | 'empleado';

/**
 * `data` del `DynamicDialogConfig` cuando el form se abre como modal (alta de
 * tercero desde un documento). El rol llega **premarcado pero editable**: sin él,
 * el tercero creado no pasaría el filtro (`cliente`/`proveedor`) del selector
 * que lo pidió.
 */
export interface ContactoFormDialogData {
  readonly rol?: ContactoRolInicial;
  /** Datos que ya se conocen del tercero (p. ej. el XML de una factura recibida). */
  readonly prefill?: ContactoPrefill;
}

/**
 * Lo que un documento ya sabe del tercero a crear. Los selectores van por id
 * (el `lib-api-select` pinta la etiqueta de su catálogo). El nombre va a
 * `nombre_corto`, que es el de una persona jurídica: en una natural se deja a
 * la persona partirlo en nombres y apellidos.
 */
export interface ContactoPrefill {
  readonly tipo_persona?: number | null;
  readonly identificacion?: number | null;
  readonly numero_identificacion?: string | null;
  readonly nombre_corto?: string | null;
  readonly direccion?: string | null;
  readonly correo?: string | null;
  readonly telefono?: string | null;
}
