import {
  Component,
  DestroyRef,
  ElementRef,
  type OnInit,
  afterNextRender,
  computed,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { CheckboxModule } from 'primeng/checkbox';
import {
  CiudadAutocompleteComponent,
  EmailChipsInputComponent,
  FieldErrorComponent,
  FocusInvalidDirective,
  PageActionsComponent,
  PhoneInputComponent,
  SoloDigitosDirective,
} from '@reddoc/ui';
import {
  CIUDAD_FUENTE,
  ConsultaDianService,
  FormErrorService,
  I18nService,
  SELECT_ENDPOINTS,
  TenantService,
  ToastService,
  TIPO_PERSONA,
  agregarCorreo,
  calcularDigitoVerificacion,
  datosDeConsultaDian,
  esIdentificacionNumerica,
  type NumeroIdentificacionSnapshot,
  numeroIdentificacionUnicoValidator,
  soloDigitosSegunIdentificacionValidator,
} from '@reddoc/core';
import { BreadcrumbComponent, type BreadcrumbItem } from '@reddoc/feature-base';
import { ErpApiSelectComponent, ErpAsesorSelectComponent } from '@reddoc/ui';
import type { ErpSelectOption } from '@reddoc/core';
import { ErpApiAutocompleteComponent } from '@reddoc/ui';
import { ActiveModuleStore, currentModuleId, resolveModuleName } from '@erp/core/erp-modules';
import type { AppDict } from '@erp/i18n';
import { ContactoService } from '../../contacto.service';
import { CONTACTO_LIST_PATH, contactoRolDelModulo } from '../../contacto.constants';
import { contactoToFormValue, formValueToPayload } from '../../contacto.mapper';
import type { ContactoFormDialogData } from './contacto-form.types';
import { prepararFormModal } from '@erp/core/components/form-modal/form-modal';

/** Id del título del modal: el `role="dialog"` lo usa como nombre accesible. */
const MODAL_TITLE_ID = 'contacto-form-modal-title';

/**
 * Formulario de alta/edición de contacto.
 *
 * Master del módulo General (camino B). La misma página cubre crear y editar:
 * sin `:id` → alta; con `:id` → edición (el id llega por `withComponentInputBinding`).
 *
 * También sirve como **modal** (alta de tercero desde un documento de venta o
 * compra, vía `appCrearTercero`): si hay un `DynamicDialogRef` inyectable es que
 * lo abrió un `DialogService`, y en ese modo esconde el chrome de página
 * (breadcrumb, barra pegajosa), pinta su propio encabezado/pie, premarca el rol
 * que pidió el documento y al guardar **cierra devolviendo el contacto creado**
 * en vez de navegar a su ficha. Mismo patrón que `ItemFormComponent`.
 */
@Component({
  selector: 'app-contacto-form',
  standalone: true,
  imports: [
    FocusInvalidDirective,
    ReactiveFormsModule,
    BreadcrumbComponent,
    ButtonModule,
    InputTextModule,
    CheckboxModule,
    FieldErrorComponent,
    PageActionsComponent,
    ErpApiSelectComponent,
    ErpAsesorSelectComponent,
    ErpApiAutocompleteComponent,
    PhoneInputComponent,
    EmailChipsInputComponent,
    CiudadAutocompleteComponent,
    SoloDigitosDirective,
  ],
  templateUrl: './contacto-form.component.html',
  styleUrl: './contacto-form.component.scss',
})
export class ContactoFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly contactoService = inject(ContactoService);
  private readonly consultaDian = inject(ConsultaDianService);
  private readonly toast = inject(ToastService);
  private readonly formErrors = inject(FormErrorService);
  private readonly tenant = inject(TenantService);
  private readonly activeModule = inject(ActiveModuleStore);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly i18n = inject<I18nService<AppDict>>(I18nService);
  /** Presente solo cuando el form vive en un modal (alta de tercero); `null` como página. */
  private readonly dialogRef = inject(DynamicDialogRef, { optional: true });
  private readonly dialogData = inject(DynamicDialogConfig, { optional: true })?.data as
    | ContactoFormDialogData
    | undefined;

  /** `true` cuando el form se abrió como modal desde un documento. */
  protected readonly isModal = this.dialogRef !== null;
  protected readonly modalTitleId = MODAL_TITLE_ID;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  protected readonly t = this.i18n.t;

  /** Ciudades dentro del tenant: el ERP siempre trabaja dentro de uno. */
  protected readonly ciudadFuente = CIUDAD_FUENTE.erp;

  /** Endpoints `seleccionar` de catálogos compartidos, para los `<app-api-*>` del template. */
  protected readonly endpoints = SELECT_ENDPOINTS;

  /** Id del contacto a editar (route param `:id`). Ausente en modo alta. */
  readonly id = input<string>();

  protected readonly isEditMode = computed(() => !!this.id());
  protected readonly isSaving = signal(false);

  protected readonly breadcrumbItems = computed<readonly BreadcrumbItem[]>(() => {
    const slug = this.tenant.currentSlug();
    const moduleId = currentModuleId(this.activeModule);
    return [
      {
        label: resolveModuleName(this.activeModule, this.t()),
        routerLink: slug ? ['/t', slug, moduleId] : undefined,
      },
      {
        label: this.t().entities.contacto.name,
        routerLink: slug ? ['/t', slug, moduleId, ...CONTACTO_LIST_PATH] : undefined,
      },
      { label: this.isEditMode() ? this.t().common.actions.edit : this.t().common.actions.new },
    ];
  });

  private readonly tipoPersona = signal<number | null>(null);
  protected readonly esNatural = computed(() => this.tipoPersona() === TIPO_PERSONA.NATURAL);

  protected readonly esCliente = signal(true);
  protected readonly esProveedor = signal(false);

  /** Cards que se revelan al marcar cada clasificación; usadas para hacer scroll. */
  private readonly clienteSection = viewChild<ElementRef<HTMLElement>>('clienteSection');
  private readonly proveedorSection = viewChild<ElementRef<HTMLElement>>('proveedorSection');

  /**
   * Suprime el auto-scroll mientras se hidrata el form en edición: el
   * `patchValue` dispara `valueChanges` y no queremos saltar la vista al cargar.
   */
  private isHydrating = false;

  /** Consulta DIAN en vuelo (deshabilita el botón y muestra spinner). */
  protected readonly isConsultingDian = signal(false);

  /** Snapshot del contacto cargado en edición; usado por el async validator. */
  private readonly originalIdentificacion = signal<NumeroIdentificacionSnapshot | null>(null);

  protected readonly identificacionParams = computed<Record<string, string>>(() => {
    const id = this.tipoPersona();
    return id !== null ? { tipo_persona_id: String(id) } : ({} as Record<string, string>);
  });

  /** El endpoint de precio devuelve listas de venta y compra; filtramos venta. */
  protected readonly precioParams: Record<string, string> = { venta: 'True' };

  /** Tipo de identificación elegido y el catálogo del que salió. */
  private readonly identificacion = signal<ErpSelectOption | null>(null);
  private readonly identificaciones = signal<readonly ErpSelectOption[]>([]);

  /**
   * Cédula y NIT van solo con dígitos; pasaporte y documentos extranjeros
   * admiten letras. Lo decide el código DIAN del tipo, que se busca en el
   * catálogo por id: en edición el valor cargado trae solo `{ id, nombre }`.
   */
  protected readonly identificacionNumerica = computed(() => {
    const elegida = this.identificacion();
    const fila = this.identificaciones().find((o) => o.id === elegida?.id) ?? elegida;
    return esIdentificacionNumerica(fila);
  });

  protected readonly form = this.fb.group({
    tipo_persona: this.fb.control<ErpSelectOption | null>(null, Validators.required),
    responsabilidad: this.fb.control<ErpSelectOption | null>(null, Validators.required),
    identificacion: this.fb.control<ErpSelectOption | null>(null, Validators.required),
    numero_identificacion: [
      '',
      [
        Validators.required,
        soloDigitosSegunIdentificacionValidator(() => this.identificacionNumerica()),
      ],
    ],
    digito_verificacion: this.fb.control<string>({ value: '', disabled: true }),
    nombre_corto: ['', Validators.required],
    nombre1: [''],
    nombre2: [''],
    apellido1: [''],
    apellido2: [''],
    telefono: ['', Validators.required],
    celular: ['', Validators.required],
    ciudad: this.fb.control<ErpSelectOption | null>(null, Validators.required),
    direccion: ['', Validators.required],
    barrio: [''],
    correo: ['', [Validators.required, Validators.email]],
    cliente: [true],
    proveedor: [false],
    empleado: [false],
    estado_inactivo: [false],
    plazo_pago: this.fb.control<ErpSelectOption | null>(null),
    precio: this.fb.control<ErpSelectOption | null>(null),
    asesor: this.fb.control<ErpSelectOption | null>(null),
    sede: this.fb.control<ErpSelectOption | null>(null),
    // Varios correos unidos por `;`: la validación de cada uno la aporta
    // `lib-email-chips-input`.
    correo_facturacion_electronica: [''],
    banco: this.fb.control<ErpSelectOption | null>(null),
    numero_cuenta: [''],
    cuenta_banco_clase: this.fb.control<ErpSelectOption | null>(null),
    plazo_pago_proveedor: this.fb.control<ErpSelectOption | null>(null),
  });

  constructor() {
    this.setupFormReactions();
    this.applyRolInicial();
    this.applyPrefill();
    // Nombre accesible del modal y foco en el primer campo (ver `prepararFormModal`).
    if (this.isModal) {
      afterNextRender(() =>
        prepararFormModal(this.host.nativeElement, MODAL_TITLE_ID, '#tipo_persona'),
      );
    }
  }

  ngOnInit(): void {
    const id = this.id();
    if (id) this.loadContacto(Number(id));
  }

  protected onSubmit(): void {
    if (this.form.invalid || this.form.pending || this.isSaving()) return;
    this.isSaving.set(true);

    const toasts = this.t().entities.contacto.form.toasts;
    const id = this.id();
    const payload = formValueToPayload(this.form.getRawValue());
    const operation = id
      ? this.contactoService.update(Number(id), payload)
      : this.contactoService.create(payload);

    operation.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (saved) => {
        this.isSaving.set(false);
        const ok = id ? toasts.editSuccess : toasts.createSuccess;
        this.toast.success(ok.title, ok.desc);
        // Como modal, el contacto creado vuelve a quien lo pidió (el selector del
        // documento lo deja elegido). Como página, guardar termina en la ficha
        // para revisar lo que quedó almacenado. En alta el id sale de la
        // respuesta del backend; si no viniera, se cae a la lista.
        if (this.dialogRef) {
          this.dialogRef.close(saved);
          return;
        }
        const savedId = id ? Number(id) : saved?.id;
        if (savedId == null) {
          this.navigateToList();
          return;
        }
        this.navigateToDetail(savedId);
      },
      error: (err: unknown) => {
        this.isSaving.set(false);
        const fail = id ? toasts.editError : toasts.createError;
        this.formErrors.handle(this.form, err, fail.title);
      },
    });
  }

  protected onCancel(): void {
    if (this.dialogRef) {
      this.dialogRef.close(null);
      return;
    }
    this.navigateToList();
  }

  /** Habilita la consulta DIAN cuando hay tipo + número de identificación. */
  protected canConsultarDian(): boolean {
    const { identificacion, numero_identificacion } = this.form.controls;
    return (
      !this.isConsultingDian() &&
      identificacion.value?.id != null &&
      !!numero_identificacion.value?.trim()
    );
  }

  /**
   * Consulta la DIAN por tipo + número de identificación y autocompleta nombre y
   * correo. El mapeo depende del tipo de persona (Natural usa `nombre1`;
   * Jurídica usa `nombre_corto`).
   */
  protected consultarDian(): void {
    const { identificacion, numero_identificacion } = this.form.controls;
    const identificacionId = identificacion.value?.id;
    const numero = numero_identificacion.value?.trim();
    if (identificacionId == null || !numero) return;

    const dian = this.t().entities.contacto.form.dian;
    this.isConsultingDian.set(true);

    this.consultaDian
      .consultar({ identificacion_id: identificacionId, numero_identificacion: numero })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res) => {
          this.isConsultingDian.set(false);
          if (!res.existe) {
            this.toast.info(dian.notFound.title, res.mensaje || dian.notFound.desc);
            return;
          }
          const datos = datosDeConsultaDian(res, this.esNatural());
          this.form.patchValue(datos);
          if (datos.correo) {
            // Facturación admite varios correos: el de la DIAN se suma a los que
            // ya había (si es válido y no estaba), en vez de reemplazarlos.
            this.form.controls.correo_facturacion_electronica.setValue(
              agregarCorreo(this.form.controls.correo_facturacion_electronica.value, datos.correo),
            );
            // Si la DIAN trajo un correo malformado ("NO", etc.), el validador
            // email ya marcó el control inválido; lo marcamos touched para que el
            // mensaje de error se muestre bajo el input.
            this.form.controls.correo.markAsTouched();
          }
        },
        error: () => {
          this.isConsultingDian.set(false);
          this.toast.error(dian.error.title, dian.error.desc);
        },
      });
  }

  /** Con el catálogo a mano, el tipo cargado en edición ya sabe si es numérico. */
  protected onIdentificacionesCargadas(opciones: readonly ErpSelectOption[]): void {
    this.identificaciones.set(opciones);
    this.form.controls.numero_identificacion.updateValueAndValidity();
  }

  // ── Internos ────────────────────────────────────────────────────────────────

  /**
   * Premarca el rol que pidió el documento (modal) o, como página, el del módulo
   * activo: un alta desde Venta nace cliente y desde Compra proveedor, para que
   * aparezca en el listado filtrado de donde se creó. En edición la carga del
   * contacto pisa estos valores. Va como hidratación: la card de proveedor se
   * revela sin el scroll que acompaña a marcarla a mano.
   */
  private applyRolInicial(): void {
    const rol = this.dialogData?.rol ?? contactoRolDelModulo(this.activeModule.activeId());
    if (!rol) return;
    this.isHydrating = true;
    this.form.patchValue({
      cliente: rol === 'cliente',
      proveedor: rol === 'proveedor',
      empleado: rol === 'empleado',
    });
    this.isHydrating = false;
  }

  /**
   * Precarga lo que el documento ya sabe del tercero (modal). El tipo de persona
   * va antes que la identificación: cambiarlo la limpia.
   */
  private applyPrefill(): void {
    const prefill = this.dialogData?.prefill;
    if (!prefill) return;
    const { controls } = this.form;
    this.isHydrating = true;
    if (prefill.tipo_persona != null) {
      controls.tipo_persona.setValue({ id: prefill.tipo_persona, nombre: '' });
    }
    if (prefill.identificacion != null) {
      controls.identificacion.setValue({ id: prefill.identificacion, nombre: '' });
    }
    if (prefill.numero_identificacion) {
      controls.numero_identificacion.setValue(prefill.numero_identificacion);
    }
    if (prefill.nombre_corto && prefill.tipo_persona !== TIPO_PERSONA.NATURAL) {
      controls.nombre_corto.setValue(prefill.nombre_corto);
    }
    if (prefill.direccion) controls.direccion.setValue(prefill.direccion);
    if (prefill.correo) controls.correo.setValue(prefill.correo);
    if (prefill.telefono) controls.telefono.setValue(prefill.telefono);
    this.isHydrating = false;
  }

  /**
   * Hace scroll suave hacia la card recién revelada. La sección se renderiza vía
   * `@if` tras actualizar el signal, así que esperamos un frame a que esté en el
   * DOM. No actúa durante la hidratación en edición.
   */
  private scrollToSection(section: () => ElementRef<HTMLElement> | undefined): void {
    if (this.isHydrating || typeof requestAnimationFrame === 'undefined') return;
    requestAnimationFrame(() => {
      section()?.nativeElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  /** Conecta los `valueChanges` del form a los signals y al async validator. */
  private setupFormReactions(): void {
    const { controls } = this.form;

    controls.tipo_persona.valueChanges.pipe(takeUntilDestroyed()).subscribe((value) => {
      const id = value?.id ?? null;
      this.tipoPersona.set(id);
      this.applyTipoPersonaValidators(id);
      controls.identificacion.setValue(null);
    });

    controls.cliente.valueChanges.pipe(takeUntilDestroyed()).subscribe((v) => {
      const esCliente = v ?? false;
      const seActivo = esCliente && !this.esCliente();
      this.esCliente.set(esCliente);
      this.applyClienteValidators(esCliente);
      if (seActivo) this.scrollToSection(this.clienteSection);
    });

    controls.proveedor.valueChanges.pipe(takeUntilDestroyed()).subscribe((v) => {
      const esProveedor = v ?? false;
      const seActivo = esProveedor && !this.esProveedor();
      this.esProveedor.set(esProveedor);
      this.applyProveedorValidators(esProveedor);
      if (seActivo) this.scrollToSection(this.proveedorSection);
    });

    // El dígito de verificación se deriva del número de identificación.
    controls.numero_identificacion.valueChanges.pipe(takeUntilDestroyed()).subscribe((numero) => {
      controls.digito_verificacion.setValue(calcularDigitoVerificacion(numero ?? ''), {
        emitEvent: false,
      });
    });

    controls.numero_identificacion.addAsyncValidators(
      numeroIdentificacionUnicoValidator(
        (datos) => this.contactoService.validar(datos),
        () => controls.identificacion.value?.id ?? null,
        () => this.originalIdentificacion(),
      ),
    );

    // Cambiar el tipo de identificación dispara la revalidación del número.
    controls.identificacion.valueChanges.pipe(takeUntilDestroyed()).subscribe((identificacion) => {
      this.identificacion.set(identificacion);
      controls.numero_identificacion.updateValueAndValidity();
    });

    // Estado inicial de los requeridos según los flags cliente/proveedor.
    this.applyClienteValidators(controls.cliente.value ?? false);
    this.applyProveedorValidators(controls.proveedor.value ?? false);
  }

  /**
   * `plazo_pago` solo es obligatorio cuando el contacto es cliente; si no, el
   * campo se oculta y exigirlo dejaría el form inválido sin campo visible que
   * corregir.
   */
  private applyClienteValidators(esCliente: boolean): void {
    const { plazo_pago } = this.form.controls;
    plazo_pago.setValidators(esCliente ? [Validators.required] : []);
    plazo_pago.updateValueAndValidity();
  }

  /**
   * `plazo_pago_proveedor` solo es obligatorio cuando el contacto es proveedor:
   * de él salen los días de vencimiento de la factura de compra (entre otros, la
   * importación de eventos DIAN lo usa para armar el documento). Fuera de ese
   * caso la card se oculta y exigirlo dejaría el form inválido sin campo visible.
   */
  private applyProveedorValidators(esProveedor: boolean): void {
    const { plazo_pago_proveedor } = this.form.controls;
    plazo_pago_proveedor.setValidators(esProveedor ? [Validators.required] : []);
    plazo_pago_proveedor.updateValueAndValidity();
  }

  /**
   * Ajusta los validadores de los campos de nombre según el tipo de persona:
   * Jurídica exige `nombre_corto`; Natural exige `nombre1` + `apellido1`.
   */
  private applyTipoPersonaValidators(tipo: number | null): void {
    const esNatural = tipo === TIPO_PERSONA.NATURAL;
    const { nombre_corto, nombre1, apellido1 } = this.form.controls;

    nombre_corto.setValidators(esNatural ? [] : [Validators.required]);
    nombre1.setValidators(esNatural ? [Validators.required] : []);
    apellido1.setValidators(esNatural ? [Validators.required] : []);

    nombre_corto.updateValueAndValidity();
    nombre1.updateValueAndValidity();
    apellido1.updateValueAndValidity();
  }

  private loadContacto(id: number): void {
    this.contactoService
      .getById(id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (c) => {
          this.originalIdentificacion.set({
            numero_identificacion: c.numero_identificacion,
            identificacion_id: c.identificacion,
          });
          this.isHydrating = true;
          this.form.patchValue(contactoToFormValue(c));
          this.isHydrating = false;
        },
        error: () => {
          const toasts = this.t().entities.contacto.form.toasts;
          this.toast.error(toasts.loadError.title, toasts.loadError.desc);
        },
      });
  }

  private navigateToList(): void {
    const slug = this.tenant.currentSlug();
    if (!slug) return;
    void this.router.navigate([
      '/t',
      slug,
      currentModuleId(this.activeModule),
      ...CONTACTO_LIST_PATH,
    ]);
  }

  private navigateToDetail(id: number): void {
    const slug = this.tenant.currentSlug();
    if (!slug) return;
    void this.router.navigate([
      '/t',
      slug,
      currentModuleId(this.activeModule),
      ...CONTACTO_LIST_PATH,
      'detalle',
      id,
    ]);
  }
}
