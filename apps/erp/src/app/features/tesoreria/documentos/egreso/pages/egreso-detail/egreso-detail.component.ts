import { Component, DestroyRef, type OnInit, computed, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { forkJoin } from 'rxjs';
import { Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { TabsModule } from 'primeng/tabs';
import {
  I18nService,
  TenantService,
  ToastService,
  formatFechaLarga,
  type DocumentoEstados,
} from '@reddoc/core';
import { BreadcrumbComponent, type BreadcrumbItem } from '@reddoc/feature-base';
import { ActiveModuleStore, currentModuleId, documentoBreadcrumb } from '@erp/core/erp-modules';
import {
  CAPACIDADES_DOCUMENTO_VACIAS,
  DocumentoDetalleService,
  ENTITY_DATA_GATEWAY,
  capacidadesDocumento,
} from '@erp/core/module-config';
import type { CapacidadesDocumento, DocumentEntityConfig } from '@erp/core/module-config';
import { DocumentDetailActionsComponent } from '@erp/core/module-config/components/document-detail-actions/document-detail-actions.component';
import { DocumentEstadosComponent } from '@erp/core/module-config/components/document-estados/document-estados.component';
import type { AppDict } from '@erp/i18n';
import { ContableDocumentoLineasTableComponent } from '@erp/features/documentos/contable/components/contable-documento-lineas-table/contable-documento-lineas-table.component';
import { ContableDocumentoResumenComponent } from '@erp/features/documentos/contable/components/contable-documento-resumen/contable-documento-resumen.component';
import {
  calcularResumenContable,
  cuentaDetalleToFormValue,
} from '@erp/features/documentos/contable/contable-documento-detalle.mapper';
import type { CuentaDetalleRead } from '@erp/features/documentos/contable/contable-documento-detalle.model';
import type {
  CuentaDetalleFormRawValue,
  ResumenContable,
} from '@erp/features/documentos/contable/contable-documento-detalle.types';
import { egresoToFormValue } from '../../egreso.mapper';
import type { EgresoRead } from '../../egreso.model';

/** Cabecera legible del egreso para la ficha (solo lo que trae `getById`). */
interface CabeceraView {
  readonly numero: string | null;
  readonly proveedor: string | null;
  /** Identificación del contacto (`contacto_numero_identificacion` del read). */
  readonly identificacion: string | null;
  readonly fecha: Date | null;
  readonly cuentaBanco: string | null;
  readonly comentario: string | null;
  /**
   * Banderas de estado (ciclo de vida) del documento. Alimentan los badges de la
   * ficha y las acciones de la botonera (p. ej. no se re-aprueba lo ya aprobado).
   */
  readonly estados: DocumentoEstados;
}

/**
 * Ficha (detalle) de un **Egreso** (desembolso de tesorería) — solo lectura.
 *
 * Espeja `PagoDetailComponent` en sentido CxP: la cabecera del desembolso es
 * corta (proveedor, fecha, cuenta banco, comentario) y las líneas son asientos
 * —cuenta + naturaleza + valor, con contacto y centro de costo—, así que compone
 * la tabla contable read-only y su resumen (débitos, créditos y el neto que es
 * el desembolso). Carga cabecera (`ENTITY_DATA_GATEWAY`) y líneas
 * (`DocumentoDetalleService`) en paralelo, igual que el form. Desde aquí se
 * vuelve a la lista o se salta a editar.
 */
@Component({
  selector: 'app-egreso-detail',
  standalone: true,
  imports: [
    ButtonModule,
    BreadcrumbComponent,
    ContableDocumentoLineasTableComponent,
    ContableDocumentoResumenComponent,
    DocumentDetailActionsComponent,
    DocumentEstadosComponent,
    TabsModule,
  ],
  templateUrl: './egreso-detail.component.html',
  styleUrl: './egreso-detail.component.scss',
})
export class EgresoDetailComponent implements OnInit {
  private readonly gateway = inject(ENTITY_DATA_GATEWAY);
  private readonly detalleService = inject(DocumentoDetalleService);
  private readonly tenant = inject(TenantService);
  private readonly activeModule = inject(ActiveModuleStore);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly i18n = inject<I18nService<AppDict>>(I18nService);

  protected readonly t = this.i18n.t;

  /** Documento activo inyectado por `activeDocumentResolver` vía router binding. */
  readonly document = input.required<DocumentEntityConfig>();

  /** Id del documento (route param `:id`, vía `withComponentInputBinding`). */
  readonly id = input<string>();

  protected readonly cabecera = signal<CabeceraView | null>(null);
  /** Líneas del documento, ya mapeadas a la forma del front para alimentar la tabla. */
  protected readonly lines = signal<readonly CuentaDetalleFormRawValue[]>([]);
  protected readonly isLoading = signal(true);
  protected readonly notFound = signal(false);

  /**
   * ¿Es editable el documento según su política declarativa (`canEditRow`)?
   * Misma fuente que la lista y el resolver de la ruta de edición: si la regla
   * dice que no (p. ej. ya aprobado), el botón "editar" queda deshabilitado.
   */
  protected readonly isEditable = computed(() => {
    const cab = this.cabecera();
    if (!cab) return false;
    const canEditRow = this.document().canEditRow;
    if (!canEditRow) return true;
    return canEditRow({ id: Number(this.id()), estado_aprobado: cab.estados.estado_aprobado });
  });

  /**
   * Qué acciones ofrece la botonera con las banderas actuales. La regla vive en
   * `documento.estado.ts` (módulo puro y testeado), no en los `[disabled]` del
   * template, que es donde el ERP anterior terminó contradiciéndose.
   *
   * Excepción del egreso: **Corregir** solo lo bloquea estar contabilizado. La
   * regla común pide además que esté aprobado y sin anular.
   */
  protected readonly capacidades = computed<CapacidadesDocumento>(() => {
    const cab = this.cabecera();
    if (!cab) return CAPACIDADES_DOCUMENTO_VACIAS;
    return {
      ...capacidadesDocumento(cab.estados),
      puedeCorregir: !cab.estados.estado_contabilizado,
    };
  });

  /** Resumen contable del desembolso: débitos, créditos y neto (`débitos − créditos`). */
  protected readonly resumen = computed<ResumenContable>(() =>
    calcularResumenContable(this.lines(), 'pagar'),
  );

  /** Migas: módulo activo → listado del documento → identificador del documento abierto. */
  protected readonly breadcrumbItems = computed<readonly BreadcrumbItem[]>(() =>
    documentoBreadcrumb(
      this.activeModule,
      this.t(),
      this.tenant.currentSlug(),
      this.i18n.translate(this.document().displayNameKey),
      this.document().id,
      `ID ${this.id() ?? ''}`,
    ),
  );

  ngOnInit(): void {
    const rawId = this.id();
    const id = rawId != null ? Number(rawId) : NaN;
    if (!Number.isFinite(id)) {
      this.isLoading.set(false);
      this.notFound.set(true);
      return;
    }
    this.loadDocumento(id);
  }

  protected onBack(): void {
    this.navigate(this.document().routes.list);
  }

  protected onEdit(): void {
    const id = this.id();
    if (!id) return;
    this.navigate(this.document().routes.edit, id);
  }

  protected onNew(): void {
    this.navigate(this.document().routes.new);
  }

  /**
   * La botonera cambió el estado del documento en el backend —lo aprobó,
   * desaprobó, anuló o (des)contabilizó—: se recarga la ficha para que la
   * cabecera (y la propia botonera, que lee de ella su estado) reflejen el nuevo.
   */
  protected onDocumentoChanged(): void {
    const id = this.id();
    if (!id) return;
    this.loadDocumento(Number(id));
  }

  private loadDocumento(id: number): void {
    // Mismo patrón que el form: cabecera y líneas son independientes → en paralelo.
    forkJoin({
      cabecera: this.gateway.getById(this.document(), id),
      lineas: this.detalleService.listarPorDocumento<CuentaDetalleRead>(id),
    })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: ({ cabecera, lineas }) => {
          const read = cabecera as EgresoRead;
          const pv = egresoToFormValue(read);
          this.cabecera.set({
            numero: read.numero ?? null,
            proveedor: read.contacto_nombre_corto ?? null,
            identificacion: read.contacto_numero_identificacion ?? null,
            fecha: pv.fecha ?? null,
            cuentaBanco: pv.cuenta_banco?.nombre ?? read.cuenta_banco_nombre ?? null,
            comentario: read.comentario ?? null,
            estados: {
              estado_aprobado: read.estado_aprobado,
              estado_anulado: read.estado_anulado,
              estado_contabilizado: read.estado_contabilizado,
              estado_electronico: read.estado_electronico,
              estado_electronico_enviado: read.estado_electronico_enviado,
              estado_electronico_notificado: read.estado_electronico_notificado,
              estado_generado: read.estado_generado,
            },
          });
          this.lines.set(lineas.map((line) => cuentaDetalleToFormValue(line)));
          this.isLoading.set(false);
        },
        error: () => {
          this.isLoading.set(false);
          this.notFound.set(true);
          const toasts = this.t().entities.egreso.form.toasts;
          this.toast.error(toasts.loadError.title, toasts.loadError.desc);
        },
      });
  }

  /** Fecha larga de la cabecera del documento (`05 de agosto de 2026`). */
  protected formatFecha(date: Date | null): string {
    return formatFechaLarga(date, '—');
  }

  /** Navega dentro del tenant y módulo activos: `/t/<slug>/<modulo>/<...routePath>[/extra]`. */
  private navigate(routePath: string, extra?: string): void {
    const slug = this.tenant.currentSlug();
    if (!slug) return;
    const segments = routePath.split('/').filter(Boolean);
    const commands: (string | number)[] = [
      '/t',
      slug,
      currentModuleId(this.activeModule),
      ...segments,
    ];
    if (extra) commands.push(extra);
    void this.router.navigate(commands);
  }
}
