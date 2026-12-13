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
  type WritableSignal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { finalize, forkJoin, type Observable } from 'rxjs';
import { ToastService, extractErrorMessage } from '@reddoc/core';
import type { PermisosListaDict } from '@erp/i18n';
import {
  TIPOS_PERMISO,
  type PermisoCatalogo,
  type PermisoFila,
  type TipoPermiso,
} from '../../sections/grupos/grupo.model';
import { SeguridadGruposService } from '../../sections/grupos/grupos.service';
import {
  agruparPermisos,
  esErrorDeValidacion,
  normalizarBusqueda,
} from '../../sections/grupos/grupos.utils';
import type { PermisosFuente } from './permisos-fuente';

/**
 * Lista de permisos de Seguridad (funciones, informes, tarjetas, utilidades, procesos), la
 * misma para un grupo (`gen_seguridad_grupo_permiso`) y para un usuario
 * (`gen_seguridad_usuario_permiso`): el host pasa la `fuente` (el recurso) y
 * los `textos`.
 *
 * Mismo estándar que las demás pestañas de Seguridad (modelos, grupos): muestra
 * **solo lo que tiene**, agrupado por app y tipo, con la papelera en cada fila;
 * el catálogo (`gen_seguridad_permiso`) se elige en un modal con buscador,
 * filtro por tipo y por app y «Agregar» / «Agregado» por fila.
 *
 * Los dos filtros del modal son controles distintos porque son ejes distintos:
 * el tipo es un set fijo de cinco (segmentado, con su cantidad) y va primero
 * porque es lo que más separa; la app crece con el catálogo (pills). El tipo
 * se ve siempre, aun con uno solo; las apps, si hay más de una. Las apps se acotan al tipo elegido
 * para que la combinación nunca dé una lista vacía.
 *
 * Agregar = `POST` (o `PATCH permitir: true` si la fila ya existía en `false`,
 * como puede venir sembrada); quitar = `DELETE`. Un `false` no quita nada (los
 * permisos se suman), así que borrar la fila deja los datos más limpios que
 * guardarla en `false`.
 *
 * El catálogo se pide junto con las filas: las filas solo traen el id del
 * permiso y el nombre sale de ahí. Es finito y sembrado, así que el modal usa
 * el mismo.
 *
 * `soloLectura` (soporte): la lista se ve pero no se toca.
 */
