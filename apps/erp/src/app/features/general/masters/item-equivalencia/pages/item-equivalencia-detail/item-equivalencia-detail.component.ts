import { Component, DestroyRef, type OnInit, computed, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ButtonModule } from 'primeng/button';
import { ButtonGroupModule } from 'primeng/buttongroup';
import { I18nService, ToastService, buildContactoLabel } from '@reddoc/core';
import { BreadcrumbComponent, type BreadcrumbItem } from '@reddoc/feature-base';
import { masterNav } from '@erp/core/erp-modules';
import type { AppDict } from '@erp/i18n';
import { ItemEquivalenciaService } from '../../item-equivalencia.service';
import { ITEM_EQUIVALENCIA_SEGMENT } from '../../item-equivalencia.constants';
import type { ItemEquivalencia } from '../../item-equivalencia.model';

@Component({
  selector: 'app-item-equivalencia-detail',
  standalone: true,
  imports: [ButtonGroupModule, ButtonModule, BreadcrumbComponent],
  templateUrl: './item-equivalencia-detail.component.html',
  styleUrl: './item-equivalencia-detail.component.scss',
})
export class ItemEquivalenciaDetailComponent implements OnInit {
  private readonly service = inject(ItemEquivalenciaService);
  private readonly toast = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly i18n = inject<I18nService<AppDict>>(I18nService);

  protected readonly t = this.i18n.t;

  private readonly nav = masterNav(ITEM_EQUIVALENCIA_SEGMENT);

  readonly id = input<string>();

  protected readonly equivalencia = signal<ItemEquivalencia | null>(null);
  protected readonly isLoading = signal(true);
  protected readonly notFound = signal(false);

  /** `NIT - nombre`, la misma etiqueta que pinta el selector del formulario. */
  protected readonly proveedor = computed(() => {
    const e = this.equivalencia();
    return e ? buildContactoLabel(e.contacto_numero_identificacion, e.contacto_nombre_corto) : '';
  });

  /** `código - nombre`, la misma etiqueta que pinta el autocomplete de ítems. */
  protected readonly item = computed(() => {
    const e = this.equivalencia();
    return e ? [e.item_codigo, e.item_nombre].filter(Boolean).join(' - ') : '';
  });

  /** Migas: módulo activo → listado → código del proveedor abierto. */
  protected readonly breadcrumbItems = computed<readonly BreadcrumbItem[]>(() => {
    const e = this.equivalencia();
    return this.nav.crumbs(
      this.t().entities.itemEquivalencia.name,
      ...(e ? [{ label: e.codigo }] : []),
    );
  });

  ngOnInit(): void {
    const rawId = this.id();
    const id = rawId != null ? Number(rawId) : NaN;
    if (!Number.isFinite(id)) {
      this.isLoading.set(false);
      this.notFound.set(true);
      return;
    }
    this.loadEquivalencia(id);
  }

  protected onBack(): void {
    this.nav.ir();
  }

  protected onEdit(): void {
    const e = this.equivalencia();
    if (!e) return;
    this.nav.ir('editar', e.id);
  }

  protected onNew(): void {
    this.nav.ir('nuevo');
  }

  private loadEquivalencia(id: number): void {
    this.service
      .getById(id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (e) => {
          this.equivalencia.set(e);
          this.isLoading.set(false);
        },
        error: () => {
          this.isLoading.set(false);
          this.notFound.set(true);
          const toasts = this.t().entities.itemEquivalencia.detail.toasts;
          this.toast.error(toasts.loadError.title, toasts.loadError.desc);
        },
      });
  }
}
