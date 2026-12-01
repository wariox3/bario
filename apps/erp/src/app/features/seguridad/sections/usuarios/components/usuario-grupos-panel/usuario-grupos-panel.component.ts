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
  viewChild,
  type ElementRef,
  type WritableSignal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { finalize } from 'rxjs';
import { I18nService, TenantService, ToastService, extractErrorMessage } from '@reddoc/core';
import type { AppDict } from '@erp/i18n';
import type { GrupoSeguridad } from '../../../grupos/grupo.model';
import { SEGURIDAD_GRUPOS_PATH } from '../../../grupos/grupos.constants';
import { SeguridadGruposService } from '../../../grupos/grupos.service';
import { esErrorDeValidacion, normalizarBusqueda } from '../../../grupos/grupos.utils';
import type { UsuarioGrupo } from '../../usuario-seguridad.model';
import { UsuarioSeguridadService } from '../../usuario-seguridad.service';

/**
 * Pestaña **Grupos** de la ficha del usuario (`gen_seguridad_usuario_grupo`).
 *
 * Muestra **solo los grupos que tiene**; los de la empresa se eligen en un
 * modal (el mismo picker que la pestaña Modelos del grupo: buscador, «Agregar»
 * por fila y «Agregado» en lo que ya tiene). El catálogo se pide al abrir el
 * modal, cada vez, por si se crearon grupos desde la última.
 *
 * Agregar = `POST`; quitar = `DELETE` con la papelera de la fila (no hay PUT:
 * la fila es solo el par usuario–grupo). Cada petición bloquea su fila hasta
 * responder; el panel avisa cualquier error.
 *
 * `soloLectura` para soporte: el backend rechaza tocar sus permisos.
 */
