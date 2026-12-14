import { Component, DestroyRef, type OnInit, computed, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DecimalPipe } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import {
  catchError,
  concat,
  forkJoin,
  ignoreElements,
  map,
  of,
  switchMap,
  toArray,
  type Observable,
} from 'rxjs';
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
  fromIsoDate,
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
  cambiosLineas,
  devolucionCabeceraToPayload,
  devolucionToPayload,
  mismoReintegro,
  notaSobreFactura,
  type NotaEnFactura,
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
 *
 * La misma pantalla edita una nota sin aprobar (`…/<nota>/editar/:id`): parte de
 * lo que la nota ya devuelve y guarda solo lo que cambió (`cambiosLineas`).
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
  /** Id de la factura que se devuelve (query param `factura`): alta. */
  readonly factura = input<string>();
  /** Id de la nota (parámetro `:id` de `editar/:id`): edición de una sin aprobar. */
  readonly id = input<string>();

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

  /** Nota en edición: su id, cómo quedó guardada y sus pagos. `null` en alta. */
  protected readonly notaId = signal<number | null>(null);
  private readonly guardada = signal<NotaEnFactura | null>(null);
  private readonly pagosNota = signal<readonly PagoRead[]>([]);
  /** Líneas de la nota que no están en la factura: se conservan sin tocarlas. */
  protected readonly sinPareja = computed(() => this.guardada()?.sinPareja ?? 0);
  protected readonly isEditMode = computed(() => this.notaId() !== null);

  protected readonly isLoading = signal(true);
  protected readonly noDisponible = signal(false);
  protected readonly isSaving = signal(false);

  protected readonly form = this.fb.group({
    fecha: this.fb.control<Date | null>(startOfToday(), Validators.required),
    concepto: this.fb.control<ErpSelectOption | null>(null),
    comentario: this.fb.control<string | null>(null, Validators.maxLength(500)),
  });

  protected readonly titulo = computed(() => this.t().layout.nav[this.documento().navKey]);
  /** Número de la nota en edición, para el título. */
  private readonly notaNumero = signal<string | null>(null);
  /** «Devolución de la factura X»: el título del alta y el subtítulo de la edición. */
  protected readonly deLaFactura = computed(() =>
    this.t().documentos.devolucion.titulo.replace('{numero}', this.cabecera()?.numero ?? ''),
  );
  protected readonly encabezado = computed(() =>
    this.isEditMode()
      ? this.t().documentos.devolucion.tituloEdicion.replace('{numero}', this.notaNumero() ?? '')
      : this.deLaFactura(),
  );
  protected readonly avisoSinPareja = computed(() =>
    this.t().documentos.devolucion.sinPareja.replace('{n}', String(this.sinPareja())),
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
      {
        label: this.isEditMode()
          ? `ID ${this.notaId() ?? ''}`
          : this.t().documentos.devolucion.nueva,
      },
    ];
  });

  ngOnInit(): void {
    if (this.conConcepto()) {
      this.form.controls.concepto.addValidators(Validators.required);
      this.form.controls.concepto.updateValueAndValidity({ emitEvent: false });
    }
    if (!this.config().referencia) {
      this.marcarNoDisponible();
      return;
    }
    const notaId = aId(this.id());
    if (notaId !== null) {
      this.cargarNota(notaId);
      return;
    }
    const facturaId = aId(this.factura());
    if (facturaId === null) {
      this.marcarNoDisponible();
      return;
    }
    this.cargarFactura(facturaId);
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
    const notaId = this.notaId();
    if (notaId !== null) {
      this.navegar(this.config().routes.detail, notaId);
      return;
    }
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
    if (this.lineasDevueltas() + this.sinPareja() === 0) {
      const tx = this.t().documentos.devolucion.toasts.sinLineas;
      this.toast.warn(tx.title, tx.desc);
      return;
    }

    const notaId = this.notaId();
    if (notaId !== null) {
      this.guardarEdicion(notaId, factura);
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
   * Guarda una nota existente: primero las líneas (solo lo que cambió), luego la
   * cabecera y por último el reintegro, si dejó de cuadrar con lo devuelto. Va en
   * serie y se detiene en el primer error: lo ya guardado queda, y la validación
   * la avisa `FormErrorService` (el resto, el interceptor).
   */
  private guardarEdicion(notaId: number, factura: DocumentoPosRead): void {
    const guardada = this.guardada();
    if (!guardada) return;
    const raw = this.form.getRawValue();
    const config = this.config();
    const lineas = cambiosLineas(this.lineas(), this.cantidades(), guardada, config.lotes != null);
    const cabecera = devolucionCabeceraToPayload(factura, config, {
      fecha: raw.fecha,
      concepto: raw.concepto,
      comentario: raw.comentario,
    });
    const reintegro = this.reintegro();
    const pagos$ = mismoReintegro(this.pagosNota(), reintegro)
      ? []
      : [
          ...this.pagosNota()
            .filter((pago) => !pago.estado_anulado)
            .map((pago) => this.pagoService.eliminar(pago.id)),
          ...reintegroToPayload(notaId, reintegro).map((pago) => this.pagoService.crear(pago)),
        ];
    const pasos: Observable<unknown>[] = [
      ...lineas.eliminar.map((id) => this.detalleService.eliminar(id)),
      ...lineas.actualizar.map(({ id, payload }) => this.detalleService.actualizar(id, payload)),
      ...lineas.crear.map((payload) => this.detalleService.crear(notaId, payload)),
      this.gateway.update(config, notaId, cabecera),
      ...pagos$,
    ];
    const tx = this.t().documentos.devolucion.toasts;

    this.isSaving.set(true);
    concat(...pasos)
      .pipe(ignoreElements(), takeUntilDestroyed(this.destroyRef))
      .subscribe({
        complete: () => {
          this.isSaving.set(false);
          this.toast.success(tx.editSuccess.title, tx.editSuccess.desc);
          this.navegar(config.routes.detail, notaId);
        },
        error: (err: unknown) => {
          this.isSaving.set(false);
          this.formErrors.handle(this.form, err, tx.editError.title);
          // Lo que alcanzó a guardarse ya está en el backend: se relee la nota para
          // que la pantalla no ofrezca crear de nuevo una línea ya creada.
          this.cargarNota(notaId);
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

  /** Alta: la factura que se devuelve, con todo lo facturado como punto de partida. */
  private cargarFactura(id: number): void {
    const factura$ = this.leerFactura(id);
    if (!factura$) {
      this.marcarNoDisponible();
      return;
    }
    factura$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: ({ cabecera, lineas, pagos }) => {
        if (!cabecera.estado_aprobado || cabecera.estado_anulado) {
          this.marcarNoDisponible();
          return;
        }
        const devolvibles = lineasDesdeFactura(lineas);
        this.cabecera.set(cabecera);
        this.lineas.set(devolvibles);
        this.cantidades.set(devolvibles.map((linea) => linea.facturado));
        this.pagosFactura.set(pagos);
        this.isLoading.set(false);
      },
      error: () => this.avisarErrorCarga(),
    });
  }

  /**
   * Edición: la nota (sin aprobar), su factura, sus líneas y sus pagos. Las
   * cantidades arrancan en lo que la nota ya devuelve.
   */
  private cargarNota(notaId: number): void {
    this.gateway
      .getById(this.config(), notaId)
      .pipe(
        switchMap((leida) => {
          const nota = leida as DocumentoNotaRead;
          const factura$ =
            nota.documento_referencia != null ? this.leerFactura(nota.documento_referencia) : null;
          if (nota.estado_aprobado || !factura$) return of(null);
          return forkJoin({
            nota: of(nota),
            factura: factura$,
            lineasNota: this.detalleService.itemsDelDocumento<ComercialDetalleRead>(notaId),
            pagosNota: this.pagoService.listarPorDocumento(notaId),
          });
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (datos) => {
          if (!datos) {
            this.marcarNoDisponible();
            return;
          }
          const { nota, factura, lineasNota, pagosNota } = datos;
          const devolvibles = lineasDesdeFactura(factura.lineas);
          const guardada = notaSobreFactura(devolvibles, lineasNota);
          this.notaId.set(notaId);
          this.notaNumero.set(nota.numero);
          this.guardada.set(guardada);
          this.pagosNota.set(pagosNota);
          this.cabecera.set(factura.cabecera);
          this.lineas.set(devolvibles);
          this.cantidades.set(guardada.cantidades);
          this.pagosFactura.set(factura.pagos);
          this.form.reset({
            fecha: fromIsoDate(nota.fecha),
            concepto:
              nota.documento_concepto_correccion != null
                ? {
                    id: nota.documento_concepto_correccion,
                    nombre: nota.documento_concepto_correccion_nombre ?? '',
                  }
                : null,
            comentario: nota.comentario,
          });
          this.isLoading.set(false);
        },
        error: () => this.avisarErrorCarga(),
      });
  }

  /** Cabecera, líneas y pagos de la factura; `null` si la nota no declara de qué tipo es. */
  private leerFactura(id: number): Observable<FacturaLeida> | null {
    const facturaConfig = this.facturaConfig();
    if (!facturaConfig) return null;
    return forkJoin({
      cabecera: this.gateway
        .getById(facturaConfig, id)
        .pipe(map((leida) => leida as DocumentoPosRead)),
      lineas: this.detalleService.itemsDelDocumento<ComercialDetalleRead>(id),
      pagos: this.pagoService.listarPorDocumento(id),
    });
  }

  private avisarErrorCarga(): void {
    this.marcarNoDisponible();
    const tx = this.t().documentos.devolucion.toasts.loadError;
    this.toast.error(tx.title, tx.desc);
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

/** La factura que se devuelve, leída de una vez. */
interface FacturaLeida {
  readonly cabecera: DocumentoPosRead;
  readonly lineas: ComercialDetalleRead[];
  readonly pagos: PagoRead[];
}

/** Lo que la edición lee de la nota, además de la cabecera común. */
interface DocumentoNotaRead extends DocumentoPosRead {
  readonly documento_referencia?: number | null;
  readonly documento_concepto_correccion?: number | null;
}

/** Id de un parámetro de ruta; `null` si no es un id utilizable. */
function aId(valor: string | undefined): number | null {
  const id = Number(valor);
  return valor && Number.isFinite(id) && id > 0 ? id : null;
}
