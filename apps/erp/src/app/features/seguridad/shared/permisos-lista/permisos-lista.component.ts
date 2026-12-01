import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  effect,
  inject,
  input,
  signal,
  untracked,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize, forkJoin, map, type Observable } from 'rxjs';
import { ToastService, extractErrorMessage } from '@reddoc/core';
import type { PermisosListaDict } from '@erp/i18n';
import type { PermisoCatalogo, PermisoFila } from '../../sections/grupos/grupo.model';
import { SeguridadGruposService } from '../../sections/grupos/grupos.service';
import { agruparPermisos, esErrorDeValidacion } from '../../sections/grupos/grupos.utils';
import type { PermisosFuente } from './permisos-fuente';

/**
 * Lista de permisos de Seguridad (informes, tarjetas, utilidades, procesos), la
 * misma para un grupo (`gen_seguridad_grupo_permiso`) y para un usuario
 * (`gen_seguridad_usuario_permiso`): el host pasa la `fuente` (el recurso) y
 * los `textos`.
 *
 * Lista el catálogo **entero** (`gen_seguridad_permiso`: informes, tarjetas,
 * utilidades y procesos), agrupado por app y tipo, con un sí/no por permiso.
 * El catálogo es finito y sembrado, así que no hace falta un picker: cada
 * permiso ya está a un clic.
 *
 * Dar = `POST` (o `PATCH permitir: true` si la fila ya existía en `false`,
 * como puede venir sembrada); quitar = `DELETE`. Un `false` no quita nada
 * (los permisos se suman), así que borrar la fila deja los datos más limpios
 * que guardarla en `false`.
 *
 * `soloLectura` (soporte): la lista se ve pero no se toca.
 */
