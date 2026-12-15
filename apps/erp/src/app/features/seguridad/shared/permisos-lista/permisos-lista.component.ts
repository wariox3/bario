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
import { PaginatorModule } from 'primeng/paginator';
import { Subject, debounceTime, finalize, map, of, switchMap, tap, type Observable } from 'rxjs';
import {
  LIST_PAGE_SIZE,
  ToastService,
  extractErrorMessage,
  type PaginatedResponse,
} from '@reddoc/core';
import type { PermisosListaDict } from '@erp/i18n';
import {
  TIPOS_PERMISO,
  type AplicacionOpcion,
  type PermisoCatalogo,
  type PermisoFila,
  type TipoPermiso,
} from '../../sections/grupos/grupo.model';
import { SeguridadGruposService } from '../../sections/grupos/grupos.service';
import {
  agruparPermisos,
  esErrorDeValidacion,
  filtrarPermisos,
} from '../../sections/grupos/grupos.utils';
import { Asignados } from '../pagina-remota/asignados';
import { PaginaRemota } from '../pagina-remota/pagina-remota';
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
 * La lista la pagina el backend. El catálogo del modal llega completo en una
 * petición (`configuracion/`: es fijo y corto), así que se filtra y se pagina acá;
 * solo se consulta cuáles de la página visible ya tiene, y una vez por permiso.
 *
 * Los filtros del modal son controles distintos porque son ejes distintos: el tipo
 * es un set fijo de cinco (segmentado, con su cantidad) y va primero porque es lo
 * que más separa; la app, pills, acotadas al tipo elegido.
 *
 * Agregar = `POST` (o `PATCH permitir: true` si la fila ya existía en `false`,
 * como puede venir sembrada); quitar = `DELETE`. Un `false` no quita nada (los
 * permisos se suman), así que borrar la fila deja los datos más limpios que
 * guardarla en `false`.
 *
 * `soloLectura` (soporte): la lista se ve pero no se toca.
 */
