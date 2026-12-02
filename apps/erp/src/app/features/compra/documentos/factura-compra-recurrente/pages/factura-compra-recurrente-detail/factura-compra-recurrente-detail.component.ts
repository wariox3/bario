import { Component, DestroyRef, type OnInit, computed, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { finalize, forkJoin } from 'rxjs';
import { ButtonModule } from 'primeng/button';
import { PaginatorModule, type PaginatorState } from 'primeng/paginator';
import { TabsModule } from 'primeng/tabs';
import {
  I18nService,
  TenantService,
  ToastService,
  calcularResumen,
  LIST_PAGE_SIZE,
  resumenDesdeCabecera,
  cantidadDesdeCabecera,
  sumarCantidades,
  cuentasDesdeCabecera,
  type CuentasCabecera,
  type ResumenDocumento,
  type DocumentoEstados,
  comercialDetalleToFormValue,
  toLineaCalculo,
  type ComercialDetalleFormRawValue,
} from '@reddoc/core';
import { BreadcrumbComponent, type BreadcrumbItem } from '@reddoc/feature-base';
import { compraDocumentoBreadcrumb } from '@erp/features/compra/shared/compra-breadcrumb';
import { DocumentoDetalleService, ENTITY_DATA_GATEWAY } from '@erp/core/module-config';
import type { DocumentEntityConfig } from '@erp/core/module-config';
import type { AppDict } from '@erp/i18n';
import { ComercialDocumentoLineasTableComponent } from '@erp/features/documentos/comercial/components/comercial-documento-lineas-table/comercial-documento-lineas-table.component';
import { ComercialDocumentoResumenComponent } from '@erp/features/documentos/comercial/components/comercial-documento-resumen/comercial-documento-resumen.component';
import { ContableDocumentoLineasTableComponent } from '@erp/features/documentos/contable/components/contable-documento-lineas-table/contable-documento-lineas-table.component';
import {
  calcularResumenContable,
  cuentaDetalleToLineaView,
  resumenConCuentas,
} from '@erp/features/documentos/contable/contable-documento-detalle.mapper';
import type { CuentaDetalleLineaView } from '@erp/features/documentos/contable/contable-documento-detalle.types';
import { DocumentDetailActionsComponent } from '@erp/core/module-config/components/document-detail-actions/document-detail-actions.component';
import { DocumentEstadosComponent } from '@erp/core/module-config/components/document-estados/document-estados.component';
import { AfectacionModalComponent } from '@erp/core/module-config/components/afectacion-modal/afectacion-modal.component';
import type {
  FacturaCompraRecurrenteLineaRead,
  FacturaCompraRecurrenteRead,
} from '../../factura-compra-recurrente.model';

/** Cabecera legible de la factura recurrente para la ficha (solo lo que trae `getById`). */
interface CabeceraView {
  readonly proveedor: string | null;
  /** Identificación del contacto (`contacto_numero_identificacion` del read). */
  readonly identificacion: string | null;
  readonly plazoPago: string | null;
  readonly formaPago: string | null;
  readonly centroCosto: string | null;
  readonly almacen: string | null;
  readonly ordenCompra: string | null;
  readonly comentario: string | null;
  /**
   * Banderas de estado (ciclo de vida) del documento. Alimentan los badges de la
   * ficha y las acciones de la botonera (p. ej. no se re-aprueba lo ya aprobado).
   */
  readonly estados: DocumentoEstados;
}

/**
 * Ficha (detalle) de una **Factura de compra recurrente** (familia comercial) —
 * solo lectura.
 *
 * Carga cabecera (`ENTITY_DATA_GATEWAY.getById`) y líneas (`DocumentoDetalleService`)
 * en paralelo —igual que el form— y las muestra sin formularios. Desde aquí se
 * vuelve a la lista o se salta a editar.
 */
@Component({
  selector: 'app-factura-compra-recurrente-detail',
  standalone: true,
  imports: [
    PaginatorModule,
    ButtonModule,
    BreadcrumbComponent,
    ComercialDocumentoLineasTableComponent,
    ComercialDocumentoResumenComponent,
    ContableDocumentoLineasTableComponent,
    DocumentDetailActionsComponent,
    DocumentEstadosComponent,
    AfectacionModalComponent,
    TabsModule,
  ],
  templateUrl: './factura-compra-recurrente-detail.component.html',
  styleUrl: './factura-compra-recurrente-detail.component.scss',
})
export class FacturaCompraRecurrenteDetailComponent implements OnInit {
  private readonly gateway = inject(ENTITY_DATA_GATEWAY);
  private readonly detalleService = inject(DocumentoDetalleService);
  private readonly tenant = inject(TenantService);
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
  /** Página visible de las líneas de ítem, ya mapeadas a la forma del front. */
  protected readonly lines = signal<readonly ComercialDetalleFormRawValue[]>([]);
  protected readonly pageSize = LIST_PAGE_SIZE;
  /** Página visible de los ítems, 0-based como `p-paginator`. */
  protected readonly pagina = signal(0);
  /** Líneas de ítem del documento según el backend. */
  protected readonly totalItems = signal(0);
  protected readonly cargandoItems = signal(false);
  /** Líneas de cuenta contable (`tipo_registro = 'C'`): van en su propia pestaña. */
  protected readonly cuentas = signal<readonly CuentaDetalleLineaView[]>([]);
  /**
   * Resumen con los acumulados del backend (`resumenDesdeCabecera`): con las
   * líneas paginadas no se puede sumar en el front. `null` si la cabecera no trae
   * el desglose por impuesto: se suman las líneas.
   */
  private readonly resumenCabecera = signal<ResumenDocumento | null>(null);

  /** Unidades según la cabecera (`cantidadDesdeCabecera`). */
  private readonly cantidadCabecera = signal<number | null>(null);

  /** Fila «Total cantidad» del resumen: la del backend o, sin ella, la suma de las líneas. */
  protected readonly totalCantidad = computed(
    () => this.cantidadCabecera() ?? sumarCantidades(this.lines()),
  );
  /** Débitos y créditos según la cabecera; `null` si no los trae: se suman las cuentas. */
  private readonly cuentasCabecera = signal<CuentasCabecera | null>(null);
  protected readonly isLoading = signal(true);
  protected readonly notFound = signal(false);

  /** Control del modal de afectación (trazabilidad de una línea). */
  protected readonly afectacionVisible = signal(false);
  /** Id del detalle base que consulta el modal de afectación (línea o su REF). */
  protected readonly afectacionDetalleId = signal<number | null>(null);

  /**
   * ¿Es editable el documento según su política declarativa (`canEditRow`)?
   * Misma fuente que la lista y el resolver de la ruta de edición.
   */
  protected readonly isEditable = computed(() => {
    const cab = this.cabecera();
    if (!cab) return false;
    const canEditRow = this.document().canEditRow;
    if (!canEditRow) return true;
    return canEditRow({ id: Number(this.id()), estado_aprobado: cab.estados.estado_aprobado });
  });

  /**
   * Débitos y créditos de las cuentas contables: los de la cabecera (`debito` /
   * `credito`). Si no los trae, suma el neto de cada línea; sin neto, su valor.
   */
  protected readonly resumenCuentas = computed<CuentasCabecera>(
    () =>
      this.cuentasCabecera() ??
      calcularResumenContable(
        this.cuentas().map((cuenta) => ({ ...cuenta, valor: cuenta.neto ?? cuenta.valor })),
      ),
  );

  /**
   * Resumen financiero: subtotal, descuento e impuestos de los ítems y un total al
   * que las cuentas débito suman y las crédito restan.
   */
  protected readonly resumen = computed<ResumenDocumento>(() => {
    const items = this.resumenCabecera() ?? calcularResumen(this.lines().map(toLineaCalculo));
    return resumenConCuentas(items, this.resumenCuentas());
  });

  /** Hay líneas de algún tipo: la ficha pinta el resumen solo entonces. */
  protected readonly hayLineas = computed(() => this.totalItems() > 0 || this.cuentas().length > 0);

  /** Migas: módulo Compra → listado del documento → identificador del documento abierto. */
  protected readonly breadcrumbItems = computed<readonly BreadcrumbItem[]>(() =>
    compraDocumentoBreadcrumb(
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

  /** Clic en # de una línea: abre el modal de afectación (trazabilidad) de esa línea. */
  protected onVerAfectacion(detalleId: number): void {
    this.afectacionDetalleId.set(detalleId);
    this.afectacionVisible.set(true);
  }

  protected onEdit(): void {
    const id = this.id();
    if (!id) return;
    this.navigate(this.document().routes.edit, id);
  }

  protected onNew(): void {
    this.navigate(this.document().routes.new);
  }

  private loadDocumento(id: number): void {
    forkJoin({
      cabecera: this.gateway.getById(this.document(), id),
      lineas: this.detalleService.paginaDeItems<FacturaCompraRecurrenteLineaRead>(id, 1),
      cuentas: this.detalleService.cuentasDelDocumento<FacturaCompraRecurrenteLineaRead>(id),
    })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: ({ cabecera, lineas, cuentas }) => {
          const read = cabecera as FacturaCompraRecurrenteRead;
          this.cabecera.set({
            proveedor: read.contacto_nombre_corto ?? null,
            identificacion: read.contacto_numero_identificacion ?? null,
            plazoPago: read.plazo_pago_nombre ?? null,
            formaPago: read.forma_pago_nombre ?? null,
            centroCosto: read.centro_costo_nombre ?? null,
            almacen: read.almacen_nombre ?? null,
            ordenCompra: read.orden_compra ?? null,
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
          this.resumenCabecera.set(resumenDesdeCabecera(read));
          this.cantidadCabecera.set(cantidadDesdeCabecera(read));
          this.cuentasCabecera.set(cuentasDesdeCabecera(read));
          this.pagina.set(0);
          this.totalItems.set(lineas.count);
          this.lines.set(lineas.results.map((line) => comercialDetalleToFormValue(line)));
          this.cuentas.set(cuentas.map(cuentaDetalleToLineaView));
          this.isLoading.set(false);
        },
        error: () => {
          this.isLoading.set(false);
          this.notFound.set(true);
          const toasts = this.t().entities.facturaCompraRecurrente.form.toasts;
          this.toast.error(toasts.loadError.title, toasts.loadError.desc);
        },
      });
  }

  protected onItemsPageChange(event: PaginatorState): void {
    const id = this.id();
    const pagina = event.page ?? 0;
    if (!id || pagina === this.pagina()) return;
    this.cargandoItems.set(true);
    this.detalleService
      .paginaDeItems<FacturaCompraRecurrenteLineaRead>(Number(id), pagina + 1)
      .pipe(
        finalize(() => this.cargandoItems.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (items) => {
          this.pagina.set(pagina);
          this.totalItems.set(items.count);
          this.lines.set(items.results.map((line) => comercialDetalleToFormValue(line)));
        },
        error: () => {
          const toast = this.t().entities.comercialDetalle.toasts.loadError;
          this.toast.error(toast.title, toast.desc);
        },
      });
  }

  /** Navega dentro del tenant activo: `/t/<slug>/compra/<...routePath>[/extra]`. */
  private navigate(routePath: string, extra?: string): void {
    const slug = this.tenant.currentSlug();
    if (!slug) return;
    const segments = routePath.split('/').filter(Boolean);
    const commands: (string | number)[] = ['/t', slug, 'compra', ...segments];
    if (extra) commands.push(extra);
    void this.router.navigate(commands);
  }
}
