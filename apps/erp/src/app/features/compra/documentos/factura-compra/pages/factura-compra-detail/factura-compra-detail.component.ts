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
import { finalize, forkJoin } from 'rxjs';
import { ButtonModule } from 'primeng/button';
import { PaginatorModule, type PaginatorState } from 'primeng/paginator';
import { TabsModule } from 'primeng/tabs';
import type { MenuItem } from 'primeng/api';
import { Menu, MenuModule } from 'primeng/menu';
import {
  formatFechaLarga,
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
import { ActiveModuleStore, currentModuleId, documentoBreadcrumb } from '@erp/core/erp-modules';
import {
  CAPACIDADES_DOCUMENTO_VACIAS,
  DocumentoDetalleService,
  ENTITY_DATA_GATEWAY,
  capacidadesDocumento,
} from '@erp/core/module-config';
import type { CapacidadesDocumento, DocumentEntityConfig } from '@erp/core/module-config';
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
import { ImportDialogComponent } from '@erp/core/components/import-dialog/import-dialog.component';
import { importState } from '@erp/core/components/import-dialog/import-state';
import type { ExampleConfig } from '@erp/core/components/import-dialog/import-dialog.types';
import { AfectacionModalComponent } from '@erp/core/module-config/components/afectacion-modal/afectacion-modal.component';
import { facturaCompraToFormValue } from '../../factura-compra.mapper';
import type { FacturaCompraRead, FacturaLineaRead } from '../../factura-compra.model';

/**
 * Cabecera legible de la factura para la ficha (solo lo que trae `getById`, que
 * con `cabeceraConImpuestos` pega a `documento/<id>/detalle/`).
 */
interface CabeceraView {
  readonly numero: string | null;
  readonly proveedor: string | null;
  /** Identificación del contacto (`contacto_numero_identificacion` del read). */
  readonly identificacion: string | null;
  readonly fecha: Date | null;
  readonly fechaVence: Date | null;
  readonly plazoPago: string | null;
  readonly almacen: string | null;
  readonly centroCosto: string | null;
  readonly formaPago: string | null;
  readonly ordenCompra: string | null;
  readonly comentario: string | null;
  /**
   * Banderas de estado (ciclo de vida) del documento. Alimentan los badges de la
   * ficha y las acciones de la botonera (p. ej. no se re-aprueba lo ya aprobado).
   */
  readonly estados: DocumentoEstados;
}

/**
 * Ficha (detalle) de una **Factura de compra** (familia comercial) — solo lectura.
 *
 * Camino A del enfoque híbrido: la cabecera comercial es específica de cada
 * documento (de ahí que viva en `factura-compra/` y no en un `_shared`), pero la
 * tabla de líneas y el resumen los aporta la familia comercial. Carga cabecera
 * (`ENTITY_DATA_GATEWAY.getById`) y líneas (`DocumentoDetalleService`) en paralelo
 * —igual que el form— y las muestra sin formularios. El resumen sale de los
 * acumulados que el backend calcula en la cabecera, no de sumar las líneas. Desde
 * aquí se vuelve a la lista o se salta a editar.
 *
 * Suma un dropdown **Utilidades** con la importación de líneas por Excel, igual
 * que la ficha del asiento. Vive acá y no en el formulario porque la
 * importación necesita un documento ya creado —el backend recibe el id del
 * padre— y la ficha es el único lugar donde siempre lo hay.
 */
@Component({
  selector: 'app-factura-compra-detail',
  standalone: true,
  imports: [
    ButtonModule,
    BreadcrumbComponent,
    ComercialDocumentoLineasTableComponent,
    ComercialDocumentoResumenComponent,
    ContableDocumentoLineasTableComponent,
    DocumentDetailActionsComponent,
    DocumentEstadosComponent,
    AfectacionModalComponent,
    MenuModule,
    PaginatorModule,
    ImportDialogComponent,
    TabsModule,
  ],
  templateUrl: './factura-compra-detail.component.html',
  styleUrl: './factura-compra-detail.component.scss',
})
export class FacturaCompraDetailComponent implements OnInit {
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
  /**
   * Página visible de las líneas de ítem, ya mapeadas a la forma del front. Se
   * traen de a 25: el resumen no las necesita todas, sale de la cabecera.
   */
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
   * Resumen de los ítems con los acumulados del backend (`resumenDesdeCabecera`).
   * `null` si la cabecera no trae el desglose por impuesto: se suman las líneas.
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
   */
  protected readonly capacidades = computed<CapacidadesDocumento>(() => {
    const cab = this.cabecera();
    return cab ? capacidadesDocumento(cab.estados) : CAPACIDADES_DOCUMENTO_VACIAS;
  });

  /**
   * Débitos y créditos de las cuentas contables del documento: los de la cabecera
   * (`debito` / `credito`), que son los que entraron en su `total`. Si la cabecera
   * no los trae, suma el neto de cada línea (el legacy sumaba `total`); sin neto
   * cae al valor de la línea.
   */
  protected readonly resumenCuentas = computed<CuentasCabecera>(
    () =>
      this.cuentasCabecera() ??
      calcularResumenContable(
        this.cuentas().map((cuenta) => ({ ...cuenta, valor: cuenta.neto ?? cuenta.valor })),
      ),
  );

  /**
   * Resumen financiero del documento: subtotal, descuento e impuestos de los ítems
   * que calculó el backend, y un total al que las cuentas débito suman y las
   * crédito restan.
   */
  protected readonly resumen = computed<ResumenDocumento>(() => {
    const items = this.resumenCabecera() ?? calcularResumen(this.lines().map(toLineaCalculo));
    return resumenConCuentas(items, this.resumenCuentas());
  });

  /** Hay líneas de algún tipo: la ficha pinta el resumen solo entonces. */
  protected readonly hayLineas = computed(() => this.totalItems() > 0 || this.cuentas().length > 0);

  private readonly utilidadesMenu = viewChild<Menu>('utilidadesMenu');

  /**
   * Entradas del dropdown "Utilidades". `computed` porque recrear el array en
   * cada detección de cambios le hace perder el primer click a `p-menu`.
   *
   * Importar se deshabilita sobre una factura no editable —aprobada,
   * típicamente— porque el backend responde 400 en ese caso: mejor decirlo en el
   * menú que dejar que el usuario elija un archivo para nada.
   */
  protected readonly utilidadesItems = computed<MenuItem[]>(() => [
    {
      label: this.t().entities.facturaCompra.utilidades.importarDetalle,
      icon: 'pi pi-upload',
      disabled: !this.isEditable(),
      command: () => this.importar.open(),
    },
  ]);

  /**
   * Plantilla de importación de líneas. El endpoint es el genérico de
   * `documento-detalle`, pero el `documento` no es decorativo: el backend arma
   * las columnas según el tipo del padre, así que sin él no hay plantilla.
   */
  protected readonly exampleConfig = computed<ExampleConfig>(() => ({
    mode: 'enabled',
    endpoint: this.detalleService.importarEjemploEndpoint,
    params: { documento: this.id() },
    filename: `detalle-${this.document().id}.xlsx`,
  }));

  /**
   * Estado del diálogo de importación de líneas. Al terminar recarga la ficha
   * entera y no solo las líneas: el backend recalcula los totales del documento
   * al cerrar la importación, así que la cabecera también quedó vieja.
   */
  protected readonly importar = importState({
    upload: (file) => this.detalleService.importar(Number(this.id()), file),
    onImported: () => this.loadDocumento(Number(this.id())),
  });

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

  protected toggleUtilidades(event: Event): void {
    this.utilidadesMenu()?.toggle(event);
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
    // Los nombres de los FK (plazo de pago, forma de pago) llegan en los
    // `*_nombre` del read; no hace falta resolverlos con peticiones extra.
    forkJoin({
      cabecera: this.gateway.getById(this.document(), id),
      items: this.detalleService.paginaDeItems<FacturaLineaRead>(id, 1),
      cuentas: this.detalleService.cuentasDelDocumento<FacturaLineaRead>(id),
    })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: ({ cabecera, items, cuentas }) => {
          const read = cabecera as FacturaCompraRead;
          const fc = facturaCompraToFormValue(read);
          this.resumenCabecera.set(resumenDesdeCabecera(read));
          this.cantidadCabecera.set(cantidadDesdeCabecera(read));
          this.cuentasCabecera.set(cuentasDesdeCabecera(read));
          this.cabecera.set({
            numero: read.numero ?? null,
            proveedor: read.contacto_nombre_corto ?? null,
            identificacion: read.contacto_numero_identificacion ?? null,
            fecha: fc.fecha ?? null,
            fechaVence: fc.fecha_vence ?? null,
            plazoPago: read.plazo_pago_nombre ?? null,
            almacen: read.almacen_nombre ?? null,
            centroCosto: read.centro_costo_nombre ?? null,
            formaPago: read.forma_pago_nombre ?? null,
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
          this.pagina.set(0);
          this.totalItems.set(items.count);
          this.lines.set(items.results.map((line) => comercialDetalleToFormValue(line)));
          this.cuentas.set(cuentas.map(cuentaDetalleToLineaView));
          this.isLoading.set(false);
        },
        error: () => {
          this.isLoading.set(false);
          this.notFound.set(true);
          const toasts = this.t().entities.facturaCompra.form.toasts;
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
      .paginaDeItems<FacturaLineaRead>(Number(id), pagina + 1)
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

  /** Fecha larga de la cabecera del documento (`05 de agosto de 2026`). */
  protected formatFecha(date: Date | null): string {
    return formatFechaLarga(date, '');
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
