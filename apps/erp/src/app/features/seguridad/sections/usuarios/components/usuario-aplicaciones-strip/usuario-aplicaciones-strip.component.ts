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
import {
  I18nService,
  ToastService,
  extractErrorMessage,
  type Aplicacion,
  type UsuarioClienteAplicacion,
} from '@reddoc/core';
import { iconoDeGrupo } from '@reddoc/ui';
import type { AppDict } from '@erp/i18n';
import { esErrorDeValidacion } from '../../../grupos/grupos.utils';
import { SeguridadUsuariosService } from '../../usuarios.service';

/**
 * Franja **Aplicaciones** en la card del usuario
 * (`/seguridad/usuario-cliente-aplicacion/`, schema público, por membresía).
 *
 * Las aplicaciones deciden qué módulos ve en el menú y de cuáles recibe
 * pendientes; no dan permisos. Por eso viven en el encabezado, junto al rol, y
 * no en las pestañas de permisos: son pocas y fijas (`/contenedor/aplicacion/`),
 * así que van todas a la vista como fichas que se encienden de un toque.
 *
 * No reusa `lib-aplicaciones-selector` (el de invitar): aquél arma una selección
 * local para un formulario; esto guarda cada toque. Comparten el ícono por módulo.
 *
 * Optimista: la ficha cambia al instante, se bloquea mientras viaja y vuelve a
 * lo guardado si falla (avisa cualquier status). Dar = `POST`, quitar = `DELETE`.
 *
 * `soloLectura` para soporte: el backend rechaza tocar sus aplicaciones.
 * `administra` (propietario o administrador): ve todas igual; se avisa al lado.
 */
