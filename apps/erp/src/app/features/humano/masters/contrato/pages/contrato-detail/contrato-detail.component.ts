import {
  Component,
  DestroyRef,
  type OnInit,
  computed,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { EMPTY, filter, from, switchMap } from 'rxjs';
import { ButtonModule } from 'primeng/button';
import { ButtonGroupModule } from 'primeng/buttongroup';
import { Menu, MenuModule } from 'primeng/menu';
import type { MenuItem } from 'primeng/api';
import { DialogService } from 'primeng/dynamicdialog';
import {
  I18nService,
  TenantService,
  ToastService,
  formatCop,
  formatFechaCorta,
} from '@reddoc/core';
import { BreadcrumbComponent, type BreadcrumbItem } from '@reddoc/feature-base';
import { ENTITY_ACTION_DIALOG_DEFAULTS } from '@erp/core/module-config/actions/entity-action-dialog.defaults';
import type { AppDict } from '@erp/i18n';
import { ContratoService } from '../../contrato.service';
import { CONTRATO_LIST_PATH } from '../../contrato.constants';
import type { Contrato } from '../../contrato.model';
import type { ParametrosInicialesModalData } from '../../components/parametros-iniciales-modal/parametros-iniciales-modal.component';
import type { TerminarContratoModalData } from '../../components/terminar-contrato-modal/terminar-contrato-modal.component';

/** Una de las cuatro fechas de último pago: su etiqueta i18n y el valor ya formateado. */
interface ParametroInicial {
  readonly labelKey: 'general' | 'prima' | 'cesantia' | 'vacacion';
  readonly value: string;
}

/**
 * Ficha (detalle) de un contrato — solo lectura.
 *
 * Master del módulo Humano (camino B). Carga el contrato por `:id` con
 * `ContratoService.getById` y lo presenta en las mismas tres secciones que el
 * form (datos, remuneración, seguridad social), reutilizando las etiquetas de
 * `form.fields`. La identidad de la ficha es el empleado (`contacto_nombre_corto`);
 * el estado (activo/terminado) se muestra como badge en el encabezado.
 */
@Component({
  selector: 'app-contrato-detail',
  standalone: true,
  imports: [ButtonModule, ButtonGroupModule, MenuModule, BreadcrumbComponent],
  providers: [DialogService],
  templateUrl: './contrato-detail.component.html',
  styleUrl: './contrato-detail.component.scss',
})
export class ContratoDetailComponent implements OnInit {
  private readonly service = inject(ContratoService);
  private readonly dialog = inject(DialogService);
  private readonly tenant = inject(TenantService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly i18n = inject<I18nService<AppDict>>(I18nService);

  protected readonly t = this.i18n.t;

  /** Id del contrato (route param `:id`, vía `withComponentInputBinding`). */
  readonly id = input<string>();

  protected readonly contrato = signal<Contrato | null>(null);
  protected readonly isLoading = signal(true);
  protected readonly notFound = signal(false);

  private readonly utilidadesMenu = viewChild<Menu>('utilidadesMenu');

  /**
   * Entradas del dropdown "Utilidades" — lo que se corrige sobre un contrato,
   * vigente o terminado. `computed` y no un getter: recrear el array en cada detección de
   * cambios le hace perder el primer click a `p-menu`.
   */
  protected readonly utilidadesItems = computed<MenuItem[]>(() => [
    {
      label: this.t().entities.contrato.parametrosIniciales.action,
      icon: 'pi pi-calendar-clock',
      command: () => this.onParametrosIniciales(),
    },
  ]);

  /**
   * Las cuatro fechas de último pago, ya formateadas, para pintarlas en la ficha.
   * Antes solo se veían abriendo el modal que las edita.
   */
  protected readonly parametrosIniciales = computed<readonly ParametroInicial[]>(() => {
    const c = this.contrato();
    if (!c) return [];
    return [
      { labelKey: 'general', value: formatFechaCorta(c.fecha_ultimo_pago) },
      { labelKey: 'prima', value: formatFechaCorta(c.fecha_ultimo_pago_prima) },
      { labelKey: 'cesantia', value: formatFechaCorta(c.fecha_ultimo_pago_cesantia) },
      { labelKey: 'vacacion', value: formatFechaCorta(c.fecha_ultimo_pago_vacacion) },
    ];
  });

  /** Migas: módulo Humano → listado de contratos → empleado del contrato abierto. */
  protected readonly breadcrumbItems = computed<readonly BreadcrumbItem[]>(() => {
    const slug = this.tenant.currentSlug();
    const contrato = this.contrato();
    const items: BreadcrumbItem[] = [
      {
        label: this.t().modules.humano.name,
        routerLink: slug ? ['/t', slug, 'humano'] : undefined,
      },
      {
        label: this.t().entities.contrato.name,
        routerLink: slug ? ['/t', slug, ...CONTRATO_LIST_PATH] : undefined,
      },
    ];
    if (contrato?.contacto_nombre_corto) items.push({ label: contrato.contacto_nombre_corto });
    return items;
  });

  ngOnInit(): void {
    const rawId = this.id();
    const id = rawId != null ? Number(rawId) : NaN;
    if (!Number.isFinite(id)) {
      this.isLoading.set(false);
      this.notFound.set(true);
      return;
    }
    this.loadContrato(id);
  }

  protected onBack(): void {
    this.navigate();
  }

  protected onEdit(): void {
    const c = this.contrato();
    if (!c) return;
    this.navigate('editar', c.id);
  }

  protected onNew(): void {
    this.navigate('nuevo');
  }

  protected toggleUtilidades(event: Event): void {
    this.utilidadesMenu()?.toggle(event);
  }

  // ── Terminación ───────────────────────────────────────────────────────────

  /**
   * Abre el modal de terminación (lazy: solo se usa al cerrar un contrato).
   *
   * Terminar **crea la liquidación** del empleado en el backend. Al volver se
   * recarga la ficha **siempre**: el modal también se cierra con la máscara o con
   * Esc, sin resultado, y para entonces el contrato puede estar terminado igual.
   */
  protected onTerminar(): void {
    const c = this.contrato();
    if (!c) return;

    from(import('../../components/terminar-contrato-modal/terminar-contrato-modal.component'))
      .pipe(
        switchMap(({ TerminarContratoModalComponent }) => {
          const ref = this.dialog.open(TerminarContratoModalComponent, {
            ...ENTITY_ACTION_DIALOG_DEFAULTS,
            width: '40rem',
            data: {
              contratoId: c.id,
              empleado: c.contacto_nombre_corto,
              fechaDesde: c.fecha_desde,
              fechaHasta: c.fecha_hasta,
            } satisfies TerminarContratoModalData,
          });
          return ref ? ref.onClose : EMPTY;
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(() => this.loadContrato(c.id));
  }

  /** Abre las cuatro fechas de último pago, con las que arranca la liquidación. */
  protected onParametrosIniciales(): void {
    const c = this.contrato();
    if (!c) return;

    from(import('../../components/parametros-iniciales-modal/parametros-iniciales-modal.component'))
      .pipe(
        switchMap(({ ParametrosInicialesModalComponent }) => {
          const ref = this.dialog.open(ParametrosInicialesModalComponent, {
            ...ENTITY_ACTION_DIALOG_DEFAULTS,
            width: '44rem',
            data: {
              contratoId: c.id,
              empleado: c.contacto_nombre_corto,
              fechaUltimoPago: c.fecha_ultimo_pago,
              fechaUltimoPagoPrima: c.fecha_ultimo_pago_prima,
              fechaUltimoPagoCesantia: c.fecha_ultimo_pago_cesantia,
              fechaUltimoPagoVacacion: c.fecha_ultimo_pago_vacacion,
              terminado: c.estado_terminado,
            } satisfies ParametrosInicialesModalData,
          });
          return ref ? ref.onClose : EMPTY;
        }),
        filter((guardo: unknown): guardo is true => guardo === true),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(() => this.loadContrato(c.id));
  }

  private loadContrato(id: number): void {
    this.service
      .getById(id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (c) => {
          this.contrato.set(c);
          this.isLoading.set(false);
        },
        error: () => {
          this.isLoading.set(false);
          this.notFound.set(true);
          const toasts = this.t().entities.contrato.detail.toasts.loadError;
          this.toast.error(toasts.title, toasts.desc);
        },
      });
  }

  /** Monto a pesos colombianos sin decimales (`$ 1.000.000`); `—` si no hay valor. */
  protected formatMoney(value: string | number | null): string {
    const num = typeof value === 'string' ? Number(value) : value;
    if (num == null || !Number.isFinite(num)) return '—';
    return formatCop(num);
  }

  /**
   * Fecha corta (`20/06/2026`), la de toda ficha: la larga es solo para la
   * cabecera de un documento. `—` si no hay valor (contrato indefinido).
   */
  protected formatFecha(value: string | null): string {
    return formatFechaCorta(value, '—');
  }

  /** Navega dentro del tenant activo: `/t/<slug>/humano/contratos[/extra]`. */
  private navigate(...subPath: (string | number)[]): void {
    const slug = this.tenant.currentSlug();
    if (!slug) return;
    void this.router.navigate(['/t', slug, 'humano', 'contratos', ...subPath]);
  }
}
