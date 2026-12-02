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
import { Observable, finalize, forkJoin, of } from 'rxjs';
import { FormArray, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { ConfirmationService } from 'primeng/api';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { DatePickerModule } from 'primeng/datepicker';
import { TabsModule } from 'primeng/tabs';
import { TextareaModule } from 'primeng/textarea';
import {
  FieldErrorComponent,
  FocusInvalidDirective,
  PageActionsComponent,
  MascaraFechaDirective,
} from '@reddoc/ui';
import {
  DOCUMENTO_CLASE_ID,
  FormErrorService,
  SELECT_ENDPOINTS,
  I18nService,
  calcularResumen,
  startOfToday,
  TenantService,
  ToastService,
  comercialDetalleToFormValue,
  toLineaCalculo,
  type ComercialDetalleRead,
  type ComercialDetalleFormRawValue,
  precioListaDeContacto,
  calcularPagos,
  type PagoRead,
  DocumentoPagoService,
  type ResumenDocumento,
  lineasDesdeCabecera,
  resumenDesdeCabecera,
  cantidadDesdeCabecera,
  sumarCantidades,
  ConfiguracionUsuarioStore,
  coincideConOpcion,
} from '@reddoc/core';
import { BreadcrumbComponent, type BreadcrumbItem } from '@reddoc/feature-base';
import { ActiveModuleStore, currentModuleId, documentoBreadcrumb } from '@erp/core/erp-modules';
import { ErpContactoSelectComponent, ErpApiSelectComponent } from '@reddoc/ui';
import type { ErpSelectOption } from '@reddoc/core';
import {
  DocumentoDetalleService,
  ENTITY_DATA_GATEWAY,
  extractDocumentoId,
} from '@erp/core/module-config';
import type { DocumentEntityConfig } from '@erp/core/module-config';
import type { CanComponentDeactivate } from '@erp/core/guards/unsaved-changes.guard';
import {
  canLeaveDocumentForm,
  hayCambiosSinGuardar,
  type CambiosDocumento,
} from '@erp/core/guards/leave-document-form';
import { CambiosSinGuardarComponent } from '@erp/features/documentos/components/cambios-sin-guardar/cambios-sin-guardar.component';
import type { AppDict } from '@erp/i18n';
import { setupSedeDesdeContacto } from '@erp/features/documentos/comercial/sede-contacto';
import { ComercialDocumentoDetallesComponent } from '@erp/features/documentos/comercial/components/comercial-documento-detalles/comercial-documento-detalles.component';
import {
  createComercialDetalleGroup,
  type ComercialDetalleGroup,
} from '@erp/features/documentos/comercial/comercial-documento-detalle.form';
import { reemplazarFilas } from '@erp/features/documentos/form-array-filas';
import { ComercialDocumentoResumenComponent } from '@erp/features/documentos/comercial/components/comercial-documento-resumen/comercial-documento-resumen.component';
import { DocumentoPagosComponent } from '@erp/features/documentos/pagos/components/documento-pagos/documento-pagos.component';
import {
  guardarTablasEnSerie,
  pestanaConPrimerError,
  registrarPagosDeAlta,
  type TablaEnVivoDocumento,
} from '@erp/features/documentos/tablas-en-vivo';
import {
  createPagoGroup,
  type PagoFormRawValue,
  type PagoGroup,
} from '@erp/features/documentos/pagos/pago.form';
import { pagoReadToFormValue } from '@erp/features/documentos/pagos/pago.mapper';
import { notaVentaToFormValue, formValueToPayload } from '../../nota-documento.mapper';
import type { NotaVentaRead } from '../../nota-documento.model';
import {
  METODO_PAGO_ENDPOINT,
  METODO_PAGO_NO_DEFINIDO,
  SEDE_ENDPOINT,
} from '../../nota-documento.constants';
import { CargarLineasReferenciaComponent } from '@erp/features/documentos/comercial/components/cargar-lineas-referencia/cargar-lineas-referencia.component';
import { ErpDocumentoReferenciaSelectComponent } from '@erp/core/components/documento-referencia-select/erp-documento-referencia-select.component';
import { MasInformacionComponent } from '@erp/features/documentos/components/mas-informacion/mas-informacion.component';
import { CrearTerceroDirective } from '@erp/features/general/masters/contacto/crear-tercero.directive';

/**
 * Formulario de alta/edición de la **cabecera** de una nota de venta. Lo comparten
 * la nota crédito (2) y la nota débito (3): la cabecera es idéntica entre ellas y
 * lo único que las distingue —el `documento_tipo`— sale de la config inyectada.
 *
 * Camino A del enfoque híbrido: el documento vive sobre el endpoint genérico
 * `/api/general/documento`. El form recibe el `DocumentEntityConfig` por input
 * binding (resuelto por `activeDocumentResolver`) y deriva de él el
 * `documentTypeId`, el nombre visible y la ruta de la lista.
 *
 * Una nota de venta ajusta una factura de venta (`documento_referencia`) y, como
 * el POS, puede cobrarse en el acto: a la cabecera (cliente, fecha, sede, método
 * de pago, comentario) le suma la **sección de pagos** —compartida— y la **tabla
 * de detalles** comercial. La pestaña de pagos solo aparece si la config declara
 * `hasPagos` (la nota crédito sí, la débito no); los pagos no viajan en el documento:
 * transaccionan aparte contra `documento-pago`. Detalles / Pagos / Más información
 * van en tabs dentro de la card de la cabecera, con un único resumen debajo.
 *
 * La misma página cubre crear y editar: sin `:id` → alta; con `:id` → edición.
 */
@Component({
  selector: 'app-nota-documento-form',
  standalone: true,
  imports: [
    CambiosSinGuardarComponent,
    MasInformacionComponent,
    ReactiveFormsModule,
    BreadcrumbComponent,
    ButtonModule,
    ConfirmDialogModule,
    DatePickerModule,
    MascaraFechaDirective,
    TabsModule,
    TextareaModule,
    FieldErrorComponent,
    FocusInvalidDirective,
    PageActionsComponent,
    ErpContactoSelectComponent,
    CrearTerceroDirective,
    ErpApiSelectComponent,
    ErpDocumentoReferenciaSelectComponent,
    CargarLineasReferenciaComponent,
    ComercialDocumentoDetallesComponent,
    DocumentoPagosComponent,
    ComercialDocumentoResumenComponent,
  ],
  providers: [ConfirmationService],
  templateUrl: './nota-documento-form.component.html',
  styleUrl: './nota-documento-form.component.scss',
})
export class NotaDocumentoFormComponent implements OnInit, CanComponentDeactivate {
  private readonly fb = inject(FormBuilder);
  private readonly gateway = inject(ENTITY_DATA_GATEWAY);
  private readonly detalleService = inject(DocumentoDetalleService);
  private readonly toast = inject(ToastService);
  private readonly formErrors = inject(FormErrorService);
  private readonly tenant = inject(TenantService);
  private readonly activeModule = inject(ActiveModuleStore);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly i18n = inject<I18nService<AppDict>>(I18nService);
  private readonly confirmation = inject(ConfirmationService);
  private readonly pagoService = inject(DocumentoPagoService);

  protected readonly t = this.i18n.t;

  /** Tabla de líneas: el padre le delega el flush y el conteo de pendientes. */
  protected readonly detallesTable = viewChild(ComercialDocumentoDetallesComponent);

  /** Tabla de pagos: en edición se guarda con el documento; en alta registra los pagos al crear. */
  protected readonly pagosTable = viewChild(DocumentoPagosComponent);

  /** Guardado en curso en la tabla de líneas o la de pagos: el botón Guardar espera a que termine. */
  protected readonly tablasOcupadas = computed(
    () => (this.detallesTable()?.ocupado() ?? false) || (this.pagosTable()?.ocupado() ?? false),
  );

  /** Tab activo del bloque (Detalles / Pagos / Más información). */
  protected readonly activeTab = signal<'detalles' | 'pagos'>('detalles');

  /**
   * Control del form → pestaña que lo contiene, en orden de pantalla. Al guardar con
   * errores se abre la del primero, para que `libFocusInvalid` pueda llevar al campo.
   */
  private readonly pestanasPorControl: Readonly<Record<string, 'detalles' | 'pagos'>> = {
    detalles: 'detalles',
    pagos: 'pagos',
  };

  /**
   * ¿Se cobra en el acto? Lo declara la config (`hasPagos`): solo entonces hay
   * pestaña de pagos, filas de pagos en el resumen y pagos que cargar y registrar.
   */
  protected readonly conPagos = computed(() => this.document().hasPagos === true);

  protected readonly sedeEndpoint = SEDE_ENDPOINT;
  protected readonly almacenEndpoint = SELECT_ENDPOINTS.almacen;

  /**
   * La cabecera lleva almacén general (la nota crédito, como el ERP anterior; la
   * débito no). Las líneas muestran su almacén siempre.
   */
  protected readonly conAlmacenGeneral = computed(() => this.document().almacenGeneral === true);
  protected readonly metodoPagoEndpoint = METODO_PAGO_ENDPOINT;
  protected readonly conceptoCorreccionEndpoint = SELECT_ENDPOINTS.conceptoCorreccion;

  /**
   * Clase de nota con que se filtran los conceptos de corrección (cada nota tiene
   * los suyos); `null` ⇒ el documento no lleva el campo.
   */
  protected readonly conceptoCorreccionClaseId = computed(
    () => this.document().conceptoCorreccionClaseId ?? null,
  );
  protected readonly conceptoCorreccionParams = computed(() => ({
    documento_clase_id: String(this.conceptoCorreccionClaseId()),
  }));
  /**
   * Qué referencia la nota (`DocumentEntityConfig.referencia`). Sin declarar ⇒ una
   * factura de venta, opcional, como la nota crédito y la débito.
   */
  protected readonly referenciaDocumentoClaseId = computed(
    () => this.document().referencia?.documentoClaseId ?? DOCUMENTO_CLASE_ID.FACTURA_VENTA,
  );
  protected readonly referenciaRequerida = computed(
    () => this.document().referencia?.requerida === true,
  );
  protected readonly referenciaDocumentoTipoId = computed(
    () => this.document().referencia?.documentoTipoId ?? null,
  );

  /** El documento ofrece cargar las líneas de su factura referencia (la nota crédito). */
  protected readonly cargaLineasReferencia = computed(
    () => this.document().cargaLineasReferencia === true,
  );
  /** Filtra el autocomplete de contacto a clientes. */
  protected readonly contactoParams = { cliente: 'True' } as const;

  /** Cliente seleccionado: acota (y habilita) el select de documento referencia. */
  protected readonly contactoId = signal<number | null>(null);

  /** Documento activo inyectado por `activeDocumentResolver` vía router binding. */
  readonly document = input.required<DocumentEntityConfig>();

  /** Id del documento a editar (route param `:id`). Ausente en modo alta. */
  readonly id = input<string>();

  /**
   * Cabecera pre-cargada por `editableDocumentResolver` (clave de ruta
   * `documentoEdit`). En edición llega ya resuelta y el form la reúsa; `null`/
   * ausente en alta o si el resolver hizo fail-open.
   */
  readonly documentoEdit = input<unknown>();

  protected readonly isEditMode = computed(() => !!this.id());

  /**
   * En alta, el select de almacén auto-selecciona la primera bodega (como el
   * legacy): lo habitual es tener una sola. En edición manda la del documento.
   */
  protected readonly almacenSuggestedIndex = computed(() => (this.isEditMode() ? null : 0));

  /** En alta la sede arranca en la primera, como el almacén. */
  protected readonly sedeSuggestedIndex = this.almacenSuggestedIndex;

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

  /** En alta el método de pago arranca en "Instrumento no definido" (como la factura de venta). */
  protected readonly metodoPagoSugerido = computed(() =>
    this.isEditMode()
      ? null
      : (option: ErpSelectOption) => option['codigo'] === METODO_PAGO_NO_DEFINIDO,
  );

  /** Id del documento como número (`null` en alta); alimenta la transacción por línea. */
  protected readonly documentId = computed(() => {
    const id = this.id();
    return id ? Number(id) : null;
  });
  protected readonly isSaving = signal(false);

  /** Espejo reactivo de las líneas para calcular el total del documento. */
  protected readonly lines = signal<readonly ComercialDetalleFormRawValue[]>([]);

  /** Resumen del documento: lo pinta el aside bajo los tabs, igual en Detalles y Pagos. */
  protected readonly resumen = computed(
    () => this.detallesTable()?.resumen() ?? calcularResumen(this.lines().map(toLineaCalculo)),
  );

  /** Total del documento: contra él se validan y se prellenan los pagos. */
  protected readonly totalGeneral = computed(() => this.resumen().total);

  /** Número de líneas del documento (fila «Total líneas» del resumen). */
  protected readonly totalLineas = computed(
    () => this.detallesTable()?.conteoLineas() ?? this.lines().length,
  );

  /** Espejo reactivo de los pagos para el resumen y la validación del guardado. */
  protected readonly pagosLines = signal<readonly PagoFormRawValue[]>([]);

  /** Recibido, saldo y exceso de los pagos frente al total. */
  protected readonly pagosResumen = computed(() =>
    calcularPagos(this.pagosLines(), this.totalGeneral()),
  );

  /**
   * `true` cuando lo recibido supera el total. No bloquea guardar —el backend lo frena
   * al aprobar—: tiñe la pestaña y el resumen avisa que no se podrá aprobar.
   */
  protected readonly pagosExceden = computed(() => this.pagosResumen().excede);

  /**
   * Nombre del documento activo (Nota crédito, Nota débito…). La página la
   * comparte la familia: el título sale de la config, no de un literal i18n.
   */
  protected readonly documentName = computed(() =>
    this.i18n.translate(this.document().displayNameKey),
  );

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
    documento_referencia: this.fb.control<ErpSelectOption | null>({ value: null, disabled: true }),
    sede: this.fb.control<ErpSelectOption | null>(null),
    almacen: this.fb.control<ErpSelectOption | null>(null),
    metodo_pago: this.fb.control<ErpSelectOption | null>(null, Validators.required),
    documento_concepto_correccion: this.fb.control<ErpSelectOption | null>(null),
    comentario: this.fb.control<string | null>(null, Validators.maxLength(500)),
    detalles: new FormArray<ComercialDetalleGroup>([]),
    pagos: new FormArray<PagoGroup>([]),
  });

  constructor() {
    // Al elegir cliente, sugiere su sede; si no tiene, la del usuario (en
    // edición la cabecera se puebla con `emitEvent: false`).
    setupSedeDesdeContacto({
      contacto: this.form.controls.contacto,
      sede: this.form.controls.sede,
      respaldo: () => (this.isEditMode() ? null : this.configuracionUsuario.sede()),
      destroyRef: this.destroyRef,
    });

    // El documento referencia depende del cliente: al cambiarlo se acota su lista
    // (vía `referenciaParams`), se habilita el control y se limpia la referencia
    // previa (pertenecía a otro cliente).
    this.form.controls.contacto.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((contacto) => this.onContactoChange(contacto?.id ?? null));

    // Espejo reactivo de las líneas para el total del documento.
    this.form.controls.detalles.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.lines.set(this.form.controls.detalles.getRawValue()));

    // Espejo reactivo de los pagos para el resumen y la validación del guardado.
    this.form.controls.pagos.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.pagosLines.set(this.form.controls.pagos.getRawValue()));
  }

  /** Getter tipado del `FormArray` de pagos (para el chip de la pestaña y la carga). */
  protected get pagos(): FormArray<PagoGroup> {
    return this.form.controls.pagos;
  }

  /** Lista de precios del cliente elegido; cotiza cada ítem de la tabla de líneas. */
  protected precioListaId(): number | null {
    return precioListaDeContacto(this.form.controls.contacto.value);
  }

  /**
   * Resumen y número de líneas que calculó el backend con todas las líneas
   * guardadas, leídos de la cabecera en edición; `null` en alta.
   */
  protected readonly resumenBase = signal<ResumenDocumento | null>(null);

  /** Unidades guardadas según la cabecera (`cantidadDesdeCabecera`), para la tabla paginada. */
  protected readonly cantidadBase = signal<number | null>(null);

  /** Fila «Total cantidad» del resumen: la cuenta la tabla, con lo que se edita. */
  protected readonly totalCantidad = computed(
    () => this.detallesTable()?.totalCantidad() ?? sumarCantidades(this.lines()),
  );
  protected readonly lineasBase = signal<number | null>(null);

  /** Líneas guardadas en camino cuando la tabla no pagina y las trae todas. */
  protected readonly cargandoLineas = signal(false);

  /**
   * La tabla pagina sus líneas solo si la cabecera trae el resumen y el número
   * de líneas (`cantidad_detalles`, para «Total líneas»). Si faltara alguno
   * se traen todas las líneas, como antes.
   */
  protected readonly paginada = computed(
    () => this.resumenBase() !== null && this.lineasBase() !== null,
  );

  ngOnInit(): void {
    // El concepto de corrección es obligatorio donde el documento lo lleva; la config llega por input, así que la regla se fija aquí y no al crear el form.
    if (this.conceptoCorreccionClaseId() != null) {
      const concepto = this.form.controls.documento_concepto_correccion;
      concepto.addValidators(Validators.required);
      concepto.updateValueAndValidity({ emitEvent: false });
    }
    // Igual con la referencia: la nota de ajuste POS no existe sin la factura que ajusta.
    if (this.referenciaRequerida()) {
      const referencia = this.form.controls.documento_referencia;
      referencia.addValidators(Validators.required);
      referencia.updateValueAndValidity({ emitEvent: false });
    }

    const id = this.id();
    if (!id) return;
    // En edición la cabecera ya viene del resolver: la aplicamos sin red y solo
    // pedimos líneas y pagos. Sin resolved (fail-open) cae a la carga completa.
    const prefetched = this.documentoEdit();
    if (prefetched) {
      this.applyCabecera(prefetched as NotaVentaRead);
      this.loadLineas(Number(id));
    } else {
      this.loadDocumento(Number(id));
    }
  }

  protected onSubmit(): void {
    if (this.isSaving() || this.tablasOcupadas()) return;
    if (this.form.invalid || this.form.pending) {
      // `libFocusInvalid` marca todo como tocado y lleva al primer campo con error, pero
      // un panel inactivo está oculto: antes se abre la pestaña que lo contiene.
      const pestana = pestanaConPrimerError(this.form, this.pestanasPorControl);
      if (pestana) this.activeTab.set(pestana);
      return;
    }

    const id = this.id();
    if (!id) {
      // Alta: las líneas viajan embebidas; los pagos se registran al crear.
      this.isSaving.set(true);
      this.persistCabecera(id);
      return;
    }

    // Edición: líneas y pagos transaccionan aparte, así que antes de guardar el
    // documento se persisten sus pendientes (el form ya es válido: no hay incompletos).
    const tablas = this.tablasEnVivo();

    this.isSaving.set(true);
    // Flush silencioso y en serie (líneas, luego pagos): el éxito lo confirma el toast
    // del documento; el helper solo reporta la tabla que falle.
    guardarTablasEnSerie(tablas, this.toast)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        complete: () => this.persistCabecera(id),
        error: () => this.isSaving.set(false),
      });
  }

  /** Tablas que se guardan aparte del documento, en el orden en que se guardan. */
  private tablasEnVivo(): readonly TablaEnVivoDocumento[] {
    const { comercialDetalle, documentoPago } = this.t().entities;
    return [
      { tabla: this.detallesTable(), errorAlGuardar: comercialDetalle.toasts.lineSaveError },
      {
        tabla: this.conPagos() ? this.pagosTable() : undefined,
        errorAlGuardar: documentoPago.toasts.saveError,
      },
    ];
  }

  /** Guarda la cabecera (create/update). Asume `isSaving` ya en `true`. */
  private persistCabecera(id: string | undefined): void {
    const toasts = this.t().entities.notaVenta.form.toasts;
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
        // Guardar limpia el estado "sucio": navegar a la ficha pasa por el guard
        // de salida y, sin esto, el camino feliz preguntaría por cambios ya guardados.
        this.form.markAsPristine();
        const ok = id ? toasts.editSuccess : toasts.createSuccess;
        this.toast.success(ok.title, ok.desc);
        // Guardar termina en la ficha del documento, para revisar lo que quedó
        // almacenado. En alta el id sale de la respuesta del backend; si no
        // viniera, se cae a la lista antes que navegar a una URL inválida.
        const savedId = id ?? extractDocumentoId(saved);
        if (savedId == null) {
          this.isSaving.set(false);
          this.navigateToList();
          return;
        }
        // Alta: los pagos no viajan embebidos, se registran contra el documento recién
        // creado. Si alguno falla el documento ya existe: el helper avisa con el motivo
        // del backend y se abre igual su ficha, desde donde se edita para agregarlos.
        registrarPagosDeAlta(
          id || !this.conPagos() ? undefined : this.pagosTable(),
          Number(savedId),
          this.toast,
          this.t().entities.documentoPago.toasts.noRegistrados,
        )
          .pipe(takeUntilDestroyed(this.destroyRef))
          .subscribe({
            complete: () => {
              this.isSaving.set(false);
              this.navigateToDetail(savedId);
            },
          });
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
    const pagosPendientes = this.conPagos() ? (this.pagosTable()?.pendingCount() ?? 0) : 0;
    return {
      form: this.form,
      pendingLines: (this.detallesTable()?.pendingCount() ?? 0) + pagosPendientes,
      // En edición los pagos transaccionan aparte, como las líneas: los cuenta `pendingLines`.
      lineControls: ['detalles', 'pagos'],
      // En alta nada persiste aparte: tocar una línea o un pago y salir también pierde trabajo.
      enAlta: !this.id(),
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
   * Carga completa (cabecera + líneas + pagos). La cabecera no embebe líneas ni
   * pagos: se traen aparte de `documento-detalle` y `documento-pago`. Se usa como
   * fallback de la carga inicial.
   */
  private loadDocumento(id: number): void {
    forkJoin({
      cabecera: this.gateway.getById(this.document(), id),
      pagos: this.listarPagos(id),
    })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: ({ cabecera, pagos }) => {
          this.applyCabecera(cabecera as NotaVentaRead);
          this.populatePagos(pagos);
          if (!this.paginada()) this.loadTodasLasLineas(id);
        },
        error: () => this.notifyLoadError(),
      });
  }

  /**
   * Carga los pagos y, si la tabla no pagina, todas las líneas (la cabecera ya la
   * aportó el resolver). Paginada, las líneas las trae la tabla.
   */
  private loadLineas(id: number): void {
    this.cargandoLineas.set(!this.paginada());
    forkJoin({
      lineas: this.paginada()
        ? of(null)
        : this.detalleService.listarPorDocumento<ComercialDetalleRead>(id),
      pagos: this.listarPagos(id),
    })
      .pipe(
        finalize(() => this.cargandoLineas.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: ({ lineas, pagos }) => {
          if (lineas) this.populateLineas(lineas);
          this.populatePagos(pagos);
        },
        error: () => this.notifyLoadError(),
      });
  }

  /** Todas las líneas, para cuando la tabla no pagina (ver `paginada`). */
  private loadTodasLasLineas(id: number): void {
    this.cargandoLineas.set(true);
    this.detalleService
      .listarPorDocumento<ComercialDetalleRead>(id)
      .pipe(
        finalize(() => this.cargandoLineas.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (lineas) => this.populateLineas(lineas),
        error: () => this.notifyLoadError(),
      });
  }

  /** Pagos del documento; la nota que no se cobra en el acto no los pide. */
  private listarPagos(id: number): Observable<readonly PagoRead[]> {
    return this.conPagos() ? this.pagoService.listarPorDocumento(id) : of([]);
  }

  /**
   * Pobla la cabecera en el form. `emitEvent: false`: no disparar el efecto de
   * cambio de cliente (que limpiaría la referencia recién cargada). Como el patch
   * no emite, sincronizamos el estado del select de referencia a mano. Los pagos no
   * vienen en la cabecera: se traen de `documento-pago` junto con las líneas.
   */
  private applyCabecera(read: NotaVentaRead): void {
    this.form.patchValue(notaVentaToFormValue(read), { emitEvent: false });
    this.resumenBase.set(resumenDesdeCabecera(read));
    this.cantidadBase.set(cantidadDesdeCabecera(read));
    this.lineasBase.set(lineasDesdeCabecera(read));
    this.syncReferenciaState();
  }

  /**
   * Sincroniza el estado del select de documento referencia con el cliente
   * cargado (sin limpiar la referencia). Se usa al poblar en edición, donde el
   * patch no emitió eventos.
   */
  private syncReferenciaState(): void {
    const id = this.form.controls.contacto.value?.id ?? null;
    this.contactoId.set(id);
    const ref = this.form.controls.documento_referencia;
    if (id == null) ref.disable({ emitEvent: false });
    else ref.enable({ emitEvent: false });
  }

  /** Reacciona a un cambio de cliente hecho por el usuario. */
  private onContactoChange(id: number | null): void {
    this.contactoId.set(id);
    const ref = this.form.controls.documento_referencia;
    // La referencia previa pertenecía a otro cliente: se descarta.
    ref.setValue(null, { emitEvent: false });
    if (id == null) ref.disable({ emitEvent: false });
    else ref.enable({ emitEvent: false });
  }

  /** Reemplaza el `FormArray` de pagos con los del backend (anulados incluidos, de solo lectura). */
  private populatePagos(pagos: readonly PagoRead[]): void {
    const arr = this.form.controls.pagos;
    arr.clear();
    for (const pago of pagos) arr.push(createPagoGroup(pagoReadToFormValue(pago)));
  }

  /** Reemplaza el FormArray de detalles con las líneas recibidas. */
  private populateLineas(lineas: readonly ComercialDetalleRead[]): void {
    const detalles = this.form.controls.detalles;
    reemplazarFilas(
      detalles,
      lineas.map((line) => createComercialDetalleGroup(comercialDetalleToFormValue(line))),
    );
    this.lines.set(detalles.getRawValue());
  }

  private notifyLoadError(): void {
    const toasts = this.t().entities.notaVenta.form.toasts;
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
