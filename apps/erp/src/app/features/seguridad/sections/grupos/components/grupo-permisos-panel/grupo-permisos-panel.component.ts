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
import { I18nService, ToastService, extractErrorMessage } from '@reddoc/core';
import type { AppDict } from '@erp/i18n';
import type { GrupoPermiso, PermisoCatalogo } from '../../grupo.model';
import { SeguridadGruposService } from '../../grupos.service';
import { agruparPermisos, esErrorDeValidacion } from '../../grupos.utils';

/**
 * Pestaña **Permiso** de la ficha del grupo (`gen_seguridad_grupo_permiso`).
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
 */
@Component({
  selector: 'app-grupo-permisos-panel',
  standalone: true,
  templateUrl: './grupo-permisos-panel.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GrupoPermisosPanelComponent {
  private readonly service = inject(SeguridadGruposService);
  private readonly toast = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly i18n = inject<I18nService<AppDict>>(I18nService);

  protected readonly t = this.i18n.t;

  readonly grupoId = input.required<number>();

  protected readonly catalogo = signal<readonly PermisoCatalogo[]>([]);
  /** Filas del grupo por id de permiso. */
  private readonly asignaciones = signal<ReadonlyMap<number, GrupoPermiso>>(new Map());
  protected readonly isLoading = signal(true);
  /** Ids de permiso con una petición en vuelo. */
  private readonly pendientes = signal<ReadonlySet<number>>(new Set());

  protected readonly bandas = computed(() => agruparPermisos(this.catalogo()));

  protected readonly permitidos = computed(
    () => this.catalogo().filter((p) => this.asignaciones().get(p.id)?.permitir === true).length,
  );

  protected readonly countLabel = computed(() =>
    this.t()
      .seguridad.grupos.detalle.permisos.count.replace('{n}', String(this.permitidos()))
      .replace('{total}', String(this.catalogo().length)),
  );

  constructor() {
    effect(() => {
      const grupoId = this.grupoId();
      untracked(() => this.cargar(grupoId));
    });
  }

  protected permitido(permiso: PermisoCatalogo): boolean {
    return this.asignaciones().get(permiso.id)?.permitir === true;
  }

  protected estaPendiente(permiso: PermisoCatalogo): boolean {
    return this.pendientes().has(permiso.id);
  }

  protected toggle(permiso: PermisoCatalogo): void {
    if (this.estaPendiente(permiso)) return;
    const dict = this.t().seguridad.grupos.detalle.permisos.toasts;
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
    return this.t().seguridad.grupos.detalle.permisos.tipos[tipo];
  }

  protected celdaTitulo(permiso: PermisoCatalogo): string {
    const dict = this.t().seguridad.grupos.detalle.permisos;
    return (this.permitido(permiso) ? dict.quitarHint : dict.darHint).replace(
      '{permiso}',
      permiso.nombre,
    );
  }

  /**
   * La misma celda redonda de la matriz de modelos: sí/no con la tinta navy. El
   * botón es la fila entera, así que el check se insinúa con el hover de la fila.
   */
  protected celdaClass(dado: boolean): string {
    const base =
      'inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors ';
    return dado
      ? base + 'border-brand-navy bg-brand-navy text-white'
      : base +
          'border-[rgba(20,48,73,0.2)] bg-transparent text-transparent group-hover:border-[rgba(20,48,73,0.45)] group-hover:bg-[rgba(20,48,73,0.04)] group-hover:text-[rgba(20,48,73,0.35)]';
  }

  // ── Interno ───────────────────────────────────────────────────────────────

  /** Catálogo y filas del grupo en paralelo: la lista no se pinta a medias. */
  private cargar(grupoId: number): void {
    this.isLoading.set(true);
    forkJoin({
      catalogo: this.service.catalogoPermisos(),
      filas: this.service.permisosDelGrupo(grupoId),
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
          const dict = this.t().seguridad.grupos.detalle.permisos.toasts.loadError;
          this.toast.error(dict.title, extractErrorMessage(err, dict.desc));
        },
      });
  }

  /** La petición que corresponde; emite la fila que queda (o `null` si se borró). */
  private operacion(
    permiso: PermisoCatalogo,
    fila: GrupoPermiso | undefined,
    dar: boolean,
  ): Observable<GrupoPermiso | null> {
    if (!dar) {
      // `dar === false` implica que la fila existe con `permitir: true`.
      return this.service.quitarPermiso((fila as GrupoPermiso).id).pipe(map(() => null));
    }
    if (fila) return this.service.actualizarPermiso(fila.id, true);
    return this.service.darPermiso({ grupo: this.grupoId(), permiso: permiso.id, permitir: true });
  }

  private ponerFila(permisoId: number, fila: GrupoPermiso | null): void {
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
function filaProvisional(permiso: PermisoCatalogo): GrupoPermiso {
  return { id: -permiso.id, grupo: 0, permiso: permiso.id, permitir: true };
}