@Component({
  selector: 'app-permisos-lista',
  standalone: true,
  imports: [ButtonModule, DialogModule, PaginatorModule],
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

  /** Lo que tiene, de a una página y en el orden del backend. */
  protected readonly lista = new PaginaRemota<PermisoFila>(
    (pagina) => this.fuente().listar(pagina),
    (err) => this.avisarLectura(err),
  );
  /** Ids de permiso con una petición en vuelo (al agregar o al quitar). */
  private readonly pendientes = signal<ReadonlySet<number>>(new Set());

  protected readonly bandas = computed(() => agruparPermisos(this.lista.filas()));

  protected readonly countLabel = computed(() => {
    const count = this.textos().count;
    const n = this.lista.total();
    return (n === 1 ? count.one : count.other).replace('{n}', String(n));
  });

  // ── Picker ────────────────────────────────────────────────────────────────

  protected readonly pickerAbierto = signal(false);
  /** El catálogo completo; `null` hasta la primera apertura del modal. */
  private readonly permisos = signal<readonly PermisoCatalogo[] | null>(null);
  /** La página visible del catálogo ya filtrado. */
  protected readonly catalogo = new PaginaRemota<PermisoCatalogo>(
    (pagina) => this.pedirCatalogo(pagina),
    (err) => this.avisarLectura(err),
  );
  protected readonly busqueda = signal('');
  private readonly buscar$ = new Subject<void>();
  protected readonly aplicacionActiva = signal<number | null>(null);
  protected readonly tipoActivo = signal<TipoPermiso | null>(null);
  /** Las filas que ya existen para el dueño, también las que están en `false`. */
  private readonly asignados = new Asignados<PermisoFila>(
    (fila) => fila.permiso,
    (permisos) => this.fuente().asignadas(permisos),
  );

  /** El backend aún no ha sembrado el catálogo. */
  protected readonly sinCatalogo = computed(() => this.permisos()?.length === 0);

  protected readonly totalPermisos = computed(() => this.permisos()?.length ?? 0);

  /** Tipos que tiene el catálogo, en el orden de siempre y con su cantidad. */
  protected readonly tipos = computed(() =>
    TIPOS_PERMISO.map((tipo) => ({
      tipo,
      n: (this.permisos() ?? []).filter((permiso) => permiso.tipo === tipo).length,
    })).filter(({ n }) => n > 0),
  );

  /** Aplicaciones con permisos del tipo elegido. */
  protected readonly aplicaciones = computed<readonly AplicacionOpcion[]>(() => {
    const tipo = this.tipoActivo();
    const nombres = new Map<number, string>();
    for (const permiso of this.permisos() ?? [])
      if (tipo === null || permiso.tipo === tipo)
        nombres.set(permiso.aplicacion, permiso.aplicacion_nombre);
    return [...nombres].map(([id, nombre]) => ({ id, nombre }));
  });

  constructor() {
    effect(() => {
      this.fuente();
      untracked(() => this.lista.reiniciar());
    });
    this.buscar$
      .pipe(debounceTime(300), takeUntilDestroyed())
      .subscribe(() => this.catalogo.cargar(0));
  }

  protected tipoLabel(tipo: TipoPermiso): string {
    return this.textos().tipos[tipo];
  }

  /** `permisoId` es el id del permiso, no el de la fila. */
  protected estaPendiente(permisoId: number): boolean {
    return this.pendientes().has(permisoId);
  }

  protected quitarLabel(fila: PermisoFila): string {
    return this.textos().quitarPermiso.replace('{permiso}', fila.permiso_nombre);
  }

  protected quitar(fila: PermisoFila): void {
    if (this.soloLectura() || this.estaPendiente(fila.permiso)) return;
    const dict = this.textos().toasts;
    this.ejecutar(fila.permiso, this.fuente().quitar(fila.id), () => {
      this.lista.quitar(fila.id);
      this.toast.success(
        dict.quitado.title,
        dict.quitado.desc.replace('{permiso}', fila.permiso_nombre),
      );
    });
  }

  // ── Picker ────────────────────────────────────────────────────────────────

  protected abrirPicker(): void {
    this.busqueda.set('');
    this.aplicacionActiva.set(null);
    this.tipoActivo.set(null);
    this.pickerAbierto.set(true);
    // Sin lo de la lista: solo trae los `permitir: true` y acá importan también los `false`.
    this.asignados.reiniciar();
    this.catalogo.reiniciar();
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

  /** Si la app elegida no tiene nada de ese tipo, vuelve a todas. */
  protected seleccionarTipo(tipo: TipoPermiso | null): void {
    if (tipo === this.tipoActivo()) return;
    this.tipoActivo.set(tipo);
    const activa = this.aplicacionActiva();
    if (!this.aplicaciones().some(({ id }) => id === activa)) this.aplicacionActiva.set(null);
    this.catalogo.cargar(0);
  }

  protected segmentoClass(activo: boolean): string {
    const base =
      'inline-flex shrink-0 items-center justify-center gap-1.5 rounded-md px-3 py-1 text-[0.78rem] font-medium whitespace-nowrap transition-colors ';
    return activo
      ? base + 'bg-[rgba(20,48,73,0.08)] text-brand-navy'
      : base + 'text-brand-muted hover:bg-[rgba(20,48,73,0.04)] hover:text-brand-text';
  }

  protected yaAgregado(permiso: PermisoCatalogo): boolean {
    return this.asignados.de(permiso.id)?.permitir === true;
  }

  protected agregar(permiso: PermisoCatalogo): void {
    if (this.soloLectura() || this.yaAgregado(permiso) || this.estaPendiente(permiso.id)) return;
    const dict = this.textos().toasts;
    // Una fila sembrada en `false` se reactiva; si no hay fila, se crea.
    const fila = this.asignados.de(permiso.id);
    const peticion = fila ? this.fuente().actualizar(fila.id, true) : this.fuente().dar(permiso.id);
    this.ejecutar(permiso.id, peticion, (guardada) => {
      this.asignados.agregar(guardada);
      // Se recarga en vez de pintarla: su lugar lo decide el orden del backend.
      this.lista.cargar();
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

  /** Una página del catálogo filtrado; llega cuando ya se sabe cuáles de ella tiene. */
  private pedirCatalogo(pagina: number): Observable<PaginatedResponse<PermisoCatalogo>> {
    return this.todosLosPermisos().pipe(
      switchMap((todos) => {
        const filtrados = filtrarPermisos(todos, {
          busqueda: this.busqueda(),
          tipo: this.tipoActivo(),
          aplicacionId: this.aplicacionActiva(),
        });
        const desde = pagina * LIST_PAGE_SIZE;
        const visibles = filtrados.slice(desde, desde + LIST_PAGE_SIZE);
        return this.asignados
          .resolver(visibles.map((permiso) => permiso.id))
          .pipe(
            map(() => ({ count: filtrados.length, next: null, previous: null, results: visibles })),
          );
      }),
    );
  }

  /** Se pide una sola vez: el catálogo es el mismo para todos y no cambia. */
  private todosLosPermisos(): Observable<readonly PermisoCatalogo[]> {
    const permisos = this.permisos();
    if (permisos) return of(permisos);
    return this.catalogoService
      .catalogoPermisos()
      .pipe(tap((catalogo) => this.permisos.set(catalogo)));
  }

  /** Las lecturas llevan el toast del interceptor; un 400 (filtro sin declarar) se avisa acá. */
  private avisarLectura(err: unknown): void {
    if (!esErrorDeValidacion(err)) return;
    const dict = this.textos().toasts.loadError;
    this.toast.error(dict.title, extractErrorMessage(err, dict.desc));
  }

  /**
   * Corre la escritura bloqueando el permiso hasta que responda. Las escrituras
   * van con `errorToast: false` (ver `PermisosFuente`): acá se avisa todo status.
   */
  private ejecutar<T>(
    permisoId: number,
    peticion: Observable<T>,
    alGuardar: (respuesta: T) => void,
  ): void {
    const dict = this.textos().toasts.error;
    this.marcar(this.pendientes, permisoId, true);
    peticion
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.marcar(this.pendientes, permisoId, false)),
      )
      .subscribe({
        next: alGuardar,
        error: (err: unknown) => this.toast.error(dict.title, extractErrorMessage(err, dict.desc)),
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
