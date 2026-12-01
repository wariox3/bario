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
import { ToastService, extractErrorMessage, fetchAllPages } from '@reddoc/core';
import type { ModelosMatrizDict } from '@erp/i18n';
import {
  ACCIONES_MODELO,
  type AccionModelo,
  type GrupoModeloAcciones,
  type ModeloFila,
  type ModeloOpcion,
} from '../../sections/grupos/grupo.model';
import { SeguridadGruposService } from '../../sections/grupos/grupos.service';
import {
  accionesDadas,
  agruparModelosPorApp,
  esErrorDeValidacion,
  normalizarBusqueda,
  todasLasAcciones,
} from '../../sections/grupos/grupos.utils';
import type { ModelosFuente } from './modelos-fuente';

/**
 * Matriz modelo × leer/crear/editar/eliminar de Seguridad, la misma para un
 * grupo (`gen_seguridad_grupo_modelo`) y para un usuario
 * (`gen_seguridad_usuario_modelo`): el host pasa la `fuente` (el recurso) y los
 * `textos` (cada uno habla de «el grupo» o de «la persona").
 *
 * Patrón «matriz de toggles con contador de fila» del sistema. La fila es **un
 * registro** con las 4 banderas, así que cada clic (celda o contador) es un solo
 * `PATCH`: no hay lotes ni reversión parcial.
 *
 * Muestra solo los modelos que ya tiene; los demás se agregan desde el picker,
 * que trae el catálogo de `modelo/seleccionar/` (~100 modelos, solo tipos A y M)
 * una vez y filtra en el cliente.
 *
 * `soloLectura` (soporte): la matriz se ve pero no se toca, sin agregar ni quitar.
 */