@Component({
  selector: 'app-usuario-grupos-panel',
  standalone: true,
  imports: [ButtonModule, DialogModule, RouterLink],
  templateUrl: './usuario-grupos-panel.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UsuarioGruposPanelComponent {
  private readonly grupos = inject(SeguridadGruposService);
  private readonly service = inject(UsuarioSeguridadService);
  private readonly tenant = inject(TenantService);
  private readonly toast = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly i18n = inject<I18nService<AppDict>>(I18nService);

  protected readonly t = this.i18n.t;

  /** Id de `SegUsuario` (el `usuario_id` de la membresía, no su `id`). */
  readonly usuarioId = input.required<number>();
  readonly soloLectura = input(false);

  /** Grupos del usuario, por nombre. */
  protected readonly filas = signal<readonly UsuarioGrupo[]>([]);
  protected readonly isLoading = signal(true);
  /** Filas que se están quitando (id de fila). */
  private readonly quitando = signal<ReadonlySet<number>>(new Set());

  // ── Picker ────────────────────────────────────────────────────────────────

  protected readonly pickerAbierto = signal(false);
  protected readonly catalogo = signal<readonly GrupoSeguridad[]>([]);
  protected readonly isLoadingCatalogo = signal(false);
  protected readonly busqueda = signal('');
  /** Grupos que se están agregando (id de grupo, no de fila). */
  private readonly agregando = signal<ReadonlySet<number>>(new Set());
  /**
   * Los que ya tenía al abrir el modal: van al final. Se fija al abrir y no con
   * cada alta, para que la fila recién agregada no salte de debajo del cursor.
   */
  private readonly tenidosAlAbrir = signal<ReadonlySet<number>>(new Set());
  private readonly buscador = viewChild<ElementRef<HTMLInputElement>>('buscador');

  /** Con pocos grupos el buscador sobra: se ven todos de una. */
  protected readonly conBuscador = computed(() => this.catalogo().length > 6);

  /** Lo que falta primero y lo que ya tenía al final, cada parte por nombre. */
  protected readonly opciones = computed<readonly GrupoSeguridad[]>(() => {
    const termino = normalizarBusqueda(this.busqueda().trim());
    const tenidos = this.tenidosAlAbrir();
    const visibles = termino
      ? this.catalogo().filter((g) => normalizarBusqueda(g.nombre).includes(termino))
      : this.catalogo();
    return [
      ...visibles.filter((g) => !tenidos.has(g.id)),
      ...visibles.filter((g) => tenidos.has(g.id)),
    ];
  });

  /** Ruta base de Seguridad → Grupos en el tenant activo (`null` sin tenant). */
  protected readonly gruposLink = computed(() => {
    const slug = this.tenant.currentSlug();
    return slug ? ['', 't', slug, ...SEGURIDAD_GRUPOS_PATH].join('/') : null;
  });

  protected readonly countLabel = computed(() => {
    const dict = this.t().seguridad.usuarios.detalle.grupos.count;
    const n = this.filas().length;
    return (n === 1 ? dict.one : dict.other).replace('{n}', String(n));
  });

  constructor() {
    effect(() => {
      const usuarioId = this.usuarioId();
      untracked(() => this.cargar(usuarioId));
    });

    // El buscador aparece cuando llega el catálogo (y solo si hay muchos grupos):
    // al aparecer se lleva el foco, así se escribe sin un clic de más.
    effect(() => {
      this.buscador()?.nativeElement.focus();
    });
  }

  protected estaQuitando(fila: UsuarioGrupo): boolean {
    return this.quitando().has(fila.id);
  }

  protected quitarLabel(fila: UsuarioGrupo): string {
    return this.t().seguridad.usuarios.detalle.grupos.quitar.replace(
      '{grupo}',
      fila.grupo_nombre ?? '',
    );
  }

  protected quitar(fila: UsuarioGrupo): void {
    if (this.soloLectura() || this.estaQuitando(fila)) return;
    const dict = this.t().seguridad.usuarios.detalle.grupos.toasts.error;
    this.marcar(this.quitando, fila.id, true);
    this.service
      .quitarGrupo(fila.id)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.marcar(this.quitando, fila.id, false)),
      )
      .subscribe({
        next: () => this.filas.update((filas) => filas.filter((f) => f.id !== fila.id)),
        error: (err: unknown) => this.toast.error(dict.title, extractErrorMessage(err, dict.desc)),
      });
  }

  // ── Picker ────────────────────────────────────────────────────────────────

  protected abrirPicker(): void {
    this.busqueda.set('');
    this.tenidosAlAbrir.set(new Set(this.filas().map((f) => f.grupo)));
    this.pickerAbierto.set(true);
    this.cargarCatalogo();
  }

  protected onBusquedaInput(event: Event): void {
    this.busqueda.set((event.target as HTMLInputElement).value);
  }

  protected yaAgregado(grupo: GrupoSeguridad): boolean {
    return this.filas().some((f) => f.grupo === grupo.id);
  }

  protected estaAgregando(grupo: GrupoSeguridad): boolean {
    return this.agregando().has(grupo.id);
  }

  protected agregar(grupo: GrupoSeguridad): void {
    if (this.yaAgregado(grupo) || this.estaAgregando(grupo)) return;
    const dict = this.t().seguridad.usuarios.detalle.grupos.toasts.error;
    this.marcar(this.agregando, grupo.id, true);
    this.service
      .asignarGrupo({ usuario_id: this.usuarioId(), grupo: grupo.id })
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.marcar(this.agregando, grupo.id, false)),
      )
      .subscribe({
        next: (fila) => this.filas.update((filas) => ordenar([...filas, fila])),
        error: (err: unknown) => this.toast.error(dict.title, extractErrorMessage(err, dict.desc)),
      });
  }

  // ── Interno ───────────────────────────────────────────────────────────────

  private cargar(usuarioId: number): void {
    this.isLoading.set(true);
    this.service
      .gruposDelUsuario(usuarioId)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.isLoading.set(false)),
      )
      .subscribe({
        next: (filas) => this.filas.set(ordenar(filas)),
        error: (err: unknown) => {
          this.filas.set([]);
          // El resto de status ya lo avisó el interceptor.
          if (!esErrorDeValidacion(err)) return;
          const dict = this.t().seguridad.usuarios.detalle.grupos.toasts.loadError;
          this.toast.error(dict.title, extractErrorMessage(err, dict.desc));
        },
      });
  }

  /** Cada apertura pide el catálogo de nuevo: pudieron crearse grupos desde la última. */
  private cargarCatalogo(): void {
    this.isLoadingCatalogo.set(true);
    this.grupos
      .todos()
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.isLoadingCatalogo.set(false)),
      )
      .subscribe({
        next: (catalogo) => this.catalogo.set(catalogo),
        error: (err: unknown) => {
          this.catalogo.set([]);
          if (!esErrorDeValidacion(err)) return;
          const dict = this.t().seguridad.usuarios.detalle.grupos.toasts.loadError;
          this.toast.error(dict.title, extractErrorMessage(err, dict.desc));
        },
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

/** Por nombre, igual que el catálogo del picker. */
function ordenar(filas: readonly UsuarioGrupo[]): readonly UsuarioGrupo[] {
  return [...filas].sort((a, b) => (a.grupo_nombre ?? '').localeCompare(b.grupo_nombre ?? ''));
}
