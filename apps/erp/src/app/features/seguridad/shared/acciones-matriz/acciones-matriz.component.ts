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
import { PaginatorModule } from 'primeng/paginator';
import { Subject, debounceTime, finalize, map, switchMap, type Observable } from 'rxjs';
import { ToastService, extractErrorMessage, type PaginatedResponse } from '@reddoc/core';
import type { AccionesMatrizDict } from '@erp/i18n';
import type { AplicacionOpcion } from '../../sections/grupos/grupo.model';
import { SeguridadGruposService } from '../../sections/grupos/grupos.service';
import { esErrorDeValidacion } from '../../sections/grupos/grupos.utils';
import { Asignados } from '../pagina-remota/asignados';
import { PaginaRemota } from '../pagina-remota/pagina-remota';
import type { AccionesFila, FilaMatriz, MatrizFuente, OpcionMatriz } from './acciones-matriz.types';
import {
  accionesDadas,
  agruparFilas,
  extraerAcciones,
  todasLasAcciones,
} from './acciones-matriz.utils';

/**
 * Matriz ítem × acción de Seguridad. La misma para los **modelos**
 * (leer/crear/editar/eliminar) y los **tipos de documento** (esas cuatro más
 * aprobar y anular), de un grupo o de un usuario: el host pasa la `fuente` (el
 * recurso, ya normalizado), las `acciones` (las columnas) y los `textos` (cada
 * uno habla de «el grupo» o de «la persona», de modelos o de documentos).
 *
 * Patrón «matriz de toggles con contador de fila» del sistema. La fila es **un
 * registro** con todas sus banderas, así que cada clic (celda o contador) es un
 * solo `PATCH`: no hay lotes ni reversión parcial.
 *
 * Muestra solo lo que ya tiene; lo demás se agrega desde el picker. Las dos
 * listas las pagina el backend, que también resuelve la búsqueda y el filtro por
 * aplicación del picker.
 *
 * `soloLectura` (soporte): la matriz se ve pero no se toca, sin agregar ni quitar.
 */