@Component({
  selector: 'app-modelos-matriz',
  standalone: true,
  imports: [ButtonModule, DialogModule],
  templateUrl: './modelos-matriz.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ModelosMatrizComponent {
  /** Solo para el catálogo de modelos, que es el mismo para todos. */
  private readonly catalogoService = inject(SeguridadGruposService);
  private readonly toast = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly acciones = ACCIONES_MODELO;

  readonly fuente = input.required<ModelosFuente>();
  readonly textos = input.required<ModelosMatrizDict>();
  readonly soloLectura = input(false);

  protected readonly filas = signal<readonly ModeloFila[]>([]);
  protected readonly isLoading = signal(true);
  /** Ids de fila con una petición en vuelo: sus botones van `disabled`. */
  private readonly pendientes = signal<ReadonlySet<number>>(new Set());

  protected readonly bandas = computed(() => agruparModelosPorApp(this.filas()));

  protected readonly countLabel = computed(() => {
    const dict = this.textos().count;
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

  /** Modelos que ya tiene: en el picker salen como agregados. */
  private readonly modelosTenidos = computed(() => new Set(this.filas().map((f) => f.modelo)));

  protected readonly appsCatalogo = computed(() =>
    [...new Set((this.catalogo() ?? []).map((m) => m.app))].sort((a, b) => a.localeCompare(b)),
  );

  protected readonly opciones = computed<readonly ModeloOpcion[]>(() => {
    const termino = normalizarBusqueda(this.busqueda().trim());
    const app = this.appActiva();
    return (this.catalogo() ?? []).filter(
      (m) =>
        (!app || m.app === app) && (!termino || normalizarBusqueda(m.nombre).includes(termino)),
    );
  });

  constructor() {
    effect(() => {
      const fuente = this.fuente();
      untracked(() => this.cargar(fuente));
    });
  }

  // ── Matriz ────────────────────────────────────────────────────────────────

  protected estaPendiente(fila: ModeloFila): boolean {
    return this.pendientes().has(fila.id);
  }

  protected dadas(fila: ModeloFila): number {
    return accionesDadas(fila);
  }

  protected toggleCelda(fila: ModeloFila, accion: AccionModelo): void {
    this.guardar(fila, { [accion]: !fila[accion] });
  }

  /** El contador da las 4 si falta alguna, o las quita si ya están todas. */
  protected toggleFila(fila: ModeloFila): void {
    const completa = accionesDadas(fila) === ACCIONES_MODELO.length;
    this.guardar(fila, todasLasAcciones(!completa));
  }

  protected quitar(fila: ModeloFila): void {
    if (this.soloLectura() || this.estaPendiente(fila)) return;
    const dict = this.textos().toasts;
    this.marcar(this.pendientes, fila.id, true);
    this.fuente()
      .quitar(fila.id)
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

  protected celdaTitulo(fila: ModeloFila, accion: AccionModelo): string {
    const dict = this.textos();
    const plantilla = fila[accion] ? dict.quitarHint : dict.darHint;
    return plantilla
      .replace('{accion}', dict.acciones[accion].toLowerCase())
      .replace('{modelo}', fila.modelo_nombre ?? '');
  }

  protected filaTitulo(fila: ModeloFila): string {
    const dict = this.textos().fila;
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
      'inline-flex h-5 w-5 cursor-pointer items-center justify-center rounded-full border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[rgba(20,48,73,0.4)] ' +
      this.deshabilitada();
    return dada
      ? base + 'border-brand-navy bg-brand-navy text-white'
      : base +
          'border-[rgba(20,48,73,0.2)] bg-transparent text-transparent enabled:hover:border-[rgba(20,48,73,0.45)] enabled:hover:bg-[rgba(20,48,73,0.04)] enabled:hover:text-[rgba(20,48,73,0.35)]';
  }

  /** Ficha `n/4`: borde = nada, navy tenue = parcial, navy sólido = todo. */
  protected filaTodoClass(dadas: number): string {
    const base =
      'inline-flex shrink-0 cursor-pointer items-center rounded-md border px-1.5 py-0.5 text-[0.68rem] font-semibold tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[rgba(20,48,73,0.4)] ' +
      this.deshabilitada();
    if (dadas === ACCIONES_MODELO.length)
      return base + 'border-brand-navy bg-brand-navy text-white';
    if (dadas > 0) return base + 'border-transparent bg-[rgba(20,48,73,0.06)] text-brand-text';
    return (
      base +
      'border-[rgba(20,48,73,0.12)] text-brand-muted enabled:hover:border-[rgba(20,48,73,0.35)] enabled:hover:bg-[rgba(20,48,73,0.04)] enabled:hover:text-brand-text'
    );
  }

  /**
   * Cómo se ve un control deshabilitado: guardando = espera y apagado; solo
   * lectura = se ve tal cual (es información, no un control en pausa).
   */
  private deshabilitada(): string {
    return this.soloLectura()
      ? 'disabled:cursor-default '
      : 'disabled:cursor-wait disabled:opacity-40 ';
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
    return this.modelosTenidos().has(modelo.id);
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
    const dict = this.textos().toasts;
    this.marcar(this.agregando, modelo.id, true);
    this.fuente()
      .agregar(modelo.id, { ...todasLasAcciones(false), leer: true })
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

  private cargar(fuente: ModelosFuente): void {
    this.isLoading.set(true);
    fuente
      .listar()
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
          const dict = this.textos().toasts.loadError;
          this.toast.error(dict.title, extractErrorMessage(err, dict.desc));
        },
      });
  }

  private cargarCatalogo(): void {
    this.isLoadingCatalogo.set(true);
    fetchAllPages((page) => this.catalogoService.seleccionarModelos(page))
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.isLoadingCatalogo.set(false)),
      )
      .subscribe({
        next: (modelos) => this.catalogo.set(modelos),
        error: (err: unknown) => {
          if (!esErrorDeValidacion(err)) return;
          const dict = this.textos().toasts.catalogoError;
          this.toast.error(dict.title, extractErrorMessage(err, dict.desc));
        },
      });
  }

  /**
   * `PATCH` de la fila. Optimista: se pinta el cambio y, si falla, la fila
   * vuelve a lo que tenía antes del clic.
   */
  private guardar(fila: ModeloFila, cambios: Partial<GrupoModeloAcciones>): void {
    if (this.soloLectura() || this.estaPendiente(fila)) return;
    const dict = this.textos().toasts;
    this.reemplazar({ ...fila, ...cambios });
    this.marcar(this.pendientes, fila.id, true);
    this.fuente()
      .actualizar(fila.id, cambios)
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

  private reemplazar(fila: ModeloFila): void {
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
function pickAcciones(fila: Partial<ModeloFila> | null): Partial<GrupoModeloAcciones> {
  if (!fila) return {};
  const out: Partial<Record<AccionModelo, boolean>> = {};
  for (const accion of ACCIONES_MODELO) {
    if (typeof fila[accion] === 'boolean') out[accion] = fila[accion];
  }
  return out;
}