@Component({
  selector: 'app-permisos-lista',
  standalone: true,
  imports: [ButtonModule, DialogModule],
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
  /** Ids de permiso con una petición en vuelo (al agregar o al quitar). */
  private readonly pendientes = signal<ReadonlySet<number>>(new Set());

  /** Lo que tiene, en el orden del catálogo. */
  private readonly permitidos = computed(() =>
    this.catalogo().filter((p) => this.asignaciones().get(p.id)?.permitir === true),
  );

  protected readonly bandas = computed(() => agruparPermisos(this.permitidos()));

  protected readonly hayPermitidos = computed(() => this.permitidos().length > 0);

  protected readonly countLabel = computed(() => {
    const count = this.textos().count;
    const n = this.permitidos().length;
    return (n === 1 ? count.one : count.other).replace('{n}', String(n));
  });

  // ── Picker ────────────────────────────────────────────────────────────────

  protected readonly pickerAbierto = signal(false);
  protected readonly busqueda = signal('');
  protected readonly appActiva = signal<string | null>(null);
  protected readonly tipoActivo = signal<TipoPermiso | null>(null);

  /** Tipos que tiene el catálogo, en el orden de siempre y con su cantidad. */
  protected readonly tiposCatalogo = computed(() =>
    TIPOS_PERMISO.map((tipo) => ({
      tipo,
      n: this.catalogo().filter((p) => p.tipo === tipo).length,
    })).filter((t) => t.n > 0),
  );

  /** Lo del tipo elegido: de ahí salen las apps y las opciones. */
  private readonly delTipo = computed(() => {
    const tipo = this.tipoActivo();
    return tipo ? this.catalogo().filter((p) => p.tipo === tipo) : this.catalogo();
  });

  protected readonly appsCatalogo = computed(() => [...new Set(this.delTipo().map((p) => p.app))]);

  protected readonly opciones = computed<readonly PermisoCatalogo[]>(() => {
    const termino = normalizarBusqueda(this.busqueda().trim());
    const app = this.appActiva();
    return this.delTipo().filter(
      (p) =>
        (!app || p.app === app) && (!termino || normalizarBusqueda(p.nombre).includes(termino)),
    );
  });

  constructor() {
    effect(() => {
      const fuente = this.fuente();
      untracked(() => this.cargar(fuente));
    });
  }

  protected tipoLabel(tipo: PermisoCatalogo['tipo']): string {
    return this.textos().tipos[tipo];
  }

  protected estaPendiente(permiso: PermisoCatalogo): boolean {
    return this.pendientes().has(permiso.id);
  }

  protected quitarLabel(permiso: PermisoCatalogo): string {
    return this.textos().quitarPermiso.replace('{permiso}', permiso.nombre);
  }

  protected quitar(permiso: PermisoCatalogo): void {
    const fila = this.asignaciones().get(permiso.id);
    if (this.soloLectura() || !fila || this.estaPendiente(permiso)) return;
    const dict = this.textos().toasts;
    this.ejecutar(permiso, this.fuente().quitar(fila.id), () => {
      this.ponerFila(permiso.id, null);
      this.toast.success(
        dict.quitado.title,
        dict.quitado.desc.replace('{permiso}', permiso.nombre),
      );
    });
  }

  // ── Picker ────────────────────────────────────────────────────────────────

  protected abrirPicker(): void {
    this.busqueda.set('');
    this.appActiva.set(null);
    this.tipoActivo.set(null);
    this.pickerAbierto.set(true);
  }

  protected onBusquedaInput(event: Event): void {
    this.busqueda.set((event.target as HTMLInputElement).value);
  }

  protected seleccionarApp(app: string | null): void {
    this.appActiva.set(app);
  }

  /** Si la app elegida no tiene nada de ese tipo, vuelve a todas. */
  protected seleccionarTipo(tipo: TipoPermiso | null): void {
    this.tipoActivo.set(tipo);
    const app = this.appActiva();
    if (app && !this.appsCatalogo().includes(app)) this.appActiva.set(null);
  }

  protected segmentoClass(activo: boolean): string {
    const base =
      'inline-flex shrink-0 items-center justify-center gap-1.5 rounded-md px-3 py-1 text-[0.78rem] font-medium whitespace-nowrap transition-colors ';
    return activo
      ? base + 'bg-[rgba(20,48,73,0.08)] text-brand-navy'
      : base + 'text-brand-muted hover:bg-[rgba(20,48,73,0.04)] hover:text-brand-text';
  }

  protected yaAgregado(permiso: PermisoCatalogo): boolean {
    return this.asignaciones().get(permiso.id)?.permitir === true;
  }

  protected agregar(permiso: PermisoCatalogo): void {
    if (this.soloLectura() || this.yaAgregado(permiso) || this.estaPendiente(permiso)) return;
    const dict = this.textos().toasts;
    // Una fila sembrada en `false` se reactiva; si no hay fila, se crea.
    const fila = this.asignaciones().get(permiso.id);
    const peticion = fila ? this.fuente().actualizar(fila.id, true) : this.fuente().dar(permiso.id);
    this.ejecutar(permiso, peticion, (guardada) => {
      this.ponerFila(permiso.id, guardada);
      this.toast.success(
        dict.agregado.title,
        dict.agregado.desc.replace('{permiso}', permiso.nombre),
      );
    });
  }

  protected pillClass(activa: boolean): string {
    const base =
      'rounded-full border px-3 py-1 text-[0.78rem] font-medium transition-colors first-letter:uppercase ';
    return activa
      ? base + 'border-transparent bg-brand-navy text-white'
      : base + 'border-[rgba(20,48,73,0.12)] text-brand-muted hover:bg-[rgba(20,48,73,0.04)]';
  }

  // ── Interno ───────────────────────────────────────────────────────────────

  /** Catálogo y filas del dueño en paralelo: la lista no se pinta a medias. */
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
          // El resto de status ya lo avisó el interceptor.
          if (!esErrorDeValidacion(err)) return;
          const dict = this.textos().toasts.loadError;
          this.toast.error(dict.title, extractErrorMessage(err, dict.desc));
        },
      });
  }

  /**
   * Corre la escritura bloqueando el permiso hasta que responda. Las escrituras
   * van con `errorToast: false` (ver `PermisosFuente`): acá se avisa todo status.
   */
  private ejecutar<T>(
    permiso: PermisoCatalogo,
    peticion: Observable<T>,
    alGuardar: (respuesta: T) => void,
  ): void {
    const dict = this.textos().toasts.error;
    this.marcar(this.pendientes, permiso.id, true);
    peticion
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.marcar(this.pendientes, permiso.id, false)),
      )
      .subscribe({
        next: alGuardar,
        error: (err: unknown) => this.toast.error(dict.title, extractErrorMessage(err, dict.desc)),
      });
  }

  private ponerFila(permisoId: number, fila: PermisoFila | null): void {
    this.asignaciones.update((actual) => {
      const nuevo = new Map(actual);
      if (fila) nuevo.set(permisoId, fila);
      else nuevo.delete(permisoId);
      return nuevo;
    });
  }

  private marcar(conjunto: WritableSignal<ReadonlySet<number>>, id: number, activo: boolean): void {
    conjunto.update((actual) => {
      const nuevo = new Set(actual);
      if (activo) nuevo.add(id);
      else nuevo.delete(id);
      return nuevo;
    });
  }
}
