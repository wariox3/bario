import { DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import type { PaginatorState } from 'primeng/paginator';
import type { Observable, Subscription } from 'rxjs';
import { LIST_PAGE_SIZE, type PaginatedResponse } from '@reddoc/core';

/**
 * Lista paginada por el backend: guarda solo la página visible y el total. La
 * usan las pestañas de Seguridad y sus modales de agregar.
 *
 * Se crea en un contexto de inyección (campo de un componente). Pedir otra
 * página cancela la que venga en camino.
 */
export class PaginaRemota<T extends { readonly id: number }> {
  private readonly destroyRef = inject(DestroyRef);
  private enCurso: Subscription | null = null;

  readonly pageSize = LIST_PAGE_SIZE;
  readonly filas = signal<readonly T[]>([]);
  /** Total de filas en el backend, no las de la página. */
  readonly total = signal(0);
  /** Página visible (0-based). */
  readonly pagina = signal(0);
  readonly cargando = signal(false);
  /** Aún no llega la primera respuesta: se pinta el spinner en vez de la lista. */
  readonly sinCargar = signal(true);

  /** Lo que hay es lo último que respondió el backend: ni cargando ni tras un fallo. */
  private readonly alDia = signal(false);
  /** Todas las filas caben en la página cargada: no hay ninguna más en el backend. */
  readonly completa = computed(() => this.alDia() && this.filas().length === this.total());

  constructor(
    private readonly pedir: (pagina: number) => Observable<PaginatedResponse<T>>,
    private readonly alFallar: (err: unknown) => void,
  ) {}

  /** Vacía y carga desde el principio: cambió el dueño de la lista. */
  reiniciar(): void {
    this.filas.set([]);
    this.total.set(0);
    this.sinCargar.set(true);
    this.cargar(0);
  }

  /** Pide una página; mientras llega, queda a la vista la anterior. */
  cargar(pagina = this.pagina()): void {
    this.enCurso?.unsubscribe();
    const previa = this.pagina();
    this.pagina.set(pagina);
    this.cargando.set(true);
    this.alDia.set(false);
    this.enCurso = this.pedir(pagina)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (respuesta) => {
          this.filas.set(respuesta.results);
          this.total.set(respuesta.count);
          this.alDia.set(true);
          this.terminar();
        },
        error: (err: unknown) => {
          this.pagina.set(previa);
          this.terminar();
          this.alFallar(err);
        },
      });
  }

  /** PrimeNG reemite el evento al reprogramarle `first`: la misma página no se vuelve a pedir. */
  onPageChange(event: PaginatorState): void {
    const pagina = event.page ?? 0;
    if (pagina !== this.pagina()) this.cargar(pagina);
  }

  reemplazar(fila: T): void {
    this.filas.update((filas) => filas.map((f) => (f.id === fila.id ? fila : f)));
  }

  /**
   * Saca una fila ya borrada en el backend y recarga, para que suba la primera de
   * la página siguiente. Si la página quedó vacía, se va a la anterior.
   */
  quitar(id: number): void {
    this.filas.update((filas) => filas.filter((f) => f.id !== id));
    this.total.update((total) => Math.max(0, total - 1));
    const vacia = this.filas().length === 0 && this.pagina() > 0;
    this.cargar(vacia ? this.pagina() - 1 : this.pagina());
  }

  private terminar(): void {
    this.cargando.set(false);
    this.sinCargar.set(false);
  }
}

/** La misma página con las filas transformadas. */
export function mapPagina<T, R>(
  respuesta: PaginatedResponse<T>,
  transformar: (fila: T) => R,
): PaginatedResponse<R> {
  return { ...respuesta, results: respuesta.results.map(transformar) };
}

/** Una página (0-based) de una lista que ya se tiene completa, con la forma de una del backend. */
export function paginar<T>(filas: readonly T[], pagina: number): PaginatedResponse<T> {
  const desde = pagina * LIST_PAGE_SIZE;
  const results = filas.slice(desde, desde + LIST_PAGE_SIZE);
  return { count: filas.length, next: null, previous: null, results };
}

/** Lo que pide un modal de agregar: una página del catálogo con su búsqueda y filtros. */
export interface ConsultaCatalogo {
  readonly pagina: number;
  readonly busqueda: string;
  readonly aplicacionId: number | null;
}
