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
import { InputTextModule } from 'primeng/inputtext';
import { TabsModule } from 'primeng/tabs';
import { TextareaModule } from 'primeng/textarea';
import {
  ErpApiSelectComponent,
  ErpAsesorSelectComponent,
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
  ErpSelectDataService,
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
  extractDocumentoId,
  lineasDesdeCabecera,
  pagoReadToFormValue,
  posDocumentoToFormValue,
  posDocumentoToPayload,
  precioListaDeContacto,
  resumenDesdeCabecera,
  startOfToday,
  sumarCantidades,
  toLineaCalculo,
  type ComercialDetalleFormRawValue,
  type ComercialDetalleRead,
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
  pestanaConPrimerError,
  reemplazarFilas,
  registrarPagosDeAlta,
  setupAsesorDesdeContacto,
  setupPlazoPagoDesdeContacto,
  setupSedeDesdeContacto,
  setupVencimientoAutocompute,
  type CambiosDocumento,
  type CanComponentDeactivate,
  type ComercialDetalleGroup,
  type PagoGroup,
  type TablaEnVivoDocumento,
  type VencimientoAutocompute,
} from '@reddoc/core/formulario';
import { BreadcrumbComponent, type BreadcrumbItem } from '@reddoc/feature-base';
import {
  CambiosSinGuardarComponent,
  ComercialDocumentoResumenComponent,
  DocumentoPagosComponent,
  MasInformacionComponent,
  VencimientoHintComponent,
} from '@reddoc/feature-documentos';
import { TurnoActualStore } from '../../../turno/turno-actual.store';
import type { AppDict } from '@pos/i18n';
import type { DocumentoPos } from '../../documentos.config';
import { METODO_PAGO_NO_DEFINIDO } from '../../documentos.constants';
import { LineasDocumentoComponent } from '../../components/lineas-documento/lineas-documento.component';
import { ClienteRapidoDialogComponent } from '../../../vender/cliente/components/cliente-rapido-dialog/cliente-rapido-dialog.component';

/** Pestaña del bloque de líneas. */
type Pestana = 'detalles' | 'pagos';

/**
 * Alta y edición de una **factura POS** (o POS electrónica) desde la sección
 * Documentos. Es el formulario del ERP (`PosDocumentoFormComponent`) con la
 * navegación del POS: la misma cabecera (cliente, fechas, plazo, método de pago,
 * sede, almacén, asesor, orden de compra, comentario), las líneas y los pagos en
 * pestañas, y el resumen debajo. La lógica es la compartida de
 * `@reddoc/core/formulario`.
 *
 * En alta las líneas viajan con el documento y los pagos se registran apenas se
 * crea; en edición líneas y pagos se guardan aparte, antes de la cabecera.
 * Guardar termina en la ficha. «Crear tercero» abre el cliente rápido de la caja.
 *
 * Sin `:id` → alta; con `:id` → edición. La ruta de edición la protege
 * `documentoEditableResolver` (un documento aprobado no se edita) y le entrega la
 * cabecera ya leída por `documentoEdit`.
 */
@Component({
  selector: 'app-factura-form',
  imports: [
    ReactiveFormsModule,
    BreadcrumbComponent,
    ButtonModule,
    ConfirmDialogModule,
    DatePickerModule,
    MascaraFechaDirective,
    InputTextModule,
    TabsModule,
    TextareaModule,
    FieldErrorComponent,
    FocusInvalidDirective,
    PageActionsComponent,
    ErpContactoSelectComponent,
    ErpApiSelectComponent,
    ErpAsesorSelectComponent,
    CambiosSinGuardarComponent,
    MasInformacionComponent,
    VencimientoHintComponent,
    DocumentoPagosComponent,
    ComercialDocumentoResumenComponent,
    LineasDocumentoComponent,
    ClienteRapidoDialogComponent,
  ],
  providers: [ConfirmationService],
  host: { class: 'flex flex-col gap-6' },
  templateUrl: './factura-form.component.html',
})
export class FacturaFormComponent implements OnInit, CanComponentDeactivate {
  private readonly fb = inject(FormBuilder);
  private readonly gateway = inject(ENTITY_DATA_GATEWAY);
  private readonly detalleService = inject(DocumentoDetalleService);
  private readonly pagoService = inject(DocumentoPagoService);
  private readonly selectData = inject(ErpSelectDataService);
  private readonly toast = inject(ToastService);
  private readonly turnoActual = inject(TurnoActualStore);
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

  /** Id del documento a editar (route param `:id`). Ausente en alta. */
  readonly id = input<string>();

  /** Cabecera que ya leyó `documentoEditableResolver`; ausente en alta o si falló la lectura. */
  readonly documentoEdit = input<PosDocumentoRead | null>();

  protected readonly config = computed(() => this.documento().config);
  protected readonly titulo = computed(() => this.t().layout.nav[this.documento().navKey]);

  private readonly detallesTable = viewChild(LineasDocumentoComponent);
  private readonly pagosTable = viewChild(DocumentoPagosComponent);
  private readonly contactoSelect = viewChild(ErpContactoSelectComponent);