@Component({
  selector: 'app-usuario-aplicaciones-strip',
  standalone: true,
  templateUrl: './usuario-aplicaciones-strip.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UsuarioAplicacionesStripComponent {
  private readonly service = inject(SeguridadUsuariosService);
  private readonly toast = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly i18n = inject<I18nService<AppDict>>(I18nService);

  protected readonly t = this.i18n.t;
  protected readonly icono = iconoDeGrupo;

  /** `id` de la membresía (`usuario_cliente`), no el `usuario_id`. */
  readonly usuarioClienteId = input.required<number>();
  readonly soloLectura = input(false);
  readonly administra = input(false);

  protected readonly catalogo = signal<readonly Aplicacion[]>([]);
  /** Filas de la membresía por id de aplicación. */
  private readonly asignaciones = signal<ReadonlyMap<number, UsuarioClienteAplicacion>>(new Map());
  protected readonly isLoading = signal(true);
  /** Ids de aplicación con una petición en vuelo. */
  private readonly pendientes = signal<ReadonlySet<number>>(new Set());

  /** «4 de 8»: cuántas ve de las que hay. */
  protected readonly contador = computed(() =>
    this.t()
      .seguridad.usuarios.detalle.aplicaciones.contador.replace(
        '{n}',
        String(this.catalogo().filter((a) => this.asignaciones().has(a.id)).length),
      )
      .replace('{total}', String(this.catalogo().length)),
  );

  constructor() {
    effect(() => {
      const usuarioClienteId = this.usuarioClienteId();
      untracked(() => this.cargar(usuarioClienteId));
    });
  }

  protected tiene(aplicacion: Aplicacion): boolean {
    return this.asignaciones().has(aplicacion.id);
  }

  protected estaPendiente(aplicacion: Aplicacion): boolean {
    return this.pendientes().has(aplicacion.id);
  }

  protected toggle(aplicacion: Aplicacion): void {
    if (this.soloLectura() || this.estaPendiente(aplicacion)) return;
    const dict = this.t().seguridad.usuarios.detalle.aplicaciones.toasts.error;
    const fila = this.asignaciones().get(aplicacion.id);

    // Optimista: se pinta el destino y, si falla, vuelve a la fila que había.
    this.ponerFila(aplicacion.id, fila ? null : this.filaProvisional(aplicacion));
    this.marcarPendiente(aplicacion.id, true);

    this.operacion(aplicacion, fila)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.marcarPendiente(aplicacion.id, false)),
      )
      .subscribe({
        next: (guardada) => this.ponerFila(aplicacion.id, guardada),
        error: (err: unknown) => {
          this.ponerFila(aplicacion.id, fila ?? null);
          this.toast.error(dict.title, extractErrorMessage(err, dict.desc));
        },
      });
  }

  protected filaTitulo(aplicacion: Aplicacion): string {
    const dict = this.t().seguridad.usuarios.detalle.aplicaciones;
    return (this.tiene(aplicacion) ? dict.quitarHint : dict.darHint).replace(
      '{aplicacion}',
      aplicacion.nombre,
    );
  }

  /**
   * Ficha de aplicación: misma caja en los dos estados (no salta la fila); solo
   * cambia la tinta. Navy tenue = la tiene (el «tiene valor» del sistema);
   * filete fino y texto apagado = no la tiene.
   */
  protected fichaClass(dado: boolean): string {
    const base =
      'inline-flex h-7 items-center gap-1.5 rounded-md border px-2.5 text-[0.75rem] font-medium transition-colors enabled:cursor-pointer disabled:cursor-default ';
    if (dado) return base + 'border-transparent bg-[rgba(20,48,73,0.1)] text-brand-navy';
    return this.soloLectura()
      ? base + 'border-[rgba(20,48,73,0.1)] text-brand-muted'
      : base +
          'border-[rgba(20,48,73,0.12)] text-brand-muted enabled:hover:border-[rgba(20,48,73,0.35)] enabled:hover:text-brand-text';
  }

  // ── Interno ───────────────────────────────────────────────────────────────

  /** Catálogo y filas de la membresía en paralelo: la lista no se pinta a medias. */
  private cargar(usuarioClienteId: number): void {
    this.isLoading.set(true);
    forkJoin({
      catalogo: this.service.getAplicaciones(),
      filas: this.service.getAplicacionesMiembro(usuarioClienteId),
    })
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.isLoading.set(false)),
      )
      .subscribe({
        next: ({ catalogo, filas }) => {
          this.catalogo.set(catalogo);
          this.asignaciones.set(new Map(filas.map((f) => [f.aplicacion, f])));
        },
        error: (err: unknown) => {
          this.catalogo.set([]);
          this.asignaciones.set(new Map());
          // El resto de status ya lo avisó el interceptor.
          if (!esErrorDeValidacion(err)) return;
          const dict = this.t().seguridad.usuarios.detalle.aplicaciones.toasts.loadError;
          this.toast.error(dict.title, extractErrorMessage(err, dict.desc));
        },
      });
  }

  /** La petición que corresponde; emite la fila que queda (o `null` si se borró). */
  private operacion(
    aplicacion: Aplicacion,
    fila: UsuarioClienteAplicacion | undefined,
  ): Observable<UsuarioClienteAplicacion | null> {
    if (fila) return this.service.removeAplicacion(fila.id).pipe(map(() => null));
    return this.service.addAplicacion(this.usuarioClienteId(), aplicacion.id);
  }

  /** Fila que se pinta mientras viaja el alta; el `id` real llega con la respuesta. */
  private filaProvisional(aplicacion: Aplicacion): UsuarioClienteAplicacion {
    return {
      id: -aplicacion.id,
      usuario_cliente: this.usuarioClienteId(),
      aplicacion: aplicacion.id,
      aplicacion_nombre: aplicacion.nombre,
    };
  }

  private ponerFila(aplicacionId: number, fila: UsuarioClienteAplicacion | null): void {
    this.asignaciones.update((actual) => {
      const nuevo = new Map(actual);
      if (fila) nuevo.set(aplicacionId, fila);
      else nuevo.delete(aplicacionId);
      return nuevo;
    });
  }

  private marcarPendiente(aplicacionId: number, activo: boolean): void {
    this.pendientes.update((actual) => {
      const nuevo = new Set(actual);
      if (activo) nuevo.add(aplicacionId);
      else nuevo.delete(aplicacionId);
      return nuevo;
    });
  }
}
