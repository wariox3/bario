import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { TabsModule } from 'primeng/tabs';
import { filter, map } from 'rxjs';
import { I18nService, TenantService } from '@reddoc/core';
import { BreadcrumbComponent, type BreadcrumbItem } from '@reddoc/feature-base';
import { ActiveModuleStore, currentModuleId, resolveModuleName } from '@erp/core/erp-modules';
import type { AppDict } from '@erp/i18n';
import { RECEPCION_TAB, RECEPCION_TABS, type RecepcionTab } from '../../recepcion.constants';

/**
 * **Recepción** (Compra › Utilidad): Documentos y Correos en un solo recuadro,
 * con las pestañas como cabecera.
 *
 * No usa `<lib-list-shell>` porque las pestañas encabezan el recuadro: copia su
 * chrome (migas, título suelto y un recuadro) y cada pestaña trae su botonera
 * como banda y su tabla. Las pestañas son rutas hijas: la activa sale de la URL
 * y cambiar de pestaña navega, así el `?correo=` con que Correos abre Documentos
 * llega a la pestaña como cualquier enlace.
 */
@Component({
  selector: 'app-recepcion',
  standalone: true,
  imports: [RouterOutlet, TabsModule, BreadcrumbComponent],
  templateUrl: './recepcion.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  // Mismo encaje que `lib-list-shell`: llena el alto y solo la tabla scrollea.
  host: { class: 'flex min-h-0 flex-1 flex-col gap-3 overflow-hidden' },
})
export class RecepcionComponent {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly tenant = inject(TenantService);
  private readonly activeModule = inject(ActiveModuleStore);
  protected readonly t = inject<I18nService<AppDict>>(I18nService).t;

  protected readonly tabs = RECEPCION_TABS;

  /** Pestaña de la ruta hija activa; sin hija (antes de redirigir), Documentos. */
  protected readonly tab = toSignal(
    this.router.events.pipe(
      filter((e) => e instanceof NavigationEnd),
      map(() => this.tabActiva()),
    ),
    { initialValue: this.tabActiva() },
  );

  protected readonly etiquetas = computed<Record<RecepcionTab, string>>(() => ({
    documentos: this.t().entities.documentoRecibido.name,
    correos: this.t().entities.correoRecibido.name,
  }));

  protected readonly breadcrumbItems = computed<readonly BreadcrumbItem[]>(() => {
    const slug = this.tenant.currentSlug();
    return [
      {
        label: resolveModuleName(this.activeModule, this.t()),
        routerLink: slug ? ['/t', slug, currentModuleId(this.activeModule)] : undefined,
      },
      { label: this.t().entities.recepcion.name },
    ];
  });

  protected onTabChange(tab: string | number | undefined): void {
    const destino = RECEPCION_TABS.find((t) => t === tab);
    if (!destino || destino === this.tab()) return;
    void this.router.navigate([destino], { relativeTo: this.route });
  }

  /**
   * Lee la hija del snapshot del padre, no `route.firstChild.snapshot`: el
   * componente se construye mientras el router activa la hija, y en ese momento
   * el `ActivatedRoute` hijo todavía no tiene snapshot. El árbol de snapshots ya
   * está completo desde antes de activar.
   */
  private tabActiva(): RecepcionTab {
    const path = this.route.snapshot.firstChild?.url[0]?.path;
    return RECEPCION_TABS.find((tab) => tab === path) ?? RECEPCION_TAB.documentos;
  }
}