@Component({
  selector: 'app-acciones-matriz',
  standalone: true,
  imports: [ButtonModule, DialogModule, PaginatorModule],
  templateUrl: './acciones-matriz.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AccionesMatrizComponent {
  /** Solo para las aplicaciones del filtro, que son las mismas para todos. */
  private readonly catalogoService = inject(SeguridadGruposService);
  private readonly toast = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);

  readonly fuente = input.required<MatrizFuente>();
  /** Las columnas, en orden; sus etiquetas salen de `textos().acciones`. */
  readonly acciones = input.required<readonly string[]>();
  readonly textos = input.required<AccionesMatrizDict>();
  readonly soloLectura = input(false);
  /** Ícono del vacío y del picker (PrimeIcons). */
  readonly icono = input('pi pi-table');

  protected readonly lista = new PaginaRemota<FilaMatriz>(
    (pagina) => this.fuente().listar(pagina),
    (err) => this.avisarLectura(err, 'loadError'),
  );
  /** Ids de fila con una petición en vuelo: sus botones van `disabled`. */
  private readonly pendientes = signal<ReadonlySet<number>>(new Set());

  protected readonly bandas = computed(() => agruparFilas(this.lista.filas()));

  /** Más columnas piden más ancho antes de que la tabla scrollee de costado. */
  protected readonly tablaMinClass = computed(() =>
    this.acciones().length > 4 ? 'min-w-[46rem]' : 'min-w-[34rem]',
  );

  protected readonly countLabel = computed(() => {
    const dict = this.textos().count;
    const n = this.lista.total();
    if (n === 0) return dict.zero;
    return n === 1 ? dict.one : dict.other.replace('{n}', String(n));
  });

  // ── Picker ────────────────────────────────────────────────────────────────

  protected readonly pickerAbierto = signal(false);
  protected readonly catalogo = new PaginaRemota<OpcionMatriz>(
    (pagina) => this.pedirCatalogo(pagina),
    (err) => this.avisarLectura(err, 'catalogoError'),
  );
  protected readonly busqueda = signal('');
  private readonly buscar$ = new Subject<void>();
  protected readonly aplicaciones = signal<readonly AplicacionOpcion[]>([]);
  protected readonly aplicacionActiva = signal<number | null>(null);
  /** Ítems que se están agregando (id del ítem, no de fila). */
  private readonly agregando = signal<ReadonlySet<number>>(new Set());
  /** Los ítems que ya tiene: en el picker salen como agregados. */
  private readonly asignados = new Asignados<FilaMatriz>(
    (fila) => fila.item,
    (items) => this.fuente().asignados(items),
  );

  constructor() {
    effect(() => {
      this.fuente();
      untracked(() => this.lista.reiniciar());
    });
    this.buscar$
      .pipe(debounceTime(300), takeUntilDestroyed())
      .subscribe(() => this.catalogo.cargar(0));
  }

  // ── Matriz ────────────────────────────────────────────────────────────────

  protected estaPendiente(fila: FilaMatriz): boolean {
    return this.pendientes().has(fila.id);
  }

  protected dadas(fila: FilaMatriz): number {
    return accionesDadas(fila.acciones, this.acciones());
  }

  protected toggleCelda(fila: FilaMatriz, accion: string): void {
    this.guardar(fila, { [accion]: !fila.acciones[accion] });
  }

  /** El contador da todas si falta alguna, o las quita si ya están todas. */
  protected toggleFila(fila: FilaMatriz): void {
    const completa = this.dadas(fila) === this.acciones().length;
    this.guardar(fila, todasLasAcciones(this.acciones(), !completa));
  }

  protected quitar(fila: FilaMatriz): void {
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
          this.lista.quitar(fila.id);
          this.toast.success(dict.quitado.title, dict.quitado.desc.replace('{item}', fila.nombre));
        },
        error: (err: unknown) =>
          this.toast.error(dict.error.title, extractErrorMessage(err, dict.error.desc)),
      });
  }

  protected quitarTitulo(fila: FilaMatriz): string {
    return this.textos().quitarItem.replace('{item}', fila.nombre);
  }

  protected celdaTitulo(fila: FilaMatriz, accion: string): string {
    const dict = this.textos();
    const plantilla = fila.acciones[accion] ? dict.quitarHint : dict.darHint;
    return plantilla
      .replace('{accion}', (dict.acciones[accion] ?? accion).toLowerCase())
      .replace('{item}', fila.nombre);
  }

  protected filaTitulo(fila: FilaMatriz): string {
    const dict = this.textos().fila;
    const completa = this.dadas(fila) === this.acciones().length;
    return (completa ? dict.quitarHint : dict.darHint).replace('{item}', fila.nombre);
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

  /** Ficha `n/total`: borde = nada, navy tenue = parcial, navy sólido = todo. */
  protected filaTodoClass(dadas: number): string {
    const base =
      'inline-flex shrink-0 cursor-pointer items-center rounded-md border px-1.5 py-0.5 text-[0.68rem] font-semibold tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[rgba(20,48,73,0.4)] ' +
      this.deshabilitada();
    if (dadas === this.acciones().length)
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
    this.aplicacionActiva.set(null);
    this.pickerAbierto.set(true);
    this.asignados.reiniciar(this.lista.completa() ? this.lista.filas() : null);
    this.catalogo.reiniciar();
    if (this.aplicaciones().length === 0) this.cargarAplicaciones();
  }

  protected onBusquedaInput(event: Event): void {
    this.busqueda.set((event.target as HTMLInputElement).value);
    this.buscar$.next();
  }

  protected seleccionarAplicacion(id: number | null): void {
    if (id === this.aplicacionActiva()) return;
    this.aplicacionActiva.set(id);
    this.catalogo.cargar(0);
  }

  protected yaAgregado(opcion: OpcionMatriz): boolean {
    return this.asignados.de(opcion.id) !== undefined;
  }

  protected estaAgregando(opcion: OpcionMatriz): boolean {
    return this.agregando().has(opcion.id);
  }

  /**
   * Agrega el ítem con **solo leer**: lo mínimo que hace que la fila conceda
   * algo. El resto se da en la matriz (el contador da todas de un clic).
   */
  protected agregar(opcion: OpcionMatriz): void {
    if (this.yaAgregado(opcion) || this.estaAgregando(opcion)) return;
    const dict = this.textos().toasts;
    this.marcar(this.agregando, opcion.id, true);
    this.fuente()
      .agregar(opcion.id, { ...todasLasAcciones(this.acciones(), false), leer: true })
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.marcar(this.agregando, opcion.id, false)),
      )
      .subscribe({
        next: (fila) => {
          this.asignados.agregar(fila);
          // Se recarga en vez de pintarla: su lugar lo decide el orden del backend.
          this.lista.cargar();
          this.toast.success(
            dict.agregado.title,
            dict.agregado.desc.replace('{item}', opcion.nombre),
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

  /** Una página del catálogo; llega cuando ya se sabe cuáles de sus ítems tiene. */
  private pedirCatalogo(pagina: number): Observable<PaginatedResponse<OpcionMatriz>> {
    return this.fuente()
      .catalogo({ pagina, busqueda: this.busqueda(), aplicacionId: this.aplicacionActiva() })
      .pipe(
        switchMap((respuesta) =>
          this.asignados
            .resolver(respuesta.results.map((opcion) => opcion.id))
            .pipe(map(() => respuesta)),
        ),
      );
  }

  private cargarAplicaciones(): void {
    this.catalogoService
      .aplicaciones()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (aplicaciones) => this.aplicaciones.set(aplicaciones),
        error: (err: unknown) => this.avisarLectura(err, 'catalogoError'),
      });
  }

  /** Las lecturas llevan el toast del interceptor; un 400 (filtro sin declarar) se avisa acá. */
  private avisarLectura(err: unknown, clave: 'loadError' | 'catalogoError'): void {
    if (!esErrorDeValidacion(err)) return;
    const dict = this.textos().toasts[clave];
    this.toast.error(dict.title, extractErrorMessage(err, dict.desc));
  }

  /**
   * `PATCH` de la fila. Optimista: se pinta el cambio y, si falla, la fila
   * vuelve a lo que tenía antes del clic.
   */
  private guardar(fila: FilaMatriz, cambios: AccionesFila): void {
    if (this.soloLectura() || this.estaPendiente(fila)) return;
    const dict = this.textos().toasts;
    const pintada = { ...fila, acciones: { ...fila.acciones, ...cambios } };
    this.lista.reemplazar(pintada);
    this.marcar(this.pendientes, fila.id, true);
    this.fuente()
      .actualizar(fila.id, cambios)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.marcar(this.pendientes, fila.id, false)),
      )
      .subscribe({
        // Lo que guardó el backend manda sobre lo pintado; se conservan las etiquetas.
        next: (guardada) =>
          this.lista.reemplazar({
            ...pintada,
            acciones: {
              ...pintada.acciones,
              ...extraerAcciones(guardada.acciones, this.acciones()),
            },
          }),
        error: (err: unknown) => {
          this.lista.reemplazar(fila);
          this.toast.error(dict.error.title, extractErrorMessage(err, dict.error.desc));
        },
      });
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
