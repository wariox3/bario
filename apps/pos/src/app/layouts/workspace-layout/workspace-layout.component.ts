import { Component, DestroyRef, computed, effect, inject, signal, untracked } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter, map } from 'rxjs';
import { NgTemplateOutlet } from '@angular/common';
import { DrawerModule } from 'primeng/drawer';
import { TooltipModule } from 'primeng/tooltip';
import { ForbiddenPageStore, I18nService, TenantService } from '@reddoc/core';
import { AccessDeniedComponent, AppSwitcherComponent, SoporteComponent } from '@reddoc/ui';
import type { AppDict } from '@pos/i18n';
import { PestanaUnicaService } from '../../core/pestana/pestana-unica.service';
import { PosStorageService } from '../../core/storage/pos-storage.service';
import { UserMenuComponent } from '../../shared/user-menu/user-menu.component';
import { TurnoChipComponent } from '../../features/turno/components/turno-chip/turno-chip.component';
import { TurnoActualStore } from '../../features/turno/turno-actual.store';
import { ConfiguracionCajaStore } from '../../features/configuracion/configuracion-caja.store';
import { TenantBadgeComponent } from '../tenant-badge/tenant-badge.component';
import {
  WORKSPACE_MENU,
  type PosNavAcordeon,
  type PosNavHoja,
  type PosSeccionKey,
} from './workspace-menu';

/**
 * Layout del workspace de un tenant en el POS: header con la empresa activa,
 * sidebar con las secciones de la caja y el `router-outlet`.
 *
 * Mismo esqueleto que el workspace de turnos (header, sidebar fijo, drawer en
 * móvil) y el mismo menú que el ERP: ítems sueltos y acordeones, de a uno
 * abierto, que se abren solos al navegar a una de sus hojas (ver
 * `WORKSPACE_MENU`). El POS no tiene módulos.
 *
 * El sidebar se **colapsa** a una franja de íconos para darle ancho a la caja:
 *  - En **Caja** arranca colapsado cada vez que se entra; expandirlo ahí vale
 *    solo mientras se está en la caja.
 *  - En las demás secciones manda la preferencia de la persona, recordada en
 *    el dispositivo.
 *  - Colapsado, un acordeón es solo su ícono: tocarlo expande el sidebar con
 *    ese acordeón abierto.
 *
 * Además reserva la caja de la empresa para esta pestaña (`PestanaUnicaService`):
 * si otra pestaña ya la tiene, en lugar de las secciones muestra un aviso, y la
 * toma sola cuando la otra se cierra.
 */
@Component({
  selector: 'app-workspace-layout',
  standalone: true,
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    NgTemplateOutlet,
    DrawerModule,
    TooltipModule,
    UserMenuComponent,
    AppSwitcherComponent,
    SoporteComponent,
    TenantBadgeComponent,
    TurnoChipComponent,
    AccessDeniedComponent,
  ],
  templateUrl: './workspace-layout.component.html',
  styleUrl: './workspace-layout.component.scss',
})
export class WorkspaceLayoutComponent {
  private readonly i18n = inject<I18nService<AppDict>>(I18nService);
  private readonly tenant = inject(TenantService);
  private readonly router = inject(Router);
  private readonly storage = inject(PosStorageService);
  private readonly pestana = inject(PestanaUnicaService);

  protected readonly t = this.i18n.t;
  protected readonly menu = WORKSPACE_MENU;
  /** Con turno abierto, «Turno» lleva un punto verde en el sidebar. */
  protected readonly conTurno = inject(TurnoActualStore).abierto;
  /**
   * Crearlo al entrar a la empresa pide ya el tipo de documento y la configuración
   * del usuario: Vender no avisa en vano y abrir turno propone la caja aunque se
   * entre directo a Turno.
   */
  private readonly configuracionCaja = inject(ConfiguracionCajaStore);
  protected readonly drawerVisible = signal(false);
  protected readonly estadoPestana = this.pestana.estado;

