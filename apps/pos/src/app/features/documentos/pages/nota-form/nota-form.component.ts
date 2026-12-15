import {
  Component,
  DestroyRef,
  type OnInit,
  computed,
  effect,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { type Observable, finalize, forkJoin, of } from 'rxjs';
import { FormArray, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { ConfirmationService } from 'primeng/api';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { DatePickerModule } from 'primeng/datepicker';
import { TabsModule } from 'primeng/tabs';
import { TextareaModule } from 'primeng/textarea';
import {
  ErpApiSelectComponent,
  ErpContactoSelectComponent,
  FieldErrorComponent,
  FocusInvalidDirective,
  MascaraFechaDirective,
  PageActionsComponent,
} from '@reddoc/ui';
import {
  ConfiguracionUsuarioStore,
  DocumentoDetalleService,
  DocumentoPagoService,
  ENTITY_DATA_GATEWAY,
  FormErrorService,
  I18nService,
  MODELO,
  ModelPermissionsService,
  SELECT_ENDPOINTS,
  TenantService,
  ToastService,
  calcularPagos,
  calcularResumen,
  cantidadDesdeCabecera,
  coincideConOpcion,
  comercialDetalleToFormValue,
  documentoContactoToOption,
  extractDocumentoId,
  formatFechaCorta,
  lineasDesdeCabecera,
  pagoReadToFormValue,
  precioListaDeContacto,
  resumenDesdeCabecera,
  startOfToday,
  sumarCantidades,
  toLineaCalculo,
  type ComercialDetalleFormRawValue,
  type ComercialDetalleRead,
  type DocumentEntityConfig,
  type ErpSelectOption,
  type PagoFormRawValue,
  type PagoRead,
  type PosDocumentoRead,
  type ResumenDocumento,
} from '@reddoc/core';
import {
  canLeaveDocumentForm,
  createComercialDetalleGroup,
  createPagoGroup,
  guardarTablasEnSerie,
  hayCambiosSinGuardar,
  notaVentaFormToPayload,
  notaVentaToFormValue,
  pestanaConPrimerError,
  reemplazarFilas,
  registrarPagosDeAlta,
  setupSedeDesdeContacto,
  type CambiosDocumento,
  type CanComponentDeactivate,
  type ComercialDetalleGroup,
  type NotaVentaRead,
  type PagoGroup,
  type TablaEnVivoDocumento,
} from '@reddoc/core/formulario';
import { BreadcrumbComponent, type BreadcrumbItem } from '@reddoc/feature-base';
import {
  CambiosSinGuardarComponent,
  ComercialDocumentoResumenComponent,
  DocumentoPagosComponent,
  ErpDocumentoReferenciaSelectComponent,
  MasInformacionComponent,
} from '@reddoc/feature-documentos';
import type { AppDict } from '@pos/i18n';
import { documentoPorTipo, type DocumentoPos } from '../../documentos.config';
import { METODO_PAGO_NO_DEFINIDO } from '../../documentos.constants';
import { LineasDocumentoComponent } from '../../components/lineas-documento/lineas-documento.component';
import { CargarLineasReferenciaComponent } from '../../components/cargar-lineas-referencia/cargar-lineas-referencia.component';
import { ClienteRapidoDialogComponent } from '../../../vender/cliente/components/cliente-rapido-dialog/cliente-rapido-dialog.component';

/** Pestaña del bloque de líneas. */
type Pestana = 'detalles' | 'pagos';

/**
 * Alta y edición de una **nota de ajuste POS** o una **devolución POS** desde la
 * sección Documentos. Es el formulario de notas del ERP (`NotaDocumentoFormComponent`)
 * con la navegación del POS: cliente, fecha, factura de referencia (con «Cargar
 * líneas»), método de pago, concepto de corrección (la nota de ajuste), sede,
 * almacén y comentario; líneas y pagos en pestañas y el resumen debajo.
 *
 * «Devolver» en la ficha de una factura abre `…/nuevo?factura=<id>`: la nota
 * arranca con el cliente, la sede, el almacén y el método de pago de la factura,
 * la factura elegida y sus líneas y pagos cargados. Desde ahí se ajusta como
 * cualquier nota.
 *
 * Sin `:id` → alta; con `:id` → edición, protegida por `documentoEditableResolver`.
 */
@Component({
  selector: 'app-nota-form',
  imports: [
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
    ErpApiSelectComponent,
    ErpDocumentoReferenciaSelectComponent,
    CambiosSinGuardarComponent,
    MasInformacionComponent,
    DocumentoPagosComponent,
    ComercialDocumentoResumenComponent,
    LineasDocumentoComponent,
    CargarLineasReferenciaComponent,
    ClienteRapidoDialogComponent,
  ],
  providers: [ConfirmationService],
  host: { class: 'flex flex-col gap-6' },
  templateUrl: './nota-form.component.html',
})
export class NotaFormComponent implements OnInit, CanComponentDeactivate {
  private readonly fb = inject(FormBuilder);
  private readonly gateway = inject(ENTITY_DATA_GATEWAY);
  private readonly detalleService = inject(DocumentoDetalleService);
  private readonly pagoService = inject(DocumentoPagoService);
  private readonly toast = inject(ToastService);
  private readonly formErrors = inject(FormErrorService);
  private readonly tenant = inject(TenantService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly i18n = inject<I18nService<AppDict>>(I18nService);
  private readonly confirmation = inject(ConfirmationService);
  private readonly permisos = inject(ModelPermissionsService);
  private readonly configuracionUsuario = inject(ConfiguracionUsuarioStore);

  protected readonly t = this.i18n.t;

  /** El documento, desde el `data` de la ruta. */
  readonly documento = input.required<DocumentoPos>();

  /** Id de la nota a editar (route param `:id`). Ausente en alta. */
  readonly id = input<string>();

  /** Factura que se devuelve (query param `factura`), al llegar desde «Devolver». */
  readonly factura = input<string>();

  /** Cabecera que ya leyó `documentoEditableResolver`; ausente en alta o si falló la lectura. */
  readonly documentoEdit = input<NotaVentaRead | null>();

  protected readonly config = computed(() => this.documento().config);
  protected readonly titulo = computed(() => this.t().layout.nav[this.documento().navKey]);

  protected readonly detallesTable = viewChild(LineasDocumentoComponent);
  protected readonly pagosTable = viewChild(DocumentoPagosComponent);
  private readonly cargarLineas = viewChild(CargarLineasReferenciaComponent);
  private readonly contactoSelect = viewChild(ErpContactoSelectComponent);

  protected readonly tablasOcupadas = computed(
    () => (this.detallesTable()?.ocupado() ?? false) || (this.pagosTable()?.ocupado() ?? false),
  );

  protected readonly activeTab = signal<Pestana>('detalles');

  private readonly pestanasPorControl: Readonly<Record<string, Pestana>> = {
    detalles: 'detalles',
    pagos: 'pagos',
  };

  /** ¿Se cobra en el acto? Solo entonces hay pestaña de pagos (`hasPagos`). */
  protected readonly conPagos = computed(() => this.config().hasPagos === true);

  /** La cabecera lleva almacén general: lo heredan las líneas nuevas. */
  protected readonly conAlmacenGeneral = computed(() => this.config().almacenGeneral === true);

  protected readonly sedeEndpoint = SELECT_ENDPOINTS.sede;
  protected readonly almacenEndpoint = SELECT_ENDPOINTS.almacen;
  protected readonly metodoPagoEndpoint = SELECT_ENDPOINTS.metodoPago;
  protected readonly conceptoCorreccionEndpoint = SELECT_ENDPOINTS.conceptoCorreccion;

  /** Clase con que se filtran los conceptos de corrección; `null` ⇒ la nota no lo lleva. */
  protected readonly conceptoCorreccionClaseId = computed(
    () => this.config().conceptoCorreccionClaseId ?? null,
  );
  protected readonly conceptoCorreccionParams = computed(() => ({
    documento_clase_id: String(this.conceptoCorreccionClaseId()),
  }));

  /** Qué factura referencia la nota (`DocumentEntityConfig.referencia`). */
  protected readonly referenciaDocumentoClaseId = computed(
    () => this.config().referencia?.documentoClaseId ?? 0,
  );
  protected readonly referenciaRequerida = computed(
    () => this.config().referencia?.requerida === true,
  );
  protected readonly referenciaDocumentoTipoId = computed(
    () => this.config().referencia?.documentoTipoId ?? null,
  );
  protected readonly cargaLineasReferencia = computed(
    () => this.config().cargaLineasReferencia === true,
  );

  /** Filtra el autocomplete de contacto a clientes. */
  protected readonly contactoParams = { cliente: 'True' } as const;

  /** Cliente seleccionado: acota (y habilita) el select de la factura. */
  protected readonly contactoId = signal<number | null>(null);

  /** Cliente rápido de la caja abierto desde «Crear tercero». */
  protected readonly creandoCliente = signal(false);

  protected readonly isEditMode = computed(() => !!this.id());

  /** En alta, sede y almacén sugieren su primera opción; en edición manda la del documento. */
  protected readonly primeraOpcionSugerida = computed(() => (this.isEditMode() ? null : 0));

  protected readonly sedeSugerida = computed(() =>
    this.isEditMode() ? null : coincideConOpcion(this.configuracionUsuario.sede()),
  );
  protected readonly almacenSugerido = computed(() =>
    this.isEditMode() ? null : coincideConOpcion(this.configuracionUsuario.almacen()),
  );

  /** En alta el método de pago arranca en "Instrumento no definido" (código DIAN `1`). */
  protected readonly metodoPagoSugerido = computed(() =>
    this.isEditMode()
      ? null
      : (option: ErpSelectOption) => option['codigo'] === METODO_PAGO_NO_DEFINIDO,
  );

  protected readonly documentId = computed(() => {
    const id = this.id();
    return id ? Number(id) : null;
  });
  protected readonly isSaving = signal(false);

  protected readonly lines = signal<readonly ComercialDetalleFormRawValue[]>([]);

  protected readonly resumen = computed(
    () => this.detallesTable()?.resumen() ?? calcularResumen(this.lines().map(toLineaCalculo)),
  );

  protected readonly totalGeneral = computed(() => this.resumen().total);

  protected readonly totalLineas = computed(
    () => this.detallesTable()?.conteoLineas() ?? this.lines().length,
  );

  protected readonly pagosLines = signal<readonly PagoFormRawValue[]>([]);

  protected readonly pagosResumen = computed(() =>
    calcularPagos(this.pagosLines(), this.totalGeneral()),
  );

  /** Lo recibido supera el total: no bloquea guardar, pero el backend no dejará aprobar. */
  protected readonly pagosExceden = computed(() => this.pagosResumen().excede);

  protected readonly breadcrumbItems = computed<readonly BreadcrumbItem[]>(() => {
    const slug = this.tenant.currentSlug();
    const { actions } = this.t().common;
    return [
      { label: this.t().layout.secciones.documentos },
      {
        label: this.titulo(),
        routerLink: slug ? ['/t', slug, ...this.config().routes.list.split('/')] : undefined,
      },
      { label: this.isEditMode() ? actions.edit : actions.new },
    ];
  });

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

  protected readonly resumenBase = signal<ResumenDocumento | null>(null);
  protected readonly cantidadBase = signal<number | null>(null);
  protected readonly lineasBase = signal<number | null>(null);

  protected readonly totalCantidad = computed(
    () => this.detallesTable()?.totalCantidad() ?? sumarCantidades(this.lines()),
  );

  /** Líneas guardadas, o la factura que se devuelve, en camino. */
  protected readonly cargandoLineas = signal(false);

  protected readonly paginada = computed(
    () => this.resumenBase() !== null && this.lineasBase() !== null,
  );

  constructor() {
    setupSedeDesdeContacto({
      contacto: this.form.controls.contacto,
      sede: this.form.controls.sede,
      respaldo: () => (this.isEditMode() ? null : this.configuracionUsuario.sede()),
      destroyRef: this.destroyRef,
    });

    // La factura depende del cliente: al cambiarlo se acota su lista, se habilita
    // el control y se limpia la factura previa (era de otro cliente).
    this.form.controls.contacto.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((contacto) => this.onContactoChange(contacto?.id ?? null));

    this.form.controls.detalles.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.lines.set(this.form.controls.detalles.getRawValue()));
    this.form.controls.pagos.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.pagosLines.set(this.form.controls.pagos.getRawValue()));

    // «Crear tercero» al pie del selector de cliente, si el usuario puede crear contactos.
    this.permisos.load(MODELO.general.contacto).pipe(takeUntilDestroyed()).subscribe();
    effect(() => {
      const select = this.contactoSelect();
      if (!select) return;
      select.createLabel.set(this.t().vender.carrito.nuevoCliente);
      select.allowCreate.set(this.permisos.allows(MODELO.general.contacto, 'crear'));
    });
  }

  protected get pagos(): FormArray<PagoGroup> {
    return this.form.controls.pagos;
  }

  protected precioListaId(): number | null {
    return precioListaDeContacto(this.form.controls.contacto.value);
  }

  protected onClienteCreado(cliente: ErpSelectOption): void {
    this.contactoSelect()?.selectCreated(cliente);
  }

  ngOnInit(): void {
    // Concepto y referencia son obligatorios donde la nota los lleva; la config
    // llega por input, así que la regla se fija aquí y no al crear el form.
    if (this.conceptoCorreccionClaseId() != null) {
      const concepto = this.form.controls.documento_concepto_correccion;
      concepto.addValidators(Validators.required);
      concepto.updateValueAndValidity({ emitEvent: false });
    }
    if (this.referenciaRequerida()) {
      const referencia = this.form.controls.documento_referencia;
      referencia.addValidators(Validators.required);
      referencia.updateValueAndValidity({ emitEvent: false });
    }

    const id = this.id();
    if (!id) {
      const facturaId = Number(this.factura());
      if (Number.isInteger(facturaId) && facturaId > 0) this.devolverFactura(facturaId);
      return;
    }
    const prefetched = this.documentoEdit();
    if (prefetched) {
      this.applyCabecera(prefetched);
      this.loadLineas(Number(id));
    } else {
      this.loadDocumento(Number(id));
    }
  }

  protected onSubmit(): void {
    if (this.isSaving() || this.tablasOcupadas()) return;
    if (this.form.invalid || this.form.pending) {
      const pestana = pestanaConPrimerError(this.form, this.pestanasPorControl);
      if (pestana) this.activeTab.set(pestana);
      return;
    }

    const id = this.id();
    this.isSaving.set(true);
    if (!id) {
      this.persistCabecera(id);
      return;
    }
    guardarTablasEnSerie(this.tablasEnVivo(), this.toast)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        complete: () => this.persistCabecera(id),
        error: () => this.isSaving.set(false),
      });
  }

  private tablasEnVivo(): readonly TablaEnVivoDocumento[] {
    return [
      {
        tabla: this.detallesTable(),
        errorAlGuardar: this.t().documentos.lineas.toasts.lineSaveError,
      },
      {
        tabla: this.conPagos() ? this.pagosTable() : undefined,
        errorAlGuardar: this.t().formularioDocumento.documentoPago.toasts.saveError,
      },
    ];
  }

  /** Guarda la cabecera (create/update). Asume `isSaving` ya en `true`. */
  private persistCabecera(id: string | undefined): void {
    const toasts = this.t().documentos.formulario.toasts;
    const config = this.config();
    const payload = notaVentaFormToPayload(
      this.form.getRawValue(),
      config.documentTypeId,
      !id,
      config.lotes != null,
    );
    const operation = id
      ? this.gateway.update(config, Number(id), payload)
      : this.gateway.create(config, payload);

    operation.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (saved) => {
        this.form.markAsPristine();
        const ok = id ? toasts.editSuccess : toasts.createSuccess;
        this.toast.success(ok.title, ok.desc);
        const savedId = id ?? extractDocumentoId(saved);
        if (savedId == null) {
          this.isSaving.set(false);
          this.navegar(config.routes.list);
          return;
        }
        registrarPagosDeAlta(
          id || !this.conPagos() ? undefined : this.pagosTable(),
          Number(savedId),
          this.toast,
          this.t().formularioDocumento.documentoPago.toasts.noRegistrados,
        )
          .pipe(takeUntilDestroyed(this.destroyRef))
          .subscribe({
            complete: () => {
              this.isSaving.set(false);
              this.navegar(config.routes.detail, String(savedId));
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

  /** Volver: a la factura si se llegó desde «Devolver»; si no, al listado. */
  protected onCancel(): void {
    const facturaId = this.factura();
    const factura = this.facturaConfig();
    if (!this.isEditMode() && facturaId && factura) {
      this.navegar(factura.routes.detail, facturaId);
      return;
    }
    this.navegar(this.config().routes.list);
  }

  private cambios(): CambiosDocumento {
    const pagosPendientes = this.conPagos() ? (this.pagosTable()?.pendingCount() ?? 0) : 0;
    return {
      form: this.form,
      pendingLines: (this.detallesTable()?.pendingCount() ?? 0) + pagosPendientes,
      lineControls: ['detalles', 'pagos'],
      enAlta: !this.id(),
    };
  }

  protected hayCambios(): boolean {
    return this.isEditMode() && hayCambiosSinGuardar(this.cambios());
  }

  canDeactivate(): boolean | Observable<boolean> {
    return canLeaveDocumentForm({
      ...this.cambios(),
      confirmation: this.confirmation,
      labels: this.t().documentos.formulario.salir,
      cancelLabel: this.t().common.actions.cancel,
    });
  }

  /**
   * «Devolver»: la nota nace con el cliente, la sede, el almacén y el método de
   * pago de la factura, la factura elegida y sus líneas y pagos cargados.
   */
  private devolverFactura(facturaId: number): void {
    const facturaConfig = this.facturaConfig();
    if (!facturaConfig) return;
    this.cargandoLineas.set(true);
    this.gateway
      .getById(facturaConfig, facturaId)
      .pipe(
        finalize(() => this.cargandoLineas.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (leida) => {
          const factura = leida as PosDocumentoRead;
          // Solo se devuelve lo que se vendió (la ficha ya no ofrece «Devolver» en
          // otro caso): por URL, la nota queda en blanco y se elige la factura.
          if (!factura.estado_aprobado || factura.estado_anulado) return;
          const { controls } = this.form;
          // Con evento: habilita el select de la factura, como al elegir el cliente.
          controls.contacto.setValue(documentoContactoToOption(factura));
          const opcion = (id: number | null | undefined, nombre: string | null | undefined) =>
            id != null ? { id, nombre: nombre ?? '' } : null;
          const sede = opcion(factura.sede, factura.sede_nombre);
          if (sede) controls.sede.setValue(sede, { emitEvent: false });
          const almacen = opcion(factura.almacen, factura.almacen_nombre);
          if (almacen && this.conAlmacenGeneral()) {
            controls.almacen.setValue(almacen, { emitEvent: false });
          }
          const metodo = opcion(factura.metodo_pago, factura.metodo_pago_nombre);
          if (metodo) controls.metodo_pago.setValue(metodo, { emitEvent: false });
          controls.documento_referencia.setValue({
            id: facturaId,
            nombre: referenciaEtiqueta(factura, facturaId),
          });
          this.cargarLineas()?.cargarDe(facturaId);
        },
        error: () => this.alFallarCarga(),
      });
  }

  /** Config de la factura que la nota corrige, según el tipo de su `referencia`. */
  private facturaConfig(): DocumentEntityConfig | null {
    const tipo = this.config().referencia?.documentoTipoId;
    return tipo == null ? null : (documentoPorTipo(tipo)?.config ?? null);
  }

  private loadDocumento(id: number): void {
    forkJoin({
      cabecera: this.gateway.getById(this.config(), id),
      pagos: this.listarPagos(id),
    })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: ({ cabecera, pagos }) => {
          this.applyCabecera(cabecera as NotaVentaRead);
          this.populatePagos(pagos);
          if (!this.paginada()) this.loadTodasLasLineas(id);
        },
        error: () => this.alFallarCarga(),
      });
  }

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
        error: () => this.alFallarCarga(),
      });
  }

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
        error: () => this.alFallarCarga(),
      });
  }

  private listarPagos(id: number): Observable<readonly PagoRead[]> {
    return this.conPagos() ? this.pagoService.listarPorDocumento(id) : of([]);
  }

  /** `emitEvent: false`: no dispara el cambio de cliente, que limpiaría la factura recién cargada. */
  private applyCabecera(read: NotaVentaRead): void {
    this.form.patchValue(notaVentaToFormValue(read), { emitEvent: false });
    this.resumenBase.set(resumenDesdeCabecera(read));
    this.cantidadBase.set(cantidadDesdeCabecera(read));
    this.lineasBase.set(lineasDesdeCabecera(read));
    this.syncReferenciaState();
  }

  /** Habilita el select de la factura según el cliente cargado, sin limpiarla. */
  private syncReferenciaState(): void {
    const id = this.form.controls.contacto.value?.id ?? null;
    this.contactoId.set(id);
    const ref = this.form.controls.documento_referencia;
    if (id == null) ref.disable({ emitEvent: false });
    else ref.enable({ emitEvent: false });
  }

  private onContactoChange(id: number | null): void {
    this.contactoId.set(id);
    const ref = this.form.controls.documento_referencia;
    ref.setValue(null, { emitEvent: false });
    if (id == null) ref.disable({ emitEvent: false });
    else ref.enable({ emitEvent: false });
  }

  private populatePagos(pagos: readonly PagoRead[]): void {
    const arr = this.form.controls.pagos;
    arr.clear();
    for (const pago of pagos) arr.push(createPagoGroup(pagoReadToFormValue(pago)));
  }

  private populateLineas(lineas: readonly ComercialDetalleRead[]): void {
    const detalles = this.form.controls.detalles;
    reemplazarFilas(
      detalles,
      lineas.map((line) => createComercialDetalleGroup(comercialDetalleToFormValue(line))),
    );
    this.lines.set(detalles.getRawValue());
  }

  /**
   * Si no se pudo leer lo que se edita, el interceptor ya avisó el error (404, 5xx,
   * red…): aquí no se repite. Se vuelve al listado para no dejar un formulario
   * vacío con «Guardar» activo.
   */
  private alFallarCarga(): void {
    this.form.markAsPristine();
    this.navegar(this.config().routes.list);
  }

  private navegar(ruta: string, id?: string): void {
    const slug = this.tenant.currentSlug();
    if (!slug) return;
    void this.router.navigate(['/t', slug, ...ruta.split('/'), ...(id ? [id] : [])]);
  }
}

/** Etiqueta de la factura en el select, como la pinta su búsqueda: `número - fecha`. */
function referenciaEtiqueta(factura: PosDocumentoRead, id: number): string {
  const numero = factura.numero ? String(factura.numero) : `#${id}`;
  const fecha = formatFechaCorta(factura.fecha, '');
  return fecha ? `${numero} - ${fecha}` : numero;
}
