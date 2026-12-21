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
import { Observable } from 'rxjs';
import { FormArray, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { TabsModule } from 'primeng/tabs';
import { ConfirmationService } from 'primeng/api';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { DatePickerModule } from 'primeng/datepicker';
import { TextareaModule } from 'primeng/textarea';
import {
  FieldErrorComponent,
  FocusInvalidDirective,
  PageActionsComponent,
  MascaraFechaDirective,
} from '@reddoc/ui';
import {
  DOCUMENT_TYPE_ID,
  FormErrorService,
  I18nService,
  startOfToday,
  TenantService,
  ToastService,
  precioListaDeContacto,
  resumenDesdeCabecera,
  cantidadDesdeCabecera,
  type ResumenDocumento,
  ConfiguracionUsuarioStore,
  coincideConOpcion,
} from '@reddoc/core';
import { BreadcrumbComponent, type BreadcrumbItem } from '@reddoc/feature-base';
import { ActiveModuleStore, currentModuleId, documentoBreadcrumb } from '@erp/core/erp-modules';
import {
  ErpContactoSelectComponent,
  ErpApiSelectComponent,
  ErpAsesorSelectComponent,
} from '@reddoc/ui';
import { SELECT_ENDPOINTS, type ErpSelectOption } from '@reddoc/core';
import { ENTITY_DATA_GATEWAY, extractDocumentoId } from '@erp/core/module-config';
import type { DocumentEntityConfig } from '@erp/core/module-config';
import type { CanComponentDeactivate } from '@erp/core/guards/unsaved-changes.guard';
import {
  canLeaveDocumentForm,
  hayCambiosSinGuardar,
  type CambiosDocumento,
} from '@erp/core/guards/leave-document-form';
import {
  guardarTablasEnSerie,
  type TablaEnVivoDocumento,
} from '@erp/features/documentos/tablas-en-vivo';
import { CambiosSinGuardarComponent } from '@erp/features/documentos/components/cambios-sin-guardar/cambios-sin-guardar.component';
import type { AppDict } from '@erp/i18n';
import { ComercialDocumentoDetallesComponent } from '@erp/features/documentos/comercial/components/comercial-documento-detalles/comercial-documento-detalles.component';
import type { ComercialDetalleGroup } from '@erp/features/documentos/comercial/comercial-documento-detalle.form';
import { SEDE_ENDPOINT } from '../../remision.constants';
import { remisionToFormValue, formValueToPayload } from '../../remision.mapper';
import type { RemisionRead } from '../../remision.model';
import { MasInformacionComponent } from '@erp/features/documentos/components/mas-informacion/mas-informacion.component';
import { CrearTerceroDirective } from '@erp/features/general/masters/contacto/crear-tercero.directive';
import { setupAsesorDesdeContacto } from '@erp/features/documentos/comercial/asesor-contacto';
import { setupSedeDesdeContacto } from '@erp/features/documentos/comercial/sede-contacto';
import { ComercialDocumentoResumenComponent } from '@reddoc/feature-documentos';

/**
 * Formulario de alta/edición de la **cabecera** de una Remisión.
 *
 * Camino A del enfoque híbrido: el documento vive sobre el endpoint genérico
 * `/api/general/documento`. El form recibe el `DocumentEntityConfig` por input
 * binding (resuelto por `activeDocumentResolver` en la ruta padre) y deriva de él
 * el `documentTypeId`, las claves i18n y la ruta de la lista. El HTTP se delega en
 * `ENTITY_DATA_GATEWAY`.
 *
 * La remisión es una entrega física (mueve inventario): su cabecera —fiel al
 * legacy— lleva cliente, fecha, sede, almacén, asesor y comentario. Sin
 * plazo/vencimiento/método de pago. La **tabla de detalles** —compartida entre
 * documentos comerciales— se compone vía `<app-comercial-documento-detalles>`
 * recibiendo el `FormArray` de líneas; cada línea lleva su propio almacén, que
 * nace precargado con el de la cabecera.
 *
 * La misma página cubre crear y editar: sin `:id` → alta; con `:id` → edición.
 */

@Component({
  selector: 'app-remision-form',
  standalone: true,
  imports: [
    CambiosSinGuardarComponent,
    MasInformacionComponent,
    ComercialDocumentoResumenComponent,
    ReactiveFormsModule,
    BreadcrumbComponent,
    ButtonModule,
    TabsModule,
    ConfirmDialogModule,
    DatePickerModule,
    MascaraFechaDirective,
    TextareaModule,
    FieldErrorComponent,
    FocusInvalidDirective,
    PageActionsComponent,
    ErpContactoSelectComponent,
    CrearTerceroDirective,
    ErpApiSelectComponent,
    ErpAsesorSelectComponent,
    ComercialDocumentoDetallesComponent,
  ],
  providers: [ConfirmationService],
  templateUrl: './remision-form.component.html',
  styleUrl: './remision-form.component.scss',
})
export class RemisionFormComponent implements OnInit, CanComponentDeactivate {
  private readonly fb = inject(FormBuilder);
  private readonly gateway = inject(ENTITY_DATA_GATEWAY);
  private readonly toast = inject(ToastService);
  private readonly formErrors = inject(FormErrorService);
  private readonly tenant = inject(TenantService);
  private readonly activeModule = inject(ActiveModuleStore);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly i18n = inject<I18nService<AppDict>>(I18nService);
  private readonly confirmation = inject(ConfirmationService);

  protected readonly t = this.i18n.t;

  /** Tabla de líneas: el padre le delega el flush y el conteo de pendientes. */
  private readonly detallesTable = viewChild(ComercialDocumentoDetallesComponent);

  /**
   * La tabla de líneas está guardando o resolviendo ítems (AIU). "Guardar" espera:
   * un segundo lote reenviaría líneas que todavía no tienen `id`.
   */
  protected readonly tablasOcupadas = computed(() => this.detallesTable()?.ocupado() ?? false);

  /** La remisión importa líneas pendientes solo de pedidos de cliente. */
  protected readonly importDocumentoTipoId = DOCUMENT_TYPE_ID.PEDIDO_CLIENTE;
  protected readonly sedeEndpoint = SEDE_ENDPOINT;
  protected readonly almacenEndpoint = SELECT_ENDPOINTS.almacen;

  /** Filtra el autocomplete de contacto a clientes. */
  protected readonly contactoParams = { cliente: 'True' } as const;

  /** Documento activo inyectado por `activeDocumentResolver` vía router binding. */
  readonly document = input.required<DocumentEntityConfig>();

  /** Id del documento a editar (route param `:id`). Ausente en modo alta. */
  readonly id = input<string>();

  /**
   * Cabecera pre-cargada por `editableDocumentResolver` (clave de ruta
   * `documentoEdit`). En edición llega ya resuelta y el form la reúsa en vez de
   * volver a pedirla; `null`/ausente en alta o si el resolver hizo fail-open.
   */
  readonly documentoEdit = input<unknown>();

  protected readonly isEditMode = computed(() => !!this.id());

  /**
   * En alta la sede auto-selecciona su primera opción (como la factura de
   * venta). En edición manda la del documento.
   */
  protected readonly primeraSugerida = computed(() => (this.isEditMode() ? null : 0));

  private readonly configuracionUsuario = inject(ConfiguracionUsuarioStore);

  /**
   * En alta se sugiere el valor por defecto del usuario (Configuración →
   * Usuario); si no tiene o ya no está en el catálogo, manda `suggestedIndex`.
   * La ruta `nuevo` la espera con `configuracionUsuarioResolver`.
   */
  protected readonly sedeSugerida = computed(() =>
    this.isEditMode() ? null : coincideConOpcion(this.configuracionUsuario.sede()),
  );
  protected readonly almacenSugerido = computed(() =>
    this.isEditMode() ? null : coincideConOpcion(this.configuracionUsuario.almacen()),
  );

  /** Id del documento como número (`null` en alta); alimenta la transacción por línea. */
  protected readonly documentId = computed(() => {
    const id = this.id();
    return id ? Number(id) : null;
  });
  protected readonly isSaving = signal(false);

  protected readonly breadcrumbItems = computed<readonly BreadcrumbItem[]>(() =>
    documentoBreadcrumb(
      this.activeModule,
      this.t(),
      this.tenant.currentSlug(),
      this.i18n.translate(this.document().displayNameKey),
      this.document().id,
      this.isEditMode() ? this.t().common.actions.edit : this.t().common.actions.new,
    ),
  );

  protected readonly form = this.fb.group({
    contacto: this.fb.control<ErpSelectOption | null>(null, Validators.required),
    fecha: this.fb.control<Date | null>(startOfToday(), Validators.required),
    sede: this.fb.control<ErpSelectOption | null>(null),
    almacen: this.fb.control<ErpSelectOption | null>(null),
    asesor: this.fb.control<ErpSelectOption | null>(null),
    comentario: this.fb.control<string | null>(null, Validators.maxLength(500)),
    detalles: new FormArray<ComercialDetalleGroup>([]),
  });

  /** Lista de precios del cliente elegido; cotiza cada ítem de la tabla de líneas. */
  protected precioListaId(): number | null {
    return precioListaDeContacto(this.form.controls.contacto.value);
  }

  /**
   * Resumen que calculó el backend con todas las líneas guardadas, leído de la
   * cabecera en edición. La tabla, paginada, parte de él; `null` en alta.
   */
  protected readonly resumenBase = signal<ResumenDocumento | null>(null);

  /** Unidades guardadas según la cabecera (`cantidadDesdeCabecera`), para la tabla paginada. */
  protected readonly cantidadBase = signal<number | null>(null);

  /** Fila «Total cantidad» del resumen: la cuenta la tabla, con lo que se edita. */
  protected readonly totalCantidad = computed(() => this.detallesTable()?.totalCantidad() ?? null);

  constructor() {
    // Al elegir cliente, sugiere su asesor asignado (en edición no aplica:
    // la cabecera se puebla con `emitEvent: false`).
    setupAsesorDesdeContacto({
      contacto: this.form.controls.contacto,
      asesor: this.form.controls.asesor,
      destroyRef: this.destroyRef,
    });

    // Al elegir cliente, sugiere su sede; si no tiene, la del usuario (en
    // edición la cabecera se puebla con `emitEvent: false`).
    setupSedeDesdeContacto({
      contacto: this.form.controls.contacto,
      sede: this.form.controls.sede,
      respaldo: () => (this.isEditMode() ? null : this.configuracionUsuario.sede()),
      destroyRef: this.destroyRef,
    });
  }

  ngOnInit(): void {
    const id = this.id();
    if (!id) return;
    // En edición la cabecera ya viene del resolver: la aplicamos sin red; las
    // líneas las trae la tabla. Sin resolved (fail-open) se pide la cabecera.
    const prefetched = this.documentoEdit();
    if (prefetched) {
      this.applyCabecera(prefetched as RemisionRead);
    } else {
      this.loadDocumento(Number(id));
    }
  }

  protected onSubmit(): void {
    if (this.form.invalid || this.form.pending || this.isSaving() || this.tablasOcupadas()) return;

    const id = this.id();
    this.isSaving.set(true);
    if (!id) {
      // Alta: las líneas viajan embebidas en el documento.
      this.persistCabecera(id);
      return;
    }

    // Edición: el backend no acepta las líneas en el documento, van por
    // `documento-detalle`. Se guardan sus cambios pendientes (bajas, altas y ediciones)
    // antes de la cabecera; si fallan, se avisa con el motivo del backend y no se sigue.
    guardarTablasEnSerie(this.tablasEnVivo(), this.toast)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        complete: () => this.persistCabecera(id),
        error: () => this.isSaving.set(false),
      });
  }

  /** Tablas que se guardan aparte del documento, en el orden en que se guardan. */
  private tablasEnVivo(): readonly TablaEnVivoDocumento[] {
    return [
      {
        tabla: this.detallesTable(),
        errorAlGuardar: this.t().entities.comercialDetalle.toasts.lineSaveError,
      },
    ];
  }

  /** Guarda la cabecera (create/update). Asume `isSaving` ya en `true`. */
  private persistCabecera(id: string | undefined): void {
    const toasts = this.t().entities.remision.form.toasts;
    // En edición se omiten los detalles del payload: van por `documento-detalle` y ya
    // los guardó `saveAll()` de la tabla.
    const payload = formValueToPayload(
      this.form.getRawValue(),
      this.document().documentTypeId,
      !id,
      this.document().lotes != null,
    );
    const operation = id
      ? this.gateway.update(this.document(), Number(id), payload)
      : this.gateway.create(this.document(), payload);

    operation.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (saved) => {
        this.isSaving.set(false);
        // Guardar limpia el estado "sucio": navegar a la ficha pasa por el guard
        // de salida y, sin esto, el camino feliz preguntaría por cambios ya guardados.
        this.form.markAsPristine();
        const ok = id ? toasts.editSuccess : toasts.createSuccess;
        this.toast.success(ok.title, ok.desc);
        // Guardar termina en la ficha del documento, para revisar lo que quedó
        // almacenado. En alta el id sale de la respuesta del backend; si no
        // viniera, se cae a la lista antes que navegar a una URL inválida.
        const savedId = id ?? extractDocumentoId(saved);
        if (savedId != null) this.navigateToDetail(savedId);
        else this.navigateToList();
      },
      error: (err: unknown) => {
        this.isSaving.set(false);
        const fail = id ? toasts.editError : toasts.createError;
        this.formErrors.handle(this.form, err, fail.title);
      },
    });
  }

  protected onCancel(): void {
    this.navigateToList();
  }

  /** Lo que se perdería al salir; lo leen el guard de salida y el aviso junto a "Guardar". */
  private cambios(): CambiosDocumento {
    return {
      form: this.form,
      // En alta nada persiste aparte: tocar una línea y salir también pierde trabajo.
      enAlta: !this.id(),
      pendingLines: this.detallesTable()?.pendingCount() ?? 0,
    };
  }

  /** Aviso "Cambios sin guardar" junto al botón. En alta todo está por guardar: no se muestra. */
  protected hayCambios(): boolean {
    return this.isEditMode() && hayCambiosSinGuardar(this.cambios());
  }

  /**
   * Guard de salida: si hay cambios sin guardar (cabecera o líneas), confirma antes
   * de abandonar. Guardar el documento persiste todo y deja el form limpio, así que
   * el camino feliz no pregunta.
   */
  canDeactivate(): boolean | Observable<boolean> {
    return canLeaveDocumentForm({
      ...this.cambios(),
      confirmation: this.confirmation,
      labels: this.t().entities.comercialDetalle,
      cancelLabel: this.t().common.actions.cancel,
    });
  }

  /**
   * Carga la cabecera (fallback si el resolver no la pre-cargó). Las líneas las
   * trae la tabla, de a una página (`paginada`).
   */
  private loadDocumento(id: number): void {
    this.gateway
      .getById(this.document(), id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (cabecera) => this.applyCabecera(cabecera as RemisionRead),
        error: () => this.notifyLoadError(),
      });
  }

  /** Pobla la cabecera en el form. `emitEvent: false`: no dispara efectos colaterales. */
  private applyCabecera(read: RemisionRead): void {
    this.form.patchValue(remisionToFormValue(read), { emitEvent: false });
    this.resumenBase.set(resumenDesdeCabecera(read));
    this.cantidadBase.set(cantidadDesdeCabecera(read));
  }

  private notifyLoadError(): void {
    const toasts = this.t().entities.remision.form.toasts;
    this.toast.error(toasts.loadError.title, toasts.loadError.desc);
  }

  /** Vuelve a la lista del documento activo, derivando la ruta de `routes.list`. */
  private navigateToList(): void {
    this.navigate(this.document().routes.list);
  }

  /** Abre la ficha del documento guardado (`routes.detail` + id). */
  private navigateToDetail(id: string | number): void {
    this.navigate(this.document().routes.detail, String(id));
  }

  /** Construye la ruta absoluta del documento dentro del tenant y el módulo. */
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