  /** La ruta actual es la pantalla de venta. */
  private readonly enVender = toSignal(
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      map((e) => esVender(e.urlAfterRedirects)),
    ),
    { initialValue: esVender(this.router.url) },
  );

  /**
   * URL actual como signal: `router.isActive` no es reactivo y el acordeón de
   * la hoja activa tiene que abrirse venga de donde venga la navegación.
   */
  private readonly urlActual = toSignal(
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      map((e) => e.urlAfterRedirects),
    ),
    { initialValue: this.router.url },
  );

  /** El único acordeón abierto, o `null` si están todos cerrados. */
  private readonly acordeonAbierto = signal<PosSeccionKey | null>(null);

  /** Preferencia de la persona fuera de la pantalla de venta, recordada en el dispositivo. */
  private readonly preferenciaColapsado = signal(
    this.storage.leer(CLAVE_SIDEBAR, esBooleano) ?? false,
  );

  /** En la pantalla de venta: la persona lo expandió en esta visita. Se reinicia al volver a entrar. */
  private readonly expandidoEnVender = signal(false);

  private readonly forbiddenPage = inject(ForbiddenPageStore);

  /**
   * Motivo del 403 que dejó la pantalla sin contenido, o `null`. Vender no se
   * bloquea: es la pantalla principal y avisa por su cuenta lo que le falta.
   */
  protected readonly motivoBloqueo = computed(() =>
    this.enVender() ? null : this.forbiddenPage.message(),
  );

  protected readonly inicio = computed(() => ['/t', this.tenant.currentSlug() ?? '', 'vender']);

  protected readonly colapsado = computed(() =>
    this.enVender() ? !this.expandidoEnVender() : this.preferenciaColapsado(),
  );

  constructor() {
    effect(() => {
      const slug = this.tenant.currentSlug();
      if (slug) this.pestana.reclamar(slug);
    });
    inject(DestroyRef).onDestroy(() => this.pestana.soltar());

    // Entrar a vender siempre abre con el sidebar colapsado.
    this.router.events
      .pipe(
        filter((e): e is NavigationEnd => e instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe((e) => {
        if (esVender(e.urlAfterRedirects)) this.expandidoEnVender.set(false);
      });

    // Al navegar a una hoja se abre su acordeón. Fuera de los acordeones (vender,
    // configuración) se respeta el que la persona tenga abierto.
    effect(() => {
      this.urlActual();
      const activo = untracked(() =>
        this.menu.find(
          (e): e is PosNavAcordeon => e.kind === 'accordion' && this.contieneActiva(e),
        ),
      );
      if (activo) this.acordeonAbierto.set(activo.labelKey);
    });
  }

  protected estaAbierto(acordeon: PosNavAcordeon): boolean {
    return this.acordeonAbierto() === acordeon.labelKey;
  }

  /**
   * Abre el acordeón y cierra el que estuviera abierto; re-click lo cierra.
   * Con el sidebar colapsado lo expande primero: ahí las hojas no se ven.
   */
  protected alternarAcordeon(acordeon: PosNavAcordeon, rail: boolean): void {
    if (rail) {
      this.alternarSidebar();
      this.acordeonAbierto.set(acordeon.labelKey);
      return;
    }
    this.acordeonAbierto.update((abierto) =>
      abierto === acordeon.labelKey ? null : acordeon.labelKey,
    );
  }

  /** La ruta actual es una de las hojas del acordeón. */
  protected contieneActiva(acordeon: PosNavAcordeon): boolean {
    this.urlActual();
    return acordeon.items.some((hoja) => this.hojaActiva(hoja));
  }

  protected hojaActiva(hoja: PosNavHoja): boolean {
    this.urlActual();
    return this.router.isActive(this.itemPath(hoja), {
      paths: 'subset',
      queryParams: 'ignored',
      matrixParams: 'ignored',
      fragment: 'ignored',
    });
  }

  /** Con turno abierto, el acordeón cerrado que contiene «Turno» también lleva el punto. */
  protected acordeonConTurno(acordeon: PosNavAcordeon): boolean {
    return this.conTurno() && acordeon.items.some((hoja) => hoja.labelKey === 'turno');
  }

  protected alternarSidebar(): void {
    if (this.enVender()) {
      this.expandidoEnVender.update((v) => !v);
      return;
    }
    const siguiente = !this.preferenciaColapsado();
    this.preferenciaColapsado.set(siguiente);
    this.storage.escribir(CLAVE_SIDEBAR, siguiente);
  }

  protected toggleDrawer(): void {
    this.drawerVisible.update((v) => !v);
  }

  /** Path absoluto del item: cuelga directo de `/t/<slug>/`. Sin slug, de la raíz. */
  protected itemPath(item: { readonly path: string }): string {
    const slug = this.tenant.currentSlug();
    return slug ? `/t/${slug}/${item.path}` : `/${item.path}`;
  }
}

/** Preferencia del sidebar: del dispositivo, no del tenant. */
const CLAVE_SIDEBAR = 'pos:sidebar:colapsado';

function esBooleano(valor: unknown): valor is boolean {
  return typeof valor === 'boolean';
}

/** `/t/<slug>/vender` (con o sin query/fragmento). */
function esVender(url: string): boolean {
  return /^\/t\/[^/]+\/vender(?:[/?#]|$)/.test(url);
}
