import { DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import type { PaginatorState } from 'primeng/paginator';
import type { Observable, Subscription } from 'rxjs';
import { LIST_PAGE_SIZE } from '@reddoc/core';
import { paginar } from './pagina-remota';

/**
 * Lista que el backend entrega entera en una petición (tiene un tope fijo: a lo
 * sumo una fila por ítem de un catálogo) y que se pagina acá. Se lee igual que
 * una `PaginaRemota`, pero cambiar de página no pide nada.
 *
 * Se crea en un contexto de inyección (campo de un componente).
 */
export class ListaCompleta<T extends { readonly id: number }> {
  private readonly destroyRef = inject(DestroyRef);
  private enCurso: Subscription | null = null;

  readonly pageSize = LIST_PAGE_SIZE;
  /** Todas las filas, también las que no se muestran; `null` = no se han podido traer. */
  readonly todas = signal<readonly T[] | null>(null);
  readonly cargando = signal(true);
  /** Aún no hay nada que mostrar: se pinta el spinner en vez de la lista. */
  readonly sinCargar = computed(() => this.cargando() && this.todas() === null);

  private readonly visibles = computed(() => (this.todas() ?? []).filter(this.mostrar));
  readonly total = computed(() => this.visibles().length);
  private readonly pedida = signal(0);
  /** Página visible (0-based). Si se vació la última, es la anterior. */
  readonly pagina = computed(() =>
    Math.min(this.pedida(), Math.max(0, Math.ceil(this.total() / LIST_PAGE_SIZE) - 1)),
  );
  readonly filas = computed(() => paginar(this.visibles(), this.pagina()).results);

  /** @param mostrar Cuáles salen en la lista; por defecto, todas. */
  constructor(
    private readonly pedir: () => Observable<readonly T[]>,
    private readonly alFallar: (err: unknown) => void,
    private readonly mostrar: (fila: T) => boolean = () => true,
  ) {}

  /** Vacía y carga desde el principio: cambió el dueño de la lista. */
  reiniciar(): void {
    this.todas.set(null);
    this.pedida.set(0);
    this.cargar();
  }

  /** Mientras llega, queda a la vista lo anterior. */
  cargar(): void {
    this.enCurso?.unsubscribe();
    this.cargando.set(true);
    this.enCurso = this.pedir()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (filas) => {
          this.todas.set(filas);
          this.cargando.set(false);
        },
        error: (err: unknown) => {
          this.cargando.set(false);
          this.alFallar(err);
        },
      });
  }

  onPageChange(event: PaginatorState): void {
    this.pedida.set(event.page ?? 0);
  }

  reemplazar(fila: T): void {
    this.todas.update((filas) => filas?.map((f) => (f.id === fila.id ? fila : f)) ?? null);
  }

  /** Una fila recién guardada: se suma ya y se recarga, porque su lugar lo decide el backend. */
  agregar(fila: T): void {
    this.todas.update((filas) => [...(filas ?? []).filter((f) => f.id !== fila.id), fila]);
    this.cargar();
  }

  /** Saca una fila ya borrada en el backend. */
  quitar(id: number): void {
    this.todas.update((filas) => filas?.filter((f) => f.id !== id) ?? null);
    // Lo que viene en camino pudo leerse antes de borrarla y la traería de vuelta.
    if (this.cargando()) this.cargar();
  }
}
