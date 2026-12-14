import { Component, DestroyRef, type OnInit, computed, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DecimalPipe } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { catchError, concat, forkJoin, map, of, toArray, type Observable } from 'rxjs';
import { ButtonModule } from 'primeng/button';
import { DatePickerModule } from 'primeng/datepicker';
import { InputNumberModule } from 'primeng/inputnumber';
import { TextareaModule } from 'primeng/textarea';
import {
  DocumentoDetalleService,
  DocumentoPagoService,
  ENTITY_DATA_GATEWAY,
  FormErrorService,
  I18nService,
  SELECT_ENDPOINTS,
  TenantService,
  ToastService,
  calcularPagos,
  calcularResumen,
  extractDocumentoId,
  extractErrorMessage,
  formatFechaCorta,
  recortarPagos,
  startOfToday,
  sumarCantidades,
  toLineaCalculo,
  type ComercialDetalleRead,
  type DocumentEntityConfig,
  type ErpSelectOption,
  type PagoFormRawValue,
  type PagoRead,
} from '@reddoc/core';
import { BreadcrumbComponent, type BreadcrumbItem } from '@reddoc/feature-base';
import {
  ComercialDocumentoResumenComponent,
  DocumentoPagosTableComponent,
} from '@reddoc/feature-documentos';
import {
  ErpApiSelectComponent,
  FieldErrorComponent,
  FocusInvalidDirective,
  MascaraFechaDirective,
  PageActionsComponent,
} from '@reddoc/ui';
import type { AppDict } from '@pos/i18n';
import { documentoPorTipo, type DocumentoPos } from '../../documentos.config';
import type { DocumentoPosRead } from '../documento-ficha/documento-ficha.model';
import {
  acotarCantidad,
  devolucionToPayload,
  lineaDevuelta,
  lineasDesdeFactura,
  reintegroToPayload,
  type LineaDevolucion,
} from './devolucion';

/**
 * Devolver una factura POS: crea la nota de ajuste POS (factura electrónica) o
 * la devolución POS (factura sin envío). Se llega desde la ficha de la factura
 * (`…/<nota>/nuevo?factura=<id>`); el documento que se crea llega por el `data`
 * de la ruta.
 *
 * La nota nace igual a la factura —cliente, sede, almacén y método de pago no se
 * eligen— y la persona decide cuánto devuelve de cada línea (arranca en todo),
 * la fecha, el comentario y, en la nota de ajuste, el concepto de corrección que
 * exige la DIAN. El reintegro sale solo: los pagos de la factura recortados al
 * total de lo devuelto, igual que en el ERP.
 *
 * Al guardar se crea la nota con sus líneas, se registran los pagos y se abre su
 * ficha, donde se aprueba (y se emite si es electrónica).
 */
