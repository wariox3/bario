import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ButtonModule } from 'primeng/button';
import { DialogService } from 'primeng/dynamicdialog';
import {
  I18nService,
  TenantService,
  ToastService,
  formatCantidad,
  formatCop,
  toFiniteNumber,
} from '@reddoc/core';
import { ListShellComponent, type BreadcrumbItem } from '@reddoc/feature-base';
import type { AppDict } from '@erp/i18n';
import { ENTITY_ACTION_DIALOG_DEFAULTS } from '@erp/core/module-config/actions/entity-action-dialog.defaults';
import {
  ActualizarSalarioMinimoModalComponent,
  type ActualizarSalarioMinimoModalData,
} from '../../components/actualizar-salario-minimo-modal/actualizar-salario-minimo-modal.component';
import { ActualizarSalarioMinimoService } from '../../actualizar-salario-minimo.service';
import type {
  SalarioMinimoActual,
  SalarioMinimoAplicarResult,
} from '../../actualizar-salario-minimo.model';

/**
 * Consola del proceso **Actualizar salario mínimo** de Humano.
 *
 * Misma forma que Validar créditos: un panel centrado que explica el proceso y lo
 * dispara. Al entrar consulta la vista previa (valores configurados y contratos que
 * ganan el mínimo); el botón abre el modal que pide los valores nuevos y los
 * aplica. Al terminar avisa con un toast y vuelve a consultar.
 */
@Component({
  selector: 'app-actualizar-salario-minimo',
  standalone: true,
  imports: [ButtonModule, ListShellComponent],
  templateUrl: './actualizar-salario-minimo.component.html',
  styleUrl: './actualizar-salario-minimo.component.scss',
  providers: [DialogService],
})
export class ActualizarSalarioMinimoComponent {
  // ── Colaboradores ─────────────────────────────────────────────────────────
  private readonly service = inject(ActualizarSalarioMinimoService);
  private readonly dialog = inject(DialogService);
  private readonly toast = inject(ToastService);
  private readonly tenant = inject(TenantService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly i18n = inject<I18nService<AppDict>>(I18nService);

  protected readonly t = this.i18n.t;
  protected readonly formatCop = formatCop;

  // ── Estado ────────────────────────────────────────────────────────────────
  protected readonly loading = signal(true);
  /** `null` si la vista previa no ha llegado o falló. */
  protected readonly actual = signal<SalarioMinimoActual | null>(null);

  /** Migas: Humano (navegable) → este proceso. */
  protected readonly breadcrumbItems = computed<readonly BreadcrumbItem[]>(() => {
    const slug = this.tenant.currentSlug();
    return [
      {
        label: this.t().modules.humano.name,
        routerLink: slug ? ['/t', slug, 'humano'] : undefined,
      },
      { label: this.t().entities.actualizarSalarioMinimo.name },
    ];
  });

  protected readonly contratosTexto = computed(() => {
    const contratos = this.actual()?.contratos ?? 0;
    const dict = this.t().entities.actualizarSalarioMinimo.contratos;
    if (contratos === 0) return dict.zero;
    if (contratos === 1) return dict.one;
    return dict.other.replace('{n}', formatCantidad(contratos));
  });

  constructor() {
    this.cargar();
  }

  // ── Handlers del template ─────────────────────────────────────────────────

  /** El toast lo pone el interceptor; acá queda el estado con «reintentar». */
  protected cargar(): void {
    this.loading.set(true);
    this.actual.set(null);
    this.service
      .vistaPrevia()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res) => {
          this.actual.set({
            salario: toFiniteNumber(res.salario_minimo_actual) ?? 0,
            auxilio: toFiniteNumber(res.auxilio_transporte_actual) ?? 0,
            contratos: res.contratos,
          });
          this.loading.set(false);
        },
        error: () => this.loading.set(false),
      });
  }

  protected onActualizar(actual: SalarioMinimoActual): void {
    const data: ActualizarSalarioMinimoModalData = { actual };
    const ref = this.dialog.open(ActualizarSalarioMinimoModalComponent, {
      ...ENTITY_ACTION_DIALOG_DEFAULTS,
      data,
      width: '38rem',
      // Se sale con los botones: cerrarlo a mitad de la petición dejaría el
      // cambio aplicado sin aviso.
      closeOnEscape: false,
      dismissableMask: false,
    });

    ref?.onClose
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((res: SalarioMinimoAplicarResult | null | undefined) => {
        if (!res) return;
        const { title } = this.t().entities.actualizarSalarioMinimo.toasts.success;
        this.toast.success(title, this.successDesc(res.actualizados));
        this.cargar();
      });
  }

  // ── Internos ──────────────────────────────────────────────────────────────

  /** Detalle del toast según cuántos contratos se actualizaron (genérico si no vino). */
  private successDesc(actualizados: number | undefined): string {
    const { desc } = this.t().entities.actualizarSalarioMinimo.toasts.success;
    if (actualizados === undefined) return desc.generic;
    if (actualizados === 0) return desc.zero;
    if (actualizados === 1) return desc.one;
    return desc.other.replace('{n}', formatCantidad(actualizados));
  }
}
