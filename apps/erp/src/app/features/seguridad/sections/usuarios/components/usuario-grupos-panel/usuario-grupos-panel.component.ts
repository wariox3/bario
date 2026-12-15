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
import { PaginatorModule } from 'primeng/paginator';
import { Subject, debounceTime, finalize, map, switchMap, type Observable } from 'rxjs';
import {
  I18nService,
  TenantService,
  ToastService,
  extractErrorMessage,
  type PaginatedResponse,
} from '@reddoc/core';
import type { AppDict } from '@erp/i18n';
import type { GrupoSeguridad } from '../../../grupos/grupo.model';
import { SEGURIDAD_GRUPOS_PATH } from '../../../grupos/grupos.constants';
import { SeguridadGruposService } from '../../../grupos/grupos.service';
import { esErrorDeValidacion } from '../../../grupos/grupos.utils';
import { Asignados } from '../../../../shared/pagina-remota/asignados';
import { PaginaRemota } from '../../../../shared/pagina-remota/pagina-remota';
import type { UsuarioGrupo } from '../../usuario-seguridad.model';
import { UsuarioSeguridadService } from '../../usuario-seguridad.service';

/**
 * Pestaña **Grupos** de la ficha del usuario (`gen_seguridad_usuario_grupo`).
 *
 * Muestra **solo los grupos que tiene**; los de la empresa se eligen en un
 * modal (el mismo picker que la pestaña Modelos del grupo: buscador, «Agregar»
 * por fila y «Agregado» en lo que ya tiene). Las dos listas las pagina el
 * backend; la del modal se pide en cada apertura, por si se crearon grupos.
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
  imports: [ButtonModule, DialogModule, PaginatorModule, RouterLink],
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
  protected readonly lista = new PaginaRemota<UsuarioGrupo>(
    (pagina) => this.service.gruposDelUsuario(this.usuarioId(), pagina),
    (err) => this.avisarLectura(err),
  );
  /** Filas que se están quitando (id de fila). */
  private readonly quitando = signal<ReadonlySet<number>>(new Set());

  // ── Picker ────────────────────────────────────────────────────────────────

  protected readonly pickerAbierto = signal(false);
  protected readonly catalogo = new PaginaRemota<GrupoSeguridad>(
    (pagina) => this.pedirCatalogo(pagina),
    (err) => this.avisarLectura(err),
  );
  protected readonly busqueda = signal('');
  private readonly buscar$ = new Subject<void>();
  /** Grupos que se están agregando (id de grupo, no de fila). */
  private readonly agregando = signal<ReadonlySet<number>>(new Set());
  /** Los grupos que ya tiene: en el modal salen como agregados. */
  private readonly asignados = new Asignados<UsuarioGrupo>(
    (fila) => fila.grupo,
    (grupos) => this.filasDe(grupos),
  );
  private readonly buscador = viewChild<ElementRef<HTMLInputElement>>('buscador');

  /** Con pocos grupos el buscador sobra: se ven todos de una. */
  protected readonly conBuscador = computed(
    () => this.busqueda() !== '' || this.catalogo.total() > 6,
  );

  /** Ruta base de Seguridad → Grupos en el tenant activo (`null` sin tenant). */
  protected readonly gruposLink = computed(() => {
    const slug = this.tenant.currentSlug();
    return slug ? ['', 't', slug, ...SEGURIDAD_GRUPOS_PATH].join('/') : null;
  });

  protected readonly countLabel = computed(() => {
    const dict = this.t().seguridad.usuarios.detalle.grupos.count;
    const n = this.lista.total();
    return (n === 1 ? dict.one : dict.other).replace('{n}', String(n));
  });

  constructor() {
    effect(() => {
      this.usuarioId();
      untracked(() => this.lista.reiniciar());
    });
    this.buscar$
      .pipe(debounceTime(300), takeUntilDestroyed())
      .subscribe(() => this.catalogo.cargar(0));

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
        next: () => this.lista.quitar(fila.id),
        error: (err: unknown) => this.toast.error(dict.title, extractErrorMessage(err, dict.desc)),
      });
  }

  // ── Picker ────────────────────────────────────────────────────────────────

  protected abrirPicker(): void {
    this.busqueda.set('');
    this.pickerAbierto.set(true);
    this.asignados.reiniciar(this.lista.completa() ? this.lista.filas() : null);
    this.catalogo.reiniciar();
  }

  protected onBusquedaInput(event: Event): void {
    this.busqueda.set((event.target as HTMLInputElement).value);
    this.buscar$.next();
  }

  protected yaAgregado(grupo: GrupoSeguridad): boolean {
    return this.asignados.de(grupo.id) !== undefined;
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
        next: (fila) => {
          this.asignados.agregar(fila);
          // Se recarga en vez de pintarla: su lugar lo decide el orden del backend.
          this.lista.cargar();
        },
        error: (err: unknown) => this.toast.error(dict.title, extractErrorMessage(err, dict.desc)),
      });
  }

  // ── Interno ───────────────────────────────────────────────────────────────

  /** Una página de los grupos de la empresa; llega cuando ya se sabe cuáles tiene. */
  private pedirCatalogo(pagina: number): Observable<PaginatedResponse<GrupoSeguridad>> {
    const termino = this.busqueda().trim();
    return this.grupos
      .list({
        filters: termino ? [{ field: 'nombre', operator: 'contains', value: termino }] : [],
        sort: [{ field: 'nombre', direction: 'asc' }],
        page: pagina,
      })
      .pipe(
        switchMap((respuesta) =>
          this.asignados
            .resolver(respuesta.results.map((grupo) => grupo.id))
            .pipe(map(() => respuesta)),
        ),
      );
  }

  private filasDe(grupos: readonly number[]): Observable<readonly UsuarioGrupo[]> {
    return this.service
      .gruposDelUsuario(this.usuarioId(), 0, [{ field: 'grupo_id', operator: 'in', value: grupos }])
      .pipe(map((respuesta) => respuesta.results));
  }

  /** Las lecturas llevan el toast del interceptor; un 400 (filtro sin declarar) se avisa acá. */
  private avisarLectura(err: unknown): void {
    if (!esErrorDeValidacion(err)) return;
    const dict = this.t().seguridad.usuarios.detalle.grupos.toasts.loadError;
    this.toast.error(dict.title, extractErrorMessage(err, dict.desc));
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
