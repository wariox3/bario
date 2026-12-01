import { Component, DestroyRef, type OnInit, computed, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormArray, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { forkJoin, startWith } from 'rxjs';
import { Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { TabsModule } from 'primeng/tabs';
import { DatePickerModule } from 'primeng/datepicker';
import { InputNumberModule } from 'primeng/inputnumber';
import { SelectModule } from 'primeng/select';
import {
  FieldErrorComponent,
  FocusInvalidDirective,
  PageActionsComponent,
  MascaraFechaDirective,
} from '@reddoc/ui';
import {
  FormErrorService,
  I18nService,
  startOfToday,
  TenantService,
  toFiniteNumber,
  SELECT_ENDPOINTS,
  ToastService,
  ConfiguracionUsuarioStore,
  coincideConOpcion,
} from '@reddoc/core';
import { BreadcrumbComponent, type BreadcrumbItem } from '@reddoc/feature-base';
import { ventaDocumentoBreadcrumb } from '@erp/features/venta/shared/venta-breadcrumb';
import { setupSedeDesdeContacto } from '@erp/features/documentos/comercial/sede-contacto';
import { ErpContactoSelectComponent } from '@reddoc/ui';
import { ErpApiSelectComponent } from '@reddoc/ui';
import type { ErpSelectOption } from '@reddoc/core';
import {
  DOCUMENT_TYPE_ID,
  DocumentoDetalleService,
  ENTITY_DATA_GATEWAY,
  extractDocumentoId,
} from '@erp/core/module-config';
import type { DocumentEntityConfig } from '@erp/core/module-config';
import { ConfiguracionService } from '@erp/core/services/configuracion.service';
import type { AppDict } from '@erp/i18n';
import { ESTRATO_OPTIONS, SECTOR_ENDPOINT } from '../../servicio-documento.constants';
import {
  servicioDocumentoToFormValue,
  detalleToFormValue,
  formValueToPayload,
} from '../../servicio-documento.mapper';
import type {
  ServicioDocumentoRead,
  ServicioDocumentoDetalleRead,
} from '../../servicio-documento.model';
import { createDetalleGroup, type DetalleGroup } from '../../servicio-documento-detalle.form';
import { ServicioDocumentoDetallesComponent } from '../../components/servicio-documento-detalles/servicio-documento-detalles.component';
import { ServicioDocumentoResumenComponent } from '@erp/features/venta/documentos/_shared/servicio/components/servicio-documento-resumen/servicio-documento-resumen.component';
import { CrearTerceroDirective } from '@erp/features/general/masters/contacto/crear-tercero.directive';

/**
 * Formulario de alta/edición de un **documento de servicio** (vigilancia):
 * contrato servicio, pedido servicio y futuros de la misma familia.
 *
 * Camino A del enfoque híbrido: el documento vive sobre el endpoint genérico
 * `/api/general/documento`. El form recibe el `DocumentEntityConfig` por input
 * binding (resuelto por `activeDocumentResolver` en la ruta padre) y deriva de
 * él el `documentTypeId`, las claves i18n (`displayNameKey`) y la ruta de la
 * lista (`routes.list`). El HTTP se delega en `ENTITY_DATA_GATEWAY` — no hay
 * servicio propio. Así un mismo componente sirve a cualquier documento de la
 * familia sin duplicarse.
 *
 * La misma página cubre crear y editar: sin `:id` → alta; con `:id` → edición.
 * Las líneas de servicio (detalles) se editan en `app-servicio-documento-detalles`.
 */

@Component({
  selector: 'app-servicio-documento-form',
  standalone: true,
  imports: [
    ServicioDocumentoResumenComponent,
    ReactiveFormsModule,
    BreadcrumbComponent,
    ButtonModule,
    TabsModule,
    DatePickerModule,
    MascaraFechaDirective,
    InputNumberModule,
    SelectModule,
    FieldErrorComponent,
    FocusInvalidDirective,
    PageActionsComponent,
    ErpContactoSelectComponent,
    CrearTerceroDirective,
    ErpApiSelectComponent,
    ServicioDocumentoDetallesComponent,
  ],
  templateUrl: './servicio-documento-form.component.html',
  styleUrl: './servicio-documento-form.component.scss',
})
export class ServicioDocumentoFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly gateway = inject(ENTITY_DATA_GATEWAY);
  private readonly detalleService = inject(DocumentoDetalleService);
  private readonly toast = inject(ToastService);
  private readonly formErrors = inject(FormErrorService);
  private readonly tenant = inject(TenantService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly i18n = inject<I18nService<AppDict>>(I18nService);
  private readonly configuracion = inject(ConfiguracionService);

  protected readonly t = this.i18n.t;
  protected readonly sectorEndpoint = SECTOR_ENDPOINT;
  protected readonly sedeEndpoint = SELECT_ENDPOINTS.sede;
  /** Copia mutable de las opciones de estrato (PrimeNG `p-select` exige `any[]`). */
  protected readonly estratoOptions = [...ESTRATO_OPTIONS];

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

  /** En alta la sede arranca en la primera opción; en edición manda la del documento. */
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

  /** Id del documento como número (`null` en alta); alimenta la transacción por línea. */
  protected readonly documentId = computed(() => {
    const id = this.id();
    return id ? Number(id) : null;
  });
  protected readonly isSaving = signal(false);

  /**
   * Solo en pedido servicio: una línea con horas ya programadas congela su
   * cobertura (los turnos del puesto ya existen). El resto de la familia edita
   * sus líneas sin restricción.
   */
  protected readonly lockCoberturaOnProgramadas = computed(
    () => this.document().documentTypeId === DOCUMENT_TYPE_ID.PEDIDO_SERVICIO,
  );

  protected readonly breadcrumbItems = computed<readonly BreadcrumbItem[]>(() =>
    ventaDocumentoBreadcrumb(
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
    sector: this.fb.control<ErpSelectOption | null>(null, Validators.required),
    estrato: this.fb.control<number | null>(null, Validators.required),
    salario: this.fb.control<number | null>(null, Validators.required),
    sede: this.fb.control<ErpSelectOption | null>(null),
    detalles: new FormArray<DetalleGroup>([]),
  });

  /** `true` cuando el sector quedó bloqueado por tener líneas agregadas. */
  protected readonly sectorLocked = signal(false);
  /** `true` cuando el contacto quedó bloqueado por tener líneas agregadas. */
  protected readonly contactoLocked = signal(false);

  constructor() {
    // Una vez existe ≥1 línea, sector y contacto se bloquean: cambiarlos
    // invalidaría las tarifas y los puestos ya asignados en las líneas.
    const sector = this.form.controls.sector;
    const contacto = this.form.controls.contacto;
    const detalles = this.form.controls.detalles;
    detalles.valueChanges
      .pipe(startWith(null), takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        const lock = detalles.length > 0;
        this.sectorLocked.set(lock);
        this.contactoLocked.set(lock);
        if (lock && sector.enabled) sector.disable({ emitEvent: false });
        else if (!lock && sector.disabled) sector.enable({ emitEvent: false });
        if (lock && contacto.enabled) contacto.disable({ emitEvent: false });
        else if (!lock && contacto.disabled) contacto.enable({ emitEvent: false });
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
    if (!id) {
      this.prefillSalarioMinimo();
      return;
    }
    // En edición la cabecera ya viene del resolver: la aplicamos sin red y solo
    // pedimos las líneas (que heredan el salario de la cabecera). Sin resolved
    // (fail-open) cae a la carga completa.
    const prefetched = this.documentoEdit();
    if (prefetched) {
      const read = prefetched as ServicioDocumentoRead;
      this.applyCabecera(read);
      this.loadLineas(Number(id), toFiniteNumber(read.salario));
    } else {
      this.loadDocumento(Number(id));
    }
  }

  protected onSubmit(): void {
    if (this.form.invalid || this.form.pending || this.isSaving()) return;
    this.isSaving.set(true);

    const toasts = this.t().entities.servicioDocumento.form.toasts;
    const id = this.id();
    // En edición se omiten los detalles del payload: ya transaccionaron en vivo.
    const payload = formValueToPayload(
      this.form.getRawValue(),
      this.document().documentTypeId,
      !id,
    );
    const operation = id
      ? this.gateway.update(this.document(), Number(id), payload)
      : this.gateway.create(this.document(), payload);

    operation.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (saved) => {
        this.isSaving.set(false);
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

  /**
   * Carga completa (cabecera + líneas). La cabecera (`documento/:id/`) ya no
   * embebe los detalles: las líneas se traen aparte de
   * `documento-detalle/?documento_id=`. Se usa como fallback de la carga inicial
   * cuando el resolver no pre-cargó la cabecera.
   */
  private loadDocumento(id: number): void {
    forkJoin({
      cabecera: this.gateway.getById(this.document(), id),
      lineas: this.detalleService.listarPorDocumento<ServicioDocumentoDetalleRead>(id),
    })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: ({ cabecera, lineas }) => {
          const read = cabecera as ServicioDocumentoRead;
          this.applyCabecera(read);
          this.populateLineas(lineas, toFiniteNumber(read.salario));
        },
        error: () => this.notifyLoadError(),
      });
  }

  /** Carga solo las líneas (la cabecera ya la aportó el resolver). */
  private loadLineas(id: number, salarioDoc: number | null): void {
    this.detalleService
      .listarPorDocumento<ServicioDocumentoDetalleRead>(id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (lineas) => this.populateLineas(lineas, salarioDoc),
        error: () => this.notifyLoadError(),
      });
  }

  /**
   * Pobla la cabecera en el form. `emitEvent: false`: el contacto cargado no debe
   * pisar la sede guardada en el documento con la suya.
   */
  private applyCabecera(read: ServicioDocumentoRead): void {
    this.form.patchValue(servicioDocumentoToFormValue(read), { emitEvent: false });
  }

  /**
   * Reemplaza el FormArray de detalles con las líneas recibidas. El salario
   * viaja en la cabecera; cada línea lo hereda.
   */
  private populateLineas(
    lineas: readonly ServicioDocumentoDetalleRead[],
    salarioDoc: number | null,
  ): void {
    const detalles = this.form.controls.detalles;
    detalles.clear();
    for (const line of lineas)
      detalles.push(createDetalleGroup(detalleToFormValue(line, salarioDoc)));
  }

  private notifyLoadError(): void {
    const toasts = this.t().entities.servicioDocumento.form.toasts;
    this.toast.error(toasts.loadError.title, toasts.loadError.desc);
  }

  private prefillSalarioMinimo(): void {
    this.configuracion
      .getCampos(['gen_uvt', 'hum_salario_minimo'])
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (campos) => {
          const salario = campos['hum_salario_minimo'];
          if (salario != null) this.form.controls.salario.setValue(salario);
        },
        error: () => {
          // Pre-llenado opcional: si falla, el usuario digita el valor manualmente.
        },
      });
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
    const commands: (string | number)[] = ['/t', slug, 'venta', ...segments];
    if (extra) commands.push(extra);
    void this.router.navigate(commands);
  }
}
