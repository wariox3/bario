import { toFiniteNumber } from '../../utils/currency.utils';
import type {
  DetalleLotePayload,
  DetalleLoteRead,
  EstadoLotes,
  LoteLinea,
  LoteOpcion,
} from './lote.model';

/** Decimales con los que el backend compara la suma de lotes con la cantidad. */
const DECIMALES_CANTIDAD = 6;

/** Redondea a la precisión de las cantidades del backend (20,6). */
function redondearCantidad(valor: number): number {
  const factor = 10 ** DECIMALES_CANTIDAD;
  return Math.round(valor * factor) / factor;
}

/** Código del lote como lo guarda el backend: sin espacios en los bordes y en mayúsculas. */
export function normalizarCodigoLote(codigo: string): string {
  return codigo.trim().toUpperCase();
}

/** Lotes del read de la línea → valor del formulario. */
export function lotesDesdeRead(read: readonly DetalleLoteRead[] | null | undefined): LoteLinea[] {
  return (read ?? []).map((l) => ({
    lote: l.lote,
    cantidad: toFiniteNumber(l.cantidad),
    fecha_vence: l.fecha_vence ?? null,
    fecha_fabricacion: l.fecha_fabricacion ?? null,
  }));
}

/** Valor del formulario → lotes del payload de la línea. */
export function lotesToPayload(lotes: readonly LoteLinea[]): DetalleLotePayload[] {
  return lotes.map((l) => ({
    lote: normalizarCodigoLote(l.lote),
    cantidad: l.cantidad,
    fecha_vence: l.fecha_vence,
    fecha_fabricacion: l.fecha_fabricacion,
  }));
}

/** Suma de las cantidades de los lotes, a la precisión del backend. */
export function sumaLotes(lotes: readonly LoteLinea[]): number {
  return redondearCantidad(lotes.reduce((total, l) => total + (l.cantidad ?? 0), 0));
}

/**
 * Estado de los lotes de una línea. La regla es la que aplica el backend al
 * aprobar: la suma tiene que ser **igual** a la cantidad (6 decimales).
 */
export function estadoLotes(
  manejaLote: boolean,
  cantidad: number | null,
  lotes: readonly LoteLinea[],
): EstadoLotes {
  if (!manejaLote) return 'no-aplica';
  if (lotes.length === 0) return 'faltan';
  return sumaLotes(lotes) === redondearCantidad(cantidad ?? 0) ? 'ok' : 'no-cuadra';
}

/**
 * Sigue el cambio de cantidad de la línea cuando hay **un solo lote**: es lo
 * que hace el backend (`ajustar_lotes`) al editar la cantidad sin mandar lotes,
 * y lo que espera quien digitó una línea de un solo lote. Con varios lotes no
 * se adivina el reparto: la línea queda «no cuadra» hasta que se corrija.
 */
export function lotesConCantidad(
  lotes: readonly LoteLinea[],
  cantidad: number | null,
): readonly LoteLinea[] {
  if (lotes.length !== 1 || lotes[0].cantidad === cantidad) return lotes;
  return [{ ...lotes[0], cantidad }];
}

/**
 * `lotes` de la línea en el payload, o nada si no aplica. Solo viaja cuando el
 * documento captura lotes y el ítem los maneja: en cualquier otro caso mandar
 * la clave —incluso vacía— da 400 o borra lotes que no se están editando.
 */
export function lotesDelPayload(
  capturaLotes: boolean,
  manejaLote: boolean,
  lotes: readonly LoteLinea[],
): { readonly lotes?: DetalleLotePayload[] } {
  return capturaLotes && manejaLote ? { lotes: lotesToPayload(lotes) } : {};
}

/**
 * Reparto **FEFO** de la cantidad entre los lotes, en el orden en que llegan
 * (el backend ya los ordena por vencimiento): toma de cada uno hasta su máximo
 * y pasa al siguiente. Si no alcanza, reparte lo que hay y la línea queda
 * «no cuadra»: es la persona quien decide (bajar la cantidad, otro almacén).
 */
export function repartirFefo(
  cantidad: number | null,
  opciones: readonly { readonly lote: string; readonly maximo: number }[],
): Map<string, number> {
  const reparto = new Map<string, number>();
  let restante = redondearCantidad(cantidad ?? 0);
  for (const opcion of opciones) {
    if (restante <= 0) break;
    const toma = redondearCantidad(Math.min(restante, opcion.maximo));
    if (toma <= 0) continue;
    reparto.set(opcion.lote, toma);
    restante = redondearCantidad(restante - toma);
  }
  return reparto;
}

/**
 * Lotes de la línea según el reparto FEFO de `opciones`: lo que propone el
 * diálogo al abrir, armado sin abrirlo (p. ej. al importar una remisión, cuyas
 * líneas ya traen de qué lotes pueden tomar). Las fechas son las del lote.
 */
export function lotesSugeridos(
  cantidad: number | null,
  opciones: readonly LoteOpcion[],
): LoteLinea[] {
  const reparto = repartirFefo(cantidad, opciones);
  return opciones
    .filter((opcion) => reparto.has(opcion.lote))
    .map((opcion) => ({
      lote: opcion.lote,
      cantidad: reparto.get(opcion.lote) ?? null,
      fecha_vence: opcion.fecha_vence,
      fecha_fabricacion: opcion.fecha_fabricacion,
    }));
}
