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
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { finalize } from 'rxjs';
import { I18nService, ToastService, extractErrorMessage, fetchAllPages } from '@reddoc/core';
import type { AppDict } from '@erp/i18n';
import {
  ACCIONES_MODELO,
  type AccionModelo,
  type GrupoModelo,
  type GrupoModeloAcciones,
  type ModeloOpcion,
} from '../../grupo.model';
import { SeguridadGruposService } from '../../grupos.service';
import {
  accionesDadas,
  agruparModelosPorApp,
  esErrorDeValidacion,
  todasLasAcciones,
} from '../../grupos.utils';

/**
 * Pestaña **Modelo** de la ficha del grupo (`gen_seguridad_grupo_modelo`).
 *
 * Matriz modelo × leer/crear/editar/eliminar con el patrón «matriz de toggles
 * con contador de fila» del sistema. A diferencia de los permisos del usuario,
 * aquí la fila es **un registro** con las 4 banderas, así que cada clic (celda o
 * contador) es un solo `PATCH`: no hay lotes ni reversión parcial.
 *
 * Muestra solo los modelos que el grupo ya tiene; los demás se agregan desde el
 * picker, que trae el catálogo de `modelo/seleccionar/` (~100 modelos) una vez y
 * filtra en el cliente.
 */
@Component({
  selector: 'app-grupo-modelos-panel',
  standalone: true,
  imports: [ButtonModule, DialogModule],
  templateUrl: './grupo-modelos-panel.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GrupoModelosPanelComponent {
  private readonly service = inject(SeguridadGruposService);
  private readonly toast = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly i18n = inject<I18nService<AppDict>>(I18nService);

  protected readonly t = this.i18n.t;
  protected readonly acciones = ACCIONES_MODELO;

  readonly grupoId = input.required<number>();

  protected readonly filas = signal<readonly GrupoModelo[]>([]);
  protected readonly isLoading = signal(true);
  /** Ids de fila con una petición en vuelo: sus botones van `disabled`. */
  private readonly pendientes = signal<ReadonlySet<number>>(new Set());

  protected readonly bandas = computed(() => agruparModelosPorApp(this.filas()));

  protected readonly countLabel = computed(() => {
    const dict = this.t().seguridad.grupos.detalle.modelos.count;
    const n = this.filas().length;
    if (n === 0) return dict.zero;
    return n === 1 ? dict.one : dict.other.replace('{n}', String(n));
  });

  // ── Picker ────────────────────────────────────────────────────────────────

  protected readonly pickerAbierto = signal(false);
  protected readonly catalogo = signal<readonly ModeloOpcion[] | null>(null);
  protected readonly isLoadingCatalogo = signal(false);
  protected readonly busqueda = signal('');
  protected readonly appActiva = signal<string | null>(null);
  /** Modelos que se están agregando (id de modelo, no de fila). */
  private readonly agregando = signal<ReadonlySet<number>>(new Set());

  /** Modelos que el grupo ya tiene: en el picker salen como agregados. */
  private readonly modelosDelGrupo = computed(() => new Set(this.filas().map((f) => f.modelo)));

  protected readonly appsCatalogo = computed(() =>
    [...new Set((this.catalogo() ?? []).map((m) => m.app))].sort((a, b) => a.localeCompare(b)),
  );

  protected readonly opciones = computed<readonly ModeloOpcion[]>(() => {
    const termino = normalizar(this.busqueda().trim());
    const app = this.appActiva();
    return (this.catalogo() ?? []).filter(
      (m) => (!app || m.app === app) && (!termino || normalizar(m.nombre).includes(termino)),
    );
  });

  constructor() {
    effect(() => {
      const grupoId = this.grupoId();
      untracked(() => this.cargar(grupoId));
    });
  }

  // ── Matriz ────────────────────────────────────────────────────────────────

  protected estaPendiente(fila: GrupoModelo): boolean {
    return this.pendientes().has(fila.id);
  }

  protected dadas(fila: GrupoModelo): number {
    return accionesDadas(fila);
  }

  protected toggleCelda(fila: GrupoModelo, accion: AccionModelo): void {
    this.guardar(fila, { [accion]: !fila[accion] });
  }

  /** El contador da las 4 si falta alguna, o las quita si ya están todas. */
  protected toggleFila(fila: GrupoModelo): void {
    const completa = accionesDadas(fila) === ACCIONES_MODELO.length;
    this.guardar(fila, todasLasAcciones(!completa));
  }

  protected quitar(fila: GrupoModelo): void {
    if (this.estaPendiente(fila)) return;
    const dict = this.t().seguridad.grupos.detalle.modelos.toasts;
    this.marcar(this.pendientes, fila.id, true);
    this.service
      .quitarModelo(fila.id)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.marcar(this.pendientes, fila.id, false)),
      )
      .subscribe({
        next: () => {
          this.filas.update((filas) => filas.filter((f) => f.id !== fila.id));
          this.toast.success(
            dict.quitado.title,
            dict.quitado.desc.replace('{modelo}', fila.modelo_nombre ?? ''),
          );
        },
        error: (err: unknown) =>
          this.toast.error(dict.error.title, extractErrorMessage(err, dict.error.desc)),
      });
  }

  protected celdaTitulo(fila: GrupoModelo, accion: AccionModelo): string {
    const dict = this.t().seguridad.grupos.detalle.modelos;
    const plantilla = fila[accion] ? dict.quitarHint : dict.darHint;
    return plantilla
      .replace('{accion}', dict.acciones[accion].toLowerCase())
      .replace('{modelo}', fila.modelo_nombre ?? '');
  }

  protected filaTitulo(fila: GrupoModelo): string {
    const dict = this.t().seguridad.grupos.detalle.modelos.fila;
    const completa = accionesDadas(fila) === ACCIONES_MODELO.length;
    return (completa ? dict.quitarHint : dict.darHint).replace(
      '{modelo}',
      fila.modelo_nombre ?? '',
    );
  }

  /**
   * Celda de la matriz: misma caja en ambos estados, solo cambia la tinta (ver
   * «matriz de toggles» en system.md).
   */
  protected celdaClass(dada: boolean): string {
    const base =
      'inline-flex h-5 w-5 cursor-pointer items-center justify-center rounded-full border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[rgba(20,48,73,0.4)] disabled:cursor-wait disabled:opacity-40 ';
    return dada
      ? base + 'border-brand-navy bg-brand-navy text-white'
      : base +
          'border-[rgba(20,48,73,0.2)] bg-transparent text-transparent hover:border-[rgba(20,48,73,0.45)] hover:bg-[rgba(20,48,73,0.04)] hover:text-[rgba(20,48,73,0.35)]';
  }

  /** Ficha `n/4`: borde = nada, navy tenue = parcial, navy sólido = todo. */
  protected filaTodoClass(dadas: number): string {
    const base =
      'inline-flex shrink-0 cursor-pointer items-center rounded-md border px-1.5 py-0.5 text-[0.68rem] font-semibold tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[rgba(20,48,73,0.4)] disabled:cursor-wait disabled:opacity-40 ';
    if (dadas === ACCIONES_MODELO.length)
      return base + 'border-brand-navy bg-brand-navy text-white';
    if (dadas > 0) return base + 'border-transparent bg-[rgba(20,48,73,0.06)] text-brand-text';
    return (
      base +
      'border-[rgba(20,48,73,0.12)] text-brand-muted hover:border-[rgba(20,48,73,0.35)] hover:bg-[rgba(20,48,73,0.04)] hover:text-brand-text'
    );
  }

  // ── Picker ────────────────────────────────────────────────────────────────

  protected abrirPicker(): void {
    this.busqueda.set('');
    this.appActiva.set(null);
    this.pickerAbierto.set(true);
    if (this.catalogo() === null && !this.isLoadingCatalogo()) this.cargarCatalogo();
  }

  protected onBusquedaInput(event: Event): void {
    this.busqueda.set((event.target as HTMLInputElement).value);
  }

  protected seleccionarApp(app: string | null): void {
    this.appActiva.set(app);
  }

  protected yaAgregado(modelo: ModeloOpcion): boolean {
    return this.modelosDelGrupo().has(modelo.id);
  }

  protected estaAgregando(modelo: ModeloOpcion): boolean {
    return this.agregando().has(modelo.id);
  }

  /**
   * Agrega el modelo con **solo leer**: lo mínimo que hace que la fila conceda
   * algo. El resto se da en la matriz (el contador da las 4 de un clic).
   */
  protected agregar(modelo: ModeloOpcion): void {
    if (this.yaAgregado(modelo) || this.estaAgregando(modelo)) return;
    const dict = this.t().seguridad.grupos.detalle.modelos.toasts;
    this.marcar(this.agregando, modelo.id, true);
    this.service
      .agregarModelo({
        grupo: this.grupoId(),
        modelo: modelo.id,
        ...todasLasAcciones(false),
        leer: true,
      })
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.marcar(this.agregando, modelo.id, false)),
      )
      .subscribe({
        next: (fila) => {
          // Si el backend no devolviera las etiquetas, se completan con las del picker.
          this.filas.update((filas) => [
            ...filas,
            {
              ...fila,
              modelo_nombre: fila.modelo_nombre || modelo.nombre,
              modelo_app: fila.modelo_app || modelo.app,
            },
          ]);
          this.toast.success(
            dict.agregado.title,
            dict.agregado.desc.replace('{modelo}', modelo.nombre),
          );
        },
        error: (err: unknown) =>
          this.toast.error(dict.error.title, extractErrorMessage(err, dict.error.desc)),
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

  private cargar(grupoId: number): void {
    this.isLoading.set(true);
    this.service
      .modelosDelGrupo(grupoId)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.isLoading.set(false)),
      )
      .subscribe({
        next: (filas) => this.filas.set(filas),
        // Lectura con toast del interceptor; un 400 (filtro sin declarar) lo avisa la pestaña.
        error: (err: unknown) => {
          this.filas.set([]);
          if (!esErrorDeValidacion(err)) return;
          const dict = this.t().seguridad.grupos.detalle.modelos.toasts.loadError;
          this.toast.error(dict.title, extractErrorMessage(err, dict.desc));
        },
      });
  }

  private cargarCatalogo(): void {
    this.isLoadingCatalogo.set(true);
    fetchAllPages((page) => this.service.seleccionarModelos(page))
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.isLoadingCatalogo.set(false)),
      )
      .subscribe({
        next: (modelos) => this.catalogo.set(modelos),
        error: (err: unknown) => {
          if (!esErrorDeValidacion(err)) return;
          const dict = this.t().seguridad.grupos.detalle.modelos.toasts.catalogoError;
          this.toast.error(dict.title, extractErrorMessage(err, dict.desc));
        },
      });
  }

  /**
   * `PATCH` de la fila. Optimista: se pinta el cambio y, si falla, la fila
   * vuelve a lo que tenía antes del clic.
   */
  private guardar(fila: GrupoModelo, cambios: Partial<GrupoModeloAcciones>): void {
    if (this.estaPendiente(fila)) return;
    const dict = this.t().seguridad.grupos.detalle.modelos.toasts;
    this.reemplazar({ ...fila, ...cambios });
    this.marcar(this.pendientes, fila.id, true);
    this.service
      .actualizarModelo(fila.id, cambios)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.marcar(this.pendientes, fila.id, false)),
      )
      .subscribe({
        // Lo que guardó el backend manda sobre lo pintado; se conservan las etiquetas.
        next: (guardada) => this.reemplazar({ ...fila, ...cambios, ...pickAcciones(guardada) }),
        error: (err: unknown) => {
          this.reemplazar(fila);
          this.toast.error(dict.error.title, extractErrorMessage(err, dict.error.desc));
        },
      });
  }

  private reemplazar(fila: GrupoModelo): void {
    this.filas.update((filas) => filas.map((f) => (f.id === fila.id ? fila : f)));
  }

  private marcar(set: typeof this.pendientes, id: number, activo: boolean): void {
    set.update((actual) => {
      const nuevo = new Set(actual);
      if (activo) nuevo.add(id);
      else nuevo.delete(id);
      return nuevo;
    });
  }
}

/** Solo las banderas de la respuesta, por si el `PATCH` no trae las etiquetas. */
function pickAcciones(fila: Partial<GrupoModelo> | null): Partial<GrupoModeloAcciones> {
  if (!fila) return {};
  const out: Partial<Record<AccionModelo, boolean>> = {};
  for (const accion of ACCIONES_MODELO) {
    if (typeof fila[accion] === 'boolean') out[accion] = fila[accion];
  }
  return out;
}

/** Minúsculas y sin tildes, para que «telefono» encuentre «Teléfono». */
function normalizar(texto: string): string {
  return texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}
