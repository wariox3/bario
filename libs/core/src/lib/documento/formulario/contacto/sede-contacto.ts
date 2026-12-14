import type { DestroyRef } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import type { FormControl } from '@angular/forms';
import type { ErpSelectOption } from '../../../data/erp-select-data.service';

/** Controles que participan del autocompletado de la sede. */
export interface SedeDesdeContactoConfig {
  readonly contacto: FormControl<ErpSelectOption | null>;
  readonly sede: FormControl<ErpSelectOption | null>;
  /**
   * Sede a la que se vuelve cuando el cliente no trae una y no hay otra a la que
   * volver: la por defecto del usuario en alta, `null` en edición.
   */
  readonly respaldo: () => ErpSelectOption | null;
  readonly destroyRef: DestroyRef;
}

/**
 * Sugiere la sede del documento con la que el cliente tiene asignada, cada vez
 * que se elige un cliente (`sede_id` / `sede_nombre` de
 * `general/contacto/seleccionar/`).
 *
 * Prioridad: **la del cliente**; si no tiene, **la del usuario** (Configuración →
 * Usuario), que el formulario ya puso al abrir el alta con `suggestedMatch`.
 *
 * - **Cliente con sede:** la pone, aunque hubiera otra.
 * - **Cliente sin sede:** si la sede actual la había puesto el cliente anterior,
 *   vuelve a la que había antes de él (la del usuario en alta, la guardada en
 *   edición) o, si no había ninguna, a `respaldo`. Una sede que la persona eligió
 *   a mano se respeta.
 *
 * El valor lleva la etiqueta en `nombre`, así que no hace falta ninguna petición.
 *
 * Solo reacciona a cambios **emitidos**: la carga en edición aplica la cabecera
 * con `emitEvent: false`, así que la sede guardada en el documento se respeta.
 *
 * Debe llamarse desde el constructor del componente.
 */
export function setupSedeDesdeContacto(cfg: SedeDesdeContactoConfig): void {
  /** Id de la sede que puso el último cliente; `null` si la actual no vino de ahí. */
  let aplicada: number | null = null;
  /** Sede que había antes de que un cliente pusiera la suya. */
  let previa: ErpSelectOption | null = null;

  cfg.contacto.valueChanges.pipe(takeUntilDestroyed(cfg.destroyRef)).subscribe((contacto) => {
    const sede = leerSede(contacto);
    const actual = cfg.sede.value;
    const puestaPorCliente = aplicada !== null && aplicada === (actual?.id ?? null);

    if (sede) {
      if (!puestaPorCliente) previa = actual;
      aplicada = sede.id;
      if (sede.id !== actual?.id) cfg.sede.setValue(sede);
      return;
    }

    if (puestaPorCliente) {
      const vuelta = previa ?? cfg.respaldo();
      if (vuelta) cfg.sede.setValue(vuelta);
    }
    aplicada = null;
    previa = null;
  });
}

/**
 * Lee la sede del contacto seleccionado. `lib-contacto-select` vuelca la fila
 * cruda en la opción bajo un índice `unknown`, así que se estrecha antes de usarlo.
 */
function leerSede(contacto: ErpSelectOption | null): ErpSelectOption | null {
  const id = contacto?.['sede_id'];
  if (typeof id !== 'number') return null;
  const nombre = contacto?.['sede_nombre'];
  return { id, nombre: typeof nombre === 'string' ? nombre : '' };
}