  /** Guardado en curso en la tabla de líneas o la de pagos: «Guardar» espera. */
  protected readonly tablasOcupadas = computed(
    () => (this.detallesTable()?.ocupado() ?? false) || (this.pagosTable()?.ocupado() ?? false),
  );

  protected readonly activeTab = signal<Pestana>('detalles');

  /** Control del form → pestaña que lo contiene: al guardar con errores se abre la del primero. */
  private readonly pestanasPorControl: Readonly<Record<string, Pestana>> = {
    detalles: 'detalles',
    pagos: 'pagos',
  };

  protected readonly plazoPagoEndpoint = SELECT_ENDPOINTS.plazoPago;
  protected readonly sedeEndpoint = SELECT_ENDPOINTS.sede;
  protected readonly almacenEndpoint = SELECT_ENDPOINTS.almacen;
  protected readonly metodoPagoEndpoint = SELECT_ENDPOINTS.metodoPago;

  /** Filtra el autocomplete de contacto a clientes. */
  protected readonly contactoParams = { cliente: 'True' } as const;

  /** Cliente rápido de la caja abierto desde «Crear tercero». */
  protected readonly creandoCliente = signal(false);

  protected readonly isEditMode = computed(() => !!this.id());

  /** En alta, sede y almacén sugieren su primera opción; en edición manda la del documento. */
  protected readonly primeraOpcionSugerida = computed(() => (this.isEditMode() ? null : 0));

  /** En alta se sugiere el valor por defecto del usuario (Configuración → Usuario). */
  protected readonly sedeSugerida = computed(() =>
    this.isEditMode() ? null : coincideConOpcion(this.configuracionUsuario.sede()),
  );
  protected readonly almacenSugerido = computed(() =>
    this.isEditMode() ? null : coincideConOpcion(this.configuracionUsuario.almacen()),
  );

  /** En alta, el método de pago sugiere "Instrumento no definido" (código DIAN `1`). */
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

  /** Espejo reactivo de las líneas para calcular el total del documento. */
  protected readonly lines = signal<readonly ComercialDetalleFormRawValue[]>([]);

  protected readonly resumen = computed(
    () => this.detallesTable()?.resumen() ?? calcularResumen(this.lines().map(toLineaCalculo)),
  );

  protected readonly totalGeneral = computed(() => this.resumen().total);

  protected readonly totalLineas = computed(
    () => this.detallesTable()?.conteoLineas() ?? this.lines().length,
  );

