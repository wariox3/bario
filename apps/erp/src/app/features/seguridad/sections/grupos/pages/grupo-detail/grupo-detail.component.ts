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
import { ActivatedRoute, Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { ButtonGroupModule } from 'primeng/buttongroup';
import { TabsModule } from 'primeng/tabs';
import { I18nService, TenantService } from '@reddoc/core';
import { BreadcrumbComponent, type BreadcrumbItem } from '@reddoc/feature-base';
import type { AppDict } from '@erp/i18n';
import { GrupoDocumentosPanelComponent } from '../../components/grupo-documentos-panel/grupo-documentos-panel.component';
import { GrupoModelosPanelComponent } from '../../components/grupo-modelos-panel/grupo-modelos-panel.component';
import { GrupoPermisosPanelComponent } from '../../components/grupo-permisos-panel/grupo-permisos-panel.component';
import type { GrupoSeguridad } from '../../grupo.model';
import { SEGURIDAD_GRUPOS_PATH } from '../../grupos.constants';
import { SeguridadGruposService } from '../../grupos.service';

/** Pestañas de la card, en orden; la primera es la de por defecto. */
const TABS = ['documentos', 'administradores', 'herramientas'] as const;
type TabGrupo = (typeof TABS)[number];

/** Nombres anteriores de las pestañas: los enlaces guardados siguen abriendo la suya. */
const TABS_ANTERIORES: Readonly<Record<string, TabGrupo>> = {
  documento: 'documentos',
  modelo: 'administradores',
  permiso: 'herramientas',
};

function esTabGrupo(tab: string): tab is TabGrupo {
  return (TABS as readonly string[]).includes(tab);
}

/**
 * Ficha de un grupo de seguridad: el nombre arriba y, debajo, una card con tres
 * pestañas — **Documentos** (`gen_seguridad_grupo_documento`), **Administradores**
 * (`gen_seguridad_grupo_modelo`) y **Herramientas** (`gen_seguridad_grupo_permiso`).
 * La pestaña activa vive en `?tab=`, igual que la ficha del usuario, para que
 * recargar o compartir la URL no la pierda.
 */
@Component({
  selector: 'app-seguridad-grupo-detail',
  standalone: true,
  imports: [
    BreadcrumbComponent,
    ButtonModule,
    ButtonGroupModule,
    TabsModule,
    GrupoDocumentosPanelComponent,
    GrupoModelosPanelComponent,
    GrupoPermisosPanelComponent,
  ],
  templateUrl: './grupo-detail.component.html',
  styleUrl: './grupo-detail.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SeguridadGrupoDetailComponent {
  private readonly service = inject(SeguridadGruposService);
  private readonly tenant = inject(TenantService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  private readonly i18n = inject<I18nService<AppDict>>(I18nService);

  protected readonly t = this.i18n.t;

  readonly id = input.required<string>();
  /** Pestaña activa (query-param `?tab=`); por defecto la primera. */
  readonly tab = input<string>();

  protected readonly activeTab = computed<TabGrupo>(() => {
    const pedida = this.tab() ?? '';
    const tab = TABS_ANTERIORES[pedida] ?? pedida;
    return esTabGrupo(tab) ? tab : TABS[0];
  });

  protected readonly grupo = signal<GrupoSeguridad | null>(null);
  protected readonly isLoading = signal(true);
  protected readonly notFound = signal(false);

  protected readonly breadcrumbItems = computed<readonly BreadcrumbItem[]>(() => {
    const slug = this.tenant.currentSlug();
    const grupo = this.grupo();
    const items: BreadcrumbItem[] = [
      { label: this.t().seguridad.title, routerLink: slug ? ['/t', slug, 'seguridad'] : undefined },
      {
        label: this.t().seguridad.menu.grupos,
        routerLink: slug ? ['/t', slug, ...SEGURIDAD_GRUPOS_PATH] : undefined,
      },
    ];
    if (grupo) items.push({ label: grupo.nombre });
    return items;
  });

  constructor() {
    effect(() => {
      const id = Number(this.id());
      untracked(() => this.load(id));
    });
  }

  protected onTabChange(value: string): void {
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { tab: value },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  protected onBack(): void {
    this.navigate();
  }

  protected onNew(): void {
    this.navigate('nuevo');
  }

  protected onEdit(): void {
    const grupo = this.grupo();
    if (grupo) this.navigate('editar', grupo.id);
  }

  private load(id: number): void {
    if (!Number.isFinite(id)) {
      this.isLoading.set(false);
      this.notFound.set(true);
      return;
    }
    this.isLoading.set(true);
    this.notFound.set(false);
    this.service
      .getById(id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (grupo) => {
          this.grupo.set(grupo);
          this.isLoading.set(false);
        },
        // 404/5xx ya los avisó el interceptor; aquí queda el estado vacío.
        error: () => {
          this.isLoading.set(false);
          this.notFound.set(true);
        },
      });
  }

  private navigate(...subPath: (string | number)[]): void {
    const slug = this.tenant.currentSlug();
    if (!slug) return;
    void this.router.navigate(['/t', slug, ...SEGURIDAD_GRUPOS_PATH, ...subPath]);
  }
}