@Component({
  selector: 'app-permisos-lista',
  standalone: true,
  templateUrl: './permisos-lista.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PermisosListaComponent {
  /** Solo para el catálogo de permisos, que es el mismo para todos. */
  private readonly catalogoService = inject(SeguridadGruposService);
  private readonly toast = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);

  readonly fuente = input.required<PermisosFuente>();
  readonly textos = input.required<PermisosListaDict>();
  readonly soloLectura = input(false);

  protected readonly catalogo = signal<readonly PermisoCatalogo[]>([]);
  /** Filas del dueño por id de permiso. */
  private readonly asignaciones = signal<ReadonlyMap<number, PermisoFila>>(new Map());
  protected readonly isLoading = signal(true);
  /** Ids de permiso con una petición en vuelo. */
  private readonly pendientes = signal<ReadonlySet<number>>(new Set());

  protected readonly bandas = computed(() => agruparPermisos(this.catalogo()));

  protected readonly permitidos = computed(
    () => this.catalogo().filter((p) => this.asignaciones().get(p.id)?.permitir === true).length,
  );

  protected readonly countLabel = computed(() =>
    this.textos()
      .count.replace('{n}', String(this.permitidos()))
      .replace('{total}', String(this.catalogo().length)),
  );

  constructor() {
    effect(() => {
      const fuente = this.fuente();
      untracked(() => this.cargar(fuente));
    });
  }

  protected permitido(permiso: PermisoCatalogo): boolean {
    return this.asignaciones().get(permiso.id)?.permitir === true;
  }

  protected estaPendiente(permiso: PermisoCatalogo): boolean {
    return this.pendientes().has(permiso.id);
  }

  protected toggle(permiso: PermisoCatalogo): void {
    if (this.soloLectura() || this.estaPendiente(permiso)) return;
    const dict = this.textos().toasts;
    const fila = this.asignaciones().get(permiso.id);
    const dar = fila?.permitir !== true;

    // Optimista: se pinta el destino y, si falla, vuelve a la fila que había.
    this.ponerFila(
      permiso.id,
      dar ? { ...(fila ?? filaProvisional(permiso)), permitir: true } : null,
    );
    this.marcarPendiente(permiso.id, true);

    this.operacion(permiso, fila, dar)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.marcarPendiente(permiso.id, false)),
      )
      .subscribe({
        next: (guardada) => this.ponerFila(permiso.id, guardada),
        error: (err: unknown) => {
          this.ponerFila(permiso.id, fila ?? null);
          this.toast.error(dict.error.title, extractErrorMessage(err, dict.error.desc));
        },
      });
  }

  protected tipoLabel(tipo: PermisoCatalogo['tipo']): string {
    return this.textos().tipos[tipo];
  }

  protected celdaTitulo(permiso: PermisoCatalogo): string {
    const dict = this.textos();
    return (this.permitido(permiso) ? dict.quitarHint : dict.darHint).replace(
      '{permiso}',
      permiso.nombre,
    );
  }

  /**
   * La fila-botón. Guardando: espera y apagada; solo lectura: se ve tal cual
   * (es información, no un control en pausa) y sin hover.
   */
  protected filaClass(): string {
    const base =
      'group flex w-full items-center gap-3 px-3.5 py-2 text-left transition-colors enabled:cursor-pointer enabled:hover:bg-[rgba(20,48,73,0.02)] ';
    return this.soloLectura()
      ? base + 'disabled:cursor-default'
      : base + 'disabled:cursor-wait disabled:opacity-60';
  }

  /**
   * La misma celda redonda de la matriz de modelos: sí/no con la tinta navy. El
   * botón es la fila entera, así que el check se insinúa con el hover de la fila.
   */
  protected celdaClass(dado: boolean): string {
    const base =
      'inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors ';
    if (dado) return base + 'border-brand-navy bg-brand-navy text-white';
    return this.soloLectura()
      ? base + 'border-[rgba(20,48,73,0.15)] bg-transparent text-transparent'
      : base +
          'border-[rgba(20,48,73,0.2)] bg-transparent text-transparent group-hover:border-[rgba(20,48,73,0.45)] group-hover:bg-[rgba(20,48,73,0.04)] group-hover:text-[rgba(20,48,73,0.35)]';
  }

  // ── Interno ───────────────────────────────────────────────────────────────

  /** Catálogo y filas del grupo en paralelo: la lista no se pinta a medias. */
  private cargar(fuente: PermisosFuente): void {
    this.isLoading.set(true);
    forkJoin({
      catalogo: this.catalogoService.catalogoPermisos(),
      filas: fuente.listar(),
    })
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.isLoading.set(false)),
      )
      .subscribe({
        next: ({ catalogo, filas }) => {
          this.catalogo.set(catalogo);
          this.asignaciones.set(new Map(filas.map((f) => [f.permiso, f])));
        },
        error: (err: unknown) => {
          this.catalogo.set([]);
          this.asignaciones.set(new Map());
          if (!esErrorDeValidacion(err)) return;
          const dict = this.textos().toasts.loadError;
          this.toast.error(dict.title, extractErrorMessage(err, dict.desc));
        },
      });
  }

  /** La petición que corresponde; emite la fila que queda (o `null` si se borró). */
  private operacion(
    permiso: PermisoCatalogo,
    fila: PermisoFila | undefined,
    dar: boolean,
  ): Observable<PermisoFila | null> {
    const fuente = this.fuente();
    if (!dar) {
      // `dar === false` implica que la fila existe con `permitir: true`.
      return fuente.quitar((fila as PermisoFila).id).pipe(map(() => null));
    }
    if (fila) return fuente.actualizar(fila.id, true);
    return fuente.dar(permiso.id);
  }

  private ponerFila(permisoId: number, fila: PermisoFila | null): void {
    this.asignaciones.update((actual) => {
      const nuevo = new Map(actual);
      if (fila) nuevo.set(permisoId, fila);
      else nuevo.delete(permisoId);
      return nuevo;
    });
  }

  private marcarPendiente(permisoId: number, activo: boolean): void {
    this.pendientes.update((actual) => {
      const nuevo = new Set(actual);
      if (activo) nuevo.add(permisoId);
      else nuevo.delete(permisoId);
      return nuevo;
    });
  }
}

/** Fila que se pinta mientras viaja el alta; el `id` real llega con la respuesta. */
function filaProvisional(permiso: PermisoCatalogo): PermisoFila {
  return { id: -permiso.id, permiso: permiso.id, permitir: true };
}