  /** Espejo reactivo de los pagos para el resumen y la validación del guardado. */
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
    fecha_vence: this.fb.control<Date | null>(null, Validators.required),
    plazo_pago: this.fb.control<ErpSelectOption | null>(null, Validators.required),
    sede: this.fb.control<ErpSelectOption | null>(null),
    almacen: this.fb.control<ErpSelectOption | null>(null),
    metodo_pago: this.fb.control<ErpSelectOption | null>(null, Validators.required),
    asesor: this.fb.control<ErpSelectOption | null>(null),
    orden_compra: this.fb.control<string | null>(null, Validators.maxLength(50)),
    comentario: this.fb.control<string | null>(null, Validators.maxLength(500)),
    detalles: new FormArray<ComercialDetalleGroup>([]),
    pagos: new FormArray<PagoGroup>([]),
  });

  /** Estado del vencimiento, para que el hint explique de dónde salió la fecha. */
  protected readonly vencimiento: VencimientoAutocompute;

  /** Resumen, unidades y número de líneas que calculó el backend (solo en edición). */
  protected readonly resumenBase = signal<ResumenDocumento | null>(null);
  protected readonly cantidadBase = signal<number | null>(null);
  protected readonly lineasBase = signal<number | null>(null);

  protected readonly totalCantidad = computed(
    () => this.detallesTable()?.totalCantidad() ?? sumarCantidades(this.lines()),
  );

  /** Líneas guardadas en camino cuando la tabla no pagina y las trae todas. */
  protected readonly cargandoLineas = signal(false);

  /** La tabla pagina sus líneas solo si la cabecera trae el resumen y el número de líneas. */
  protected readonly paginada = computed(
    () => this.resumenBase() !== null && this.lineasBase() !== null,
  );

  constructor() {
    this.vencimiento = setupVencimientoAutocompute({
      fecha: this.form.controls.fecha,
      plazoPago: this.form.controls.plazo_pago,
      fechaVence: this.form.controls.fecha_vence,
      selectData: this.selectData,
      destroyRef: this.destroyRef,
      endpoint: this.plazoPagoEndpoint,
      bloquearEnContado: true,
    });
    setupPlazoPagoDesdeContacto({
      contacto: this.form.controls.contacto,
      plazoPago: this.form.controls.plazo_pago,
      origen: 'cliente',
      destroyRef: this.destroyRef,
    });
    setupAsesorDesdeContacto({
      contacto: this.form.controls.contacto,
      asesor: this.form.controls.asesor,
      destroyRef: this.destroyRef,
    });
    setupSedeDesdeContacto({
      contacto: this.form.controls.contacto,
      sede: this.form.controls.sede,
      respaldo: () => (this.isEditMode() ? null : this.configuracionUsuario.sede()),
      destroyRef: this.destroyRef,
    });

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

  /** Lista de precios del cliente elegido; cotiza cada ítem de la tabla de líneas. */
  protected precioListaId(): number | null {
    return precioListaDeContacto(this.form.controls.contacto.value);
  }

  /** El cliente creado en el diálogo rápido queda elegido, como si se hubiera buscado. */
  protected onClienteCreado(cliente: ErpSelectOption): void {
    this.contactoSelect()?.selectCreated(cliente);
  }

  ngOnInit(): void {
    const id = this.id();
    if (!id) return;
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
    // Toda factura POS nace en el turno abierto de quien la crea: sin él el
    // backend la rechaza. Se avisa antes de mandar nada.
    if (!id && !this.turnoActual.abierto()) {
      const toasts = this.t().documentos.formulario.toasts;
      const aviso =
        this.turnoActual.estado() === 'listo' ? toasts.sinTurno : toasts.turnoDesconocido;
      this.toast.warn(aviso.title, aviso.desc);
      return;
    }
    this.isSaving.set(true);
    if (!id) {
      // Alta: las líneas viajan embebidas; los pagos se registran al crear.
      this.persistCabecera(id);
      return;
    }
    // Edición: líneas y pagos se guardan aparte y antes de la cabecera, en serie.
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
        errorAlGuardar: this.t().documentos.lineas.toasts.lineSaveError,
      },
      {
        tabla: this.pagosTable(),
        errorAlGuardar: this.t().formularioDocumento.documentoPago.toasts.saveError,
      },
    ];
  }

  /** Guarda la cabecera (create/update). Asume `isSaving` ya en `true`. */
  private persistCabecera(id: string | undefined): void {
    const toasts = this.t().documentos.formulario.toasts;
    const config = this.config();
    // En edición las líneas no viajan: ya las guardó la tabla.
    const payload = posDocumentoToPayload(
      this.form.getRawValue(),
      config.documentTypeId,
      !id,
      config.lotes != null,
    );
    const operation = id
      ? this.gateway.update(config, Number(id), payload)
      : this.gateway.create(config, { ...payload, turno: this.turnoActual.turno()?.id ?? null });

    operation.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (saved) => {
        // Sin esto, navegar a la ficha pasa por el guard y preguntaría por lo ya guardado.
        this.form.markAsPristine();
        const ok = id ? toasts.editSuccess : toasts.createSuccess;
        this.toast.success(ok.title, ok.desc);
        const savedId = id ?? extractDocumentoId(saved);
        if (savedId == null) {
          this.isSaving.set(false);
          this.navegar(config.routes.list);
          return;
        }
        // Alta: los pagos se registran contra el documento recién creado. Si alguno
        // falla, el helper avisa y se abre igual la ficha.
        registrarPagosDeAlta(
          id ? undefined : this.pagosTable(),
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

  protected onCancel(): void {
    this.navegar(this.config().routes.list);
  }

  /** Lo que se perdería al salir; lo leen el guard de salida y el aviso junto a "Guardar". */
  private cambios(): CambiosDocumento {
    return {
      form: this.form,
      pendingLines:
        (this.detallesTable()?.pendingCount() ?? 0) + (this.pagosTable()?.pendingCount() ?? 0),
      lineControls: ['detalles', 'pagos'],
      enAlta: !this.id(),
    };
  }

  /** Aviso "Cambios sin guardar" junto al botón. En alta todo está por guardar: no se muestra. */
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

  /** Carga completa (cabecera + pagos, y las líneas si la tabla no pagina). */
  private loadDocumento(id: number): void {
    forkJoin({
      cabecera: this.gateway.getById(this.config(), id),
      pagos: this.pagoService.listarPorDocumento(id),
    })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: ({ cabecera, pagos }) => {
          this.applyCabecera(cabecera as PosDocumentoRead);
          this.populatePagos(pagos);
          if (!this.paginada()) this.loadTodasLasLineas(id);
        },
        error: () => this.alFallarCarga(),
      });
  }

  /** Pagos y, si la tabla no pagina, todas las líneas (la cabecera ya llegó). */
  private loadLineas(id: number): void {
    this.cargandoLineas.set(!this.paginada());
    forkJoin({
      lineas: this.paginada()
        ? of(null)
        : this.detalleService.listarPorDocumento<ComercialDetalleRead>(id),
      pagos: this.pagoService.listarPorDocumento(id),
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

  /** `emitEvent: false`: no dispara el autocálculo y respeta el vencimiento del backend. */
  private applyCabecera(read: PosDocumentoRead): void {
    this.form.patchValue(posDocumentoToFormValue(read), { emitEvent: false });
    this.resumenBase.set(resumenDesdeCabecera(read));
    this.cantidadBase.set(cantidadDesdeCabecera(read));
    this.lineasBase.set(lineasDesdeCabecera(read));
    this.vencimiento.sincronizar();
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