@Component({
  selector: 'app-devolucion-form',
  standalone: true,
  host: { class: 'flex flex-col gap-5' },
  imports: [
    DecimalPipe,
    FormsModule,
    ReactiveFormsModule,
    ButtonModule,
    DatePickerModule,
    InputNumberModule,
    TextareaModule,
    BreadcrumbComponent,
    ErpApiSelectComponent,
    FieldErrorComponent,
    FocusInvalidDirective,
    MascaraFechaDirective,
    PageActionsComponent,
    ComercialDocumentoResumenComponent,
    DocumentoPagosTableComponent,
  ],
  templateUrl: './devolucion-form.component.html',
})
export class DevolucionFormComponent implements OnInit {
  private readonly gateway = inject(ENTITY_DATA_GATEWAY);
  private readonly detalleService = inject(DocumentoDetalleService);
  private readonly pagoService = inject(DocumentoPagoService);
  private readonly formErrors = inject(FormErrorService);
  private readonly tenant = inject(TenantService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly fb = inject(FormBuilder);
  private readonly i18n = inject<I18nService<AppDict>>(I18nService);

  protected readonly t = this.i18n.t;

  /** El documento que se crea (nota de ajuste o devolución), desde el `data` de la ruta. */
  readonly documento = input.required<DocumentoPos>();
  /** Id de la factura que se devuelve (query param `factura`). */
  readonly factura = input<string>();

  private readonly config = computed(() => this.documento().config);
  protected readonly conConcepto = computed(() => this.config().conceptoCorreccionClaseId != null);
  protected readonly conceptoEndpoint = SELECT_ENDPOINTS.conceptoCorreccion;
  protected readonly conceptoParams = computed(() => ({
    documento_clase_id: String(this.config().conceptoCorreccionClaseId ?? ''),
  }));

  protected readonly cabecera = signal<DocumentoPosRead | null>(null);
  protected readonly lineas = signal<readonly LineaDevolucion[]>([]);
  /** Cuánto se devuelve de cada línea, en el mismo orden que `lineas`. */
  protected readonly cantidades = signal<readonly number[]>([]);
  private readonly pagosFactura = signal<readonly PagoRead[]>([]);

  protected readonly isLoading = signal(true);
  protected readonly noDisponible = signal(false);
  protected readonly isSaving = signal(false);

  protected readonly form = this.fb.group({
    fecha: this.fb.control<Date | null>(startOfToday(), Validators.required),
    concepto: this.fb.control<ErpSelectOption | null>(null),
    comentario: this.fb.control<string | null>(null, Validators.maxLength(500)),
  });

  protected readonly titulo = computed(() => this.t().layout.nav[this.documento().navKey]);
  protected readonly encabezado = computed(() =>
    this.t().documentos.devolucion.titulo.replace('{numero}', this.cabecera()?.numero ?? ''),
  );
  /** Cliente, fecha y sede de la factura, para que se sepa qué se devuelve. */
  protected readonly resumenFactura = computed(() => {
    const c = this.cabecera();
    if (!c) return '';
    return [c.contacto_nombre_corto, formatFechaCorta(c.fecha, ''), c.sede_nombre]
      .filter((parte) => !!parte)
      .join(' · ');
  });

  /** Las líneas de la nota con las cantidades actuales. */
  private readonly devueltas = computed(() => {
    const cantidades = this.cantidades();
    return this.lineas().map((linea, i) => lineaDevuelta(linea, cantidades[i] ?? 0));
  });
  protected readonly totalesLinea = computed(() =>
    this.devueltas().map((linea) => calcularResumen([toLineaCalculo(linea)]).total),
  );
  protected readonly resumen = computed(() =>
    calcularResumen(this.devueltas().map(toLineaCalculo)),
  );
  protected readonly cantidadDevuelta = computed(() => sumarCantidades(this.devueltas()));
  protected readonly lineasDevueltas = computed(
    () => this.devueltas().filter((linea) => (linea.cantidad ?? 0) > 0).length,
  );
  /** El reintegro: los pagos de la factura recortados a lo que se devuelve. */
  protected readonly reintegro = computed(() =>
    recortarPagos(this.pagosFactura(), this.resumen().total),
  );
  protected readonly reintegroResumen = computed(() =>
    calcularPagos(this.reintegro(), this.resumen().total),
  );

  protected readonly breadcrumbItems = computed<readonly BreadcrumbItem[]>(() => {
    const slug = this.tenant.currentSlug();
    return [
      { label: this.t().layout.secciones.documentos },
      {
        label: this.titulo(),
        routerLink: slug ? ['/t', slug, ...this.config().routes.list.split('/')] : undefined,
      },
      { label: this.t().documentos.devolucion.nueva },
    ];
  });

  ngOnInit(): void {
    if (this.conConcepto()) {
      this.form.controls.concepto.addValidators(Validators.required);
      this.form.controls.concepto.updateValueAndValidity({ emitEvent: false });
    }
    const id = Number(this.factura());
    if (!Number.isFinite(id) || id <= 0 || !this.config().referencia) {
      this.marcarNoDisponible();
      return;
    }
    this.cargar(id);
  }

  protected cambiarCantidad(indice: number, valor: number | null): void {
    const linea = this.lineas()[indice];
    if (!linea) return;
    this.cantidades.update((actuales) =>
      actuales.map((cantidad, i) =>
        i === indice ? acotarCantidad(valor, linea.facturado) : cantidad,
      ),
    );
  }

  protected devolverTodo(): void {
    this.cantidades.set(this.lineas().map((linea) => linea.facturado));
  }

  protected devolverNada(): void {
    this.cantidades.set(this.lineas().map(() => 0));
  }

  protected onCancel(): void {
    const id = this.cabecera()?.id;
    const factura = this.facturaConfig();
    if (id != null && factura) {
      this.navegar(factura.routes.detail, id);
      return;
    }
    this.navegar(this.config().routes.list);
  }

  protected onSubmit(): void {
    const factura = this.cabecera();
    if (this.isSaving() || !factura) return;
    if (this.form.invalid) return;
    if (this.lineasDevueltas() === 0) {
      const tx = this.t().documentos.devolucion.toasts.sinLineas;
      this.toast.warn(tx.title, tx.desc);
      return;
    }

    const raw = this.form.getRawValue();
    const payload = devolucionToPayload(
      factura,
      this.config(),
      { fecha: raw.fecha, concepto: raw.concepto, comentario: raw.comentario },
      this.devueltas(),
    );
    const reintegro = this.reintegro();
    const tx = this.t().documentos.devolucion.toasts;

    this.isSaving.set(true);
    // Sin `errorToast: false`: `FormErrorService` avisa la validación y el
    // interceptor el resto.
    this.gateway
      .create(this.config(), payload)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (saved) => {
          const notaId = extractDocumentoId(saved);
          if (notaId == null) {
            this.isSaving.set(false);
            this.toast.success(tx.createSuccess.title, tx.createSuccess.desc);
            this.navegar(this.config().routes.list);
            return;
          }
          this.registrarReintegro(notaId, reintegro)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(() => {
              this.isSaving.set(false);
              this.toast.success(tx.createSuccess.title, tx.createSuccess.desc);
              this.navegar(this.config().routes.detail, notaId);
            });
        },
        error: (err: unknown) => {
          this.isSaving.set(false);
          this.formErrors.handle(this.form, err, tx.createError.title);
        },
      });
  }

  /**
   * Registra los pagos del reintegro, uno tras otro. Si alguno falla la nota ya
   * existe: se avisa con el motivo del backend y se abre igual su ficha.
   */
  private registrarReintegro(notaId: number, pagos: readonly PagoFormRawValue[]): Observable<void> {
    const payloads = reintegroToPayload(notaId, pagos);
    if (payloads.length === 0) return of(undefined);
    return concat(
      ...payloads.map((payload) => this.pagoService.crear(payload, { errorToast: false })),
    ).pipe(
      toArray(),
      map(() => undefined),
      catchError((err: unknown) => {
        const tx = this.t().documentos.devolucion.toasts.pagosError;
        this.toast.warn(tx.title, extractErrorMessage(err, tx.desc));
        return of(undefined);
      }),
    );
  }

  /** Cabecera, líneas y pagos de la factura. Solo se devuelve una aprobada y no anulada. */
  private cargar(id: number): void {
    const facturaConfig = this.facturaConfig();
    if (!facturaConfig) {
      this.marcarNoDisponible();
      return;
    }
    forkJoin({
      cabecera: this.gateway.getById(facturaConfig, id),
      lineas: this.detalleService.itemsDelDocumento<ComercialDetalleRead>(id),
      pagos: this.pagoService.listarPorDocumento(id),
    })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: ({ cabecera, lineas, pagos }) => {
          const read = cabecera as DocumentoPosRead;
          if (!read.estado_aprobado || read.estado_anulado) {
            this.marcarNoDisponible();
            return;
          }
          const devolvibles = lineasDesdeFactura(lineas);
          this.cabecera.set(read);
          this.lineas.set(devolvibles);
          this.cantidades.set(devolvibles.map((linea) => linea.facturado));
          this.pagosFactura.set(pagos);
          this.isLoading.set(false);
        },
        error: () => {
          this.marcarNoDisponible();
          const tx = this.t().documentos.devolucion.toasts.loadError;
          this.toast.error(tx.title, tx.desc);
        },
      });
  }

  /**
   * Config de la factura que la nota corrige: la que declara el tipo de su
   * `referencia`. Hace falta para leerla por el gateway y volver a su ficha.
   */
  private facturaConfig(): DocumentEntityConfig | null {
    const tipo = this.config().referencia?.documentoTipoId;
    return tipo == null ? null : (documentoPorTipo(tipo)?.config ?? null);
  }

  private marcarNoDisponible(): void {
    this.isLoading.set(false);
    this.noDisponible.set(true);
  }

  private navegar(ruta: string, id?: number): void {
    const slug = this.tenant.currentSlug();
    if (!slug) return;
    void this.router.navigate(['/t', slug, ...ruta.split('/'), ...(id != null ? [id] : [])]);
  }
}
