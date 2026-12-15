import { Component, DestroyRef, type OnInit, computed, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { finalize, forkJoin, type Observable } from 'rxjs';
import { ConfirmationService, type MenuItem } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { ButtonGroupModule } from 'primeng/buttongroup';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { MenuModule } from 'primeng/menu';
import { PaginatorModule, type PaginatorState } from 'primeng/paginator';
import { TabsModule } from 'primeng/tabs';
import {
  CAPACIDADES_DOCUMENTO_VACIAS,
  DIAN_DOCUMENT_URL,
  DocumentoDetalleService,
  DocumentoPagoService,
  ENTITY_DATA_GATEWAY,
  I18nService,
  LIST_PAGE_SIZE,
  MODELO,
  TenantService,
  ToastService,
  calcularPagos,
  calcularResumen,
  cantidadDesdeCabecera,
  capacidadesDocumento,
  comercialDetalleToFormValue,
  extractBlobErrorMessage,
  extractErrorMessage,
  lineasDesdeCabecera,
  pagoReadToFormValue,
  resumenDesdeCabecera,
  sumarCantidades,
  toLineaCalculo,
  type ComercialDetalleFormRawValue,
  type ComercialDetalleRead,
  type PagoFormRawValue,
  type ResumenDocumento,
} from '@reddoc/core';
import { BreadcrumbComponent, type BreadcrumbItem } from '@reddoc/feature-base';
import {
  ArchivosDialogComponent,
  ComercialDocumentoLineasTableComponent,
  ContabilidadDialogComponent,
  CorregirDocumentoDialogComponent,
  DocumentoElectronicoMenuComponent,
  ComercialDocumentoResumenComponent,
  DocumentEstadosComponent,
  DocumentoPagosTableComponent,
  type ArchivoOwner,
} from '@reddoc/feature-documentos';
import { AceptarConEnterDirective } from '@reddoc/ui';
import type { AppDict } from '@pos/i18n';
import { documentoDeDevolucion, type DocumentoPos } from '../../documentos.config';
import { cabeceraDesdeRead } from './documento-ficha.mapper';
import type { CabeceraFicha, DocumentoPosRead } from './documento-ficha.model';

/** Acciones que cambian el estado del documento. */
type AccionEstado = 'aprobar' | 'desaprobar' | 'anular';

/** Clave de confirmación de cada acción en `documentos.ficha`. */
const CONFIRMACION = {
  aprobar: 'confirmAprobar',
  desaprobar: 'confirmDesaprobar',
  anular: 'confirmAnular',
} as const;

/**
 * Ficha de un documento de la sección Documentos (factura POS, factura POS
 * electrónica, nota de ajuste POS, devolución POS). Una sola para los cuatro: el
 * documento llega por el `data.documento` de la ruta y el id por `:id`.
 *
 * Misma ficha que tenían en el ERP: cabecera, líneas y pagos en pestañas, el
 * resumen debajo y la botonera de estado. Las piezas de solo lectura vienen de
 * `@reddoc/feature-documentos` y las reglas de qué se puede hacer según el
 * estado, de `capacidadesDocumento` (`@reddoc/core`), las mismas que el ERP.
 *
 * Las acciones van por `ENTITY_DATA_GATEWAY` sin el toast del interceptor: esta
 * ficha avisa cada error, de cualquier status, con el mensaje del backend.
 * Las electrónicas suman el menú Electrónico (emitir, corregir e información),
 * el mismo del ERP. «Opciones» abre los archivos adjuntos, la contabilidad del
 * documento (su libro, contabilizar y descontabilizar) y, en las notas, la
 * corrección contable, con los mismos diálogos del ERP.
 */
@Component({
  selector: 'app-documento-ficha',
  standalone: true,
  host: { class: 'flex flex-col gap-5' },
  imports: [
    ButtonModule,
    ButtonGroupModule,
    ConfirmDialogModule,
    MenuModule,
    PaginatorModule,
    TabsModule,
    BreadcrumbComponent,
    AceptarConEnterDirective,
    ComercialDocumentoLineasTableComponent,
    DocumentoElectronicoMenuComponent,
    ComercialDocumentoResumenComponent,
    DocumentEstadosComponent,
    DocumentoPagosTableComponent,
    ArchivosDialogComponent,
    ContabilidadDialogComponent,
    CorregirDocumentoDialogComponent,
  ],
  providers: [ConfirmationService],
  templateUrl: './documento-ficha.component.html',
})
export class DocumentoFichaComponent implements OnInit {
  private readonly gateway = inject(ENTITY_DATA_GATEWAY);
  private readonly detalleService = inject(DocumentoDetalleService);
  private readonly pagoService = inject(DocumentoPagoService);
  private readonly tenant = inject(TenantService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  private readonly confirmation = inject(ConfirmationService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly i18n = inject<I18nService<AppDict>>(I18nService);

  protected readonly t = this.i18n.t;

  /** El documento, desde el `data` de la ruta. */
  readonly documento = input.required<DocumentoPos>();
  /** Id del documento (parámetro `:id` de la ruta). */
  readonly id = input<string>();

  private readonly config = computed(() => this.documento().config);
  protected readonly documentoId = computed(() => {
    const id = Number(this.id());
    return Number.isFinite(id) && id > 0 ? id : null;
  });

  protected readonly cabecera = signal<CabeceraFicha | null>(null);
  protected readonly isLoading = signal(true);
  protected readonly notFound = signal(false);

  /** Líneas de la página visible, en la forma del front. */
  protected readonly lines = signal<readonly ComercialDetalleFormRawValue[]>([]);
  protected readonly pageSize = LIST_PAGE_SIZE;
  /** Página visible de las líneas, 0-based como `p-paginator`. */
  protected readonly pagina = signal(0);
  protected readonly totalItems = signal(0);
  protected readonly cargandoItems = signal(false);
  /** Pagos del documento, anulados incluidos. */
  protected readonly pagos = signal<readonly PagoFormRawValue[]>([]);

  /** Acumulados que trae la cabecera (`resumenDesdeCabecera`, etc.). */
  private readonly resumenCabecera = signal<ResumenDocumento | null>(null);
  private readonly cantidadCabecera = signal<number | null>(null);
  private readonly lineasCabecera = signal<number | null>(null);

  /** Acción en vuelo: sus botones cargan y no aceptan un segundo click. */
  protected readonly enCurso = signal<AccionEstado | 'imprimir' | null>(null);

  protected readonly titulo = computed(() => this.t().layout.nav[this.documento().navKey]);
  protected readonly esElectronico = computed(() => this.config().electronico != null);
  protected readonly dianUrl = computed(() => {
    const cue = this.cabecera()?.cue;
    return cue ? `${DIAN_DOCUMENT_URL}${cue}` : null;
  });

  /**
   * Las líneas se paginan solo si la cabecera trae el resumen y el número de
   * líneas; si faltara alguno, se traen todas para sumarlas.
   */
  protected readonly paginada = computed(
    () => this.resumenCabecera() !== null && this.lineasCabecera() !== null,
  );
  protected readonly resumen = computed<ResumenDocumento>(() => {
    const cabecera = this.resumenCabecera();
    return this.paginada() && cabecera
      ? cabecera
      : calcularResumen(this.lines().map(toLineaCalculo));
  });
  protected readonly totalLineas = computed(() => {
    const cabecera = this.lineasCabecera();
    return this.paginada() && cabecera !== null ? cabecera : this.lines().length;
  });
  protected readonly totalCantidad = computed(
    () => this.cantidadCabecera() ?? sumarCantidades(this.lines()),
  );
  protected readonly pagosResumen = computed(() =>
    calcularPagos(this.pagos(), this.resumen().total),
  );
  /** La columna REF solo si alguna línea vino de otro documento (notas y devoluciones). */
  protected readonly tieneReferencias = computed(() =>
    this.lines().some((linea) => linea.documento_detalle_afectado !== null),
  );

  /** Qué ofrece la botonera con las banderas actuales: la tabla del ERP. */
  private readonly capacidades = computed(() => {
    const cab = this.cabecera();
    return cab ? capacidadesDocumento(cab.estados) : CAPACIDADES_DOCUMENTO_VACIAS;
  });
  protected readonly puedeAprobar = computed(() => this.capacidades().puedeAprobar);

  /** Con qué se devuelve esta factura (nota de ajuste o devolución); `null` en las notas. */
  protected readonly devolucion = computed(() => documentoDeDevolucion(this.config()));
  /** Solo se devuelve lo que se vendió: una factura aprobada y no anulada. */
  protected readonly puedeDevolver = computed(() => {
    const estados = this.cabecera()?.estados;
    return !!estados?.estado_aprobado && !estados.estado_anulado;
  });

  /**
   * Dropdown "Acciones": desaprobar y, si el documento se anula (facturas),
   * anular. Anular no va como botón propio: es irreversible.
   */
  protected readonly accionesItems = computed<MenuItem[]>(() => {
    const a = this.t().documentos.ficha.acciones;
    const caps = this.capacidades();
    const ocupado = this.enCurso() !== null;
    const items: MenuItem[] = [
      {
        label: a.desaprobar,
        icon: 'pi pi-times-circle',
        disabled: !caps.puedeDesaprobar || ocupado,
        command: () => this.confirmar('desaprobar'),
      },
    ];
    if (this.config().capabilities.canAnular) {
      items.push({
        label: a.anular,
        icon: 'pi pi-ban',
        disabled: !caps.puedeAnular || ocupado,
        command: () => this.confirmar('anular'),
      });
    }
    return items;
  });

  protected readonly archivosVisible = signal(false);
  protected readonly contabilidadVisible = signal(false);
  protected readonly corregirVisible = signal(false);

  /** Dueño de los archivos: el documento abierto. */
  protected readonly archivosOwner = computed<ArchivoOwner | null>(() => {
    const id = this.documentoId();
    return id === null ? null : { modelo: MODELO.general.documento, objetoId: id };
  });

  /**
   * Dropdown "Opciones", como en el ERP: archivos y, apartadas por una línea, la
   * contabilidad del documento y, si lo admite (`capabilities.canCorregir`, las
   * notas), la corrección contable, que solo se habilita en un documento aprobado
   * y sin contabilizar (`puedeCorregir`). El permiso de (des)contabilizar lo
   * decide el backend: el libro se consulta igual.
   */
  protected readonly opcionesItems = computed<MenuItem[]>(() => {
    const { archivos, contabilidad, corregir } = this.t().fichaDocumento;
    const items: MenuItem[] = [
      {
        label: archivos.title,
        icon: 'pi pi-folder',
        command: () => this.archivosVisible.set(true),
      },
    ];
    items.push(
      { separator: true },
      {
        label: contabilidad.title,
        icon: 'pi pi-book',
        command: () => this.contabilidadVisible.set(true),
      },
    );
    if (this.config().capabilities.canCorregir) {
      items.push({
        label: corregir.action,
        icon: 'pi pi-wrench',
        disabled: !this.capacidades().puedeCorregir,
        command: () => this.corregirVisible.set(true),
      });
    }
    return items;
  });

  protected readonly breadcrumbItems = computed<readonly BreadcrumbItem[]>(() => {
    const slug = this.tenant.currentSlug();
    return [
      { label: this.t().layout.secciones.documentos },
      {
        label: this.titulo(),
        routerLink: slug ? ['/t', slug, ...this.config().routes.list.split('/')] : undefined,
      },
      { label: `ID ${this.id() ?? ''}` },
    ];
  });

  ngOnInit(): void {
    const id = this.documentoId();
    if (id === null) {
      this.isLoading.set(false);
      this.notFound.set(true);
      return;
    }
    this.cargar(id);
  }

  /** Tras emitir o corregir a la DIAN: el estado electrónico y el CUE cambian en el backend. */
  protected recargar(): void {
    const id = this.documentoId();
    if (id !== null) this.cargar(id);
  }

  /** Se edita mientras no esté aprobado ni anulado, en su formulario. */
  protected readonly puedeEditar = computed(() => {
    const estados = this.cabecera()?.estados;
    return !!estados && !estados.estado_aprobado && !estados.estado_anulado;
  });

  protected editar(): void {
    const slug = this.tenant.currentSlug();
    const id = this.documentoId();
    if (!slug || id === null) return;
    void this.router.navigate(['/t', slug, ...this.config().routes.edit.split('/'), id]);
  }

  /** Abre la pantalla de devolución con esta factura como referencia. */
  protected devolver(): void {
    const slug = this.tenant.currentSlug();
    const destino = this.devolucion();
    const id = this.documentoId();
    if (!slug || !destino || id === null) return;
    void this.router.navigate(['/t', slug, ...destino.config.routes.new.split('/')], {
      queryParams: { factura: id },
    });
  }

  protected volver(): void {
    const slug = this.tenant.currentSlug();
    if (!slug) return;
    void this.router.navigate(['/t', slug, ...this.config().routes.list.split('/')]);
  }

  protected imprimir(): void {
    const id = this.documentoId();
    if (id === null || this.enCurso() !== null) return;
    this.enCurso.set('imprimir');
    this.gateway
      .imprimir(this.config(), id)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.enCurso.set(null)),
      )
      .subscribe({
        // El mensaje del backend viene dentro del blob.
        error: (err: unknown) => {
          const tx = this.t().documentos.toasts.imprimirError;
          void extractBlobErrorMessage(err, tx.desc).then((mensaje) =>
            this.toast.error(tx.title, mensaje),
          );
        },
      });
  }

  /** Pide confirmación y, al aceptar, ejecuta la acción de estado. */
  protected confirmar(accion: AccionEstado): void {
    const id = this.documentoId();
    if (id === null || this.enCurso() !== null) return;
    const tx = this.t();
    const c = tx.documentos.ficha[CONFIRMACION[accion]];
    const peligrosa = accion === 'anular';
    this.confirmation.confirm({
      header: c.header,
      message: c.message,
      icon: peligrosa ? 'pi pi-ban' : 'pi pi-check-circle',
      acceptLabel: tx.documentos.ficha.acciones[accion],
      // Enter confirma lo que se deshace; anular no, que un Enter de más lo congela.
      acceptButtonProps: peligrosa ? { severity: 'danger' } : { autofocus: true },
      rejectLabel: tx.common.actions.cancel,
      rejectButtonProps: { severity: 'secondary', outlined: true },
      accept: () => this.ejecutar(accion, id),
    });
  }

  protected onItemsPageChange(event: PaginatorState): void {
    const id = this.documentoId();
    const pagina = event.page ?? 0;
    if (id === null || pagina === this.pagina()) return;
    this.cargandoItems.set(true);
    this.detalleService
      .paginaDeItems<ComercialDetalleRead>(id, pagina + 1)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.cargandoItems.set(false)),
      )
      .subscribe({
        next: (items) => {
          this.pagina.set(pagina);
          this.totalItems.set(items.count);
          this.lines.set(items.results.map((linea) => comercialDetalleToFormValue(linea)));
        },
        error: () => this.avisarErrorLineas(),
      });
  }

  /** Avisa y recarga la ficha: la cabecera y la botonera leen el estado nuevo. */
  private ejecutar(accion: AccionEstado, id: number): void {
    this.enCurso.set(accion);
    this.llamada(accion, id)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.enCurso.set(null)),
      )
      .subscribe({
        next: () => {
          const tx = this.t().documentos.ficha.toasts[`${accion}Success` as const];
          this.toast.success(tx.title, tx.desc);
          this.cargar(id);
        },
        error: (err: unknown) => {
          const tx = this.t().documentos.ficha.toasts[`${accion}Error` as const];
          this.toast.error(tx.title, extractErrorMessage(err, tx.desc));
        },
      });
  }

  private llamada(accion: AccionEstado, id: number): Observable<unknown> {
    const config = this.config();
    const opts = { errorToast: false };
    switch (accion) {
      case 'aprobar':
        return this.gateway.aprobar(config, id, opts);
      case 'desaprobar':
        return this.gateway.desaprobar(config, id, opts);
      case 'anular':
        return this.gateway.anular(config, id, opts);
    }
  }

  /** Cabecera, primera página de líneas y pagos, en paralelo. */
  private cargar(id: number): void {
    forkJoin({
      cabecera: this.gateway.getById(this.config(), id),
      lineas: this.detalleService.paginaDeItems<ComercialDetalleRead>(id, 1),
      pagos: this.pagoService.listarPorDocumento(id),
    })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: ({ cabecera, lineas, pagos }) => {
          const read = cabecera as DocumentoPosRead;
          this.cabecera.set(cabeceraDesdeRead(read, this.config()));
          this.resumenCabecera.set(resumenDesdeCabecera(read));
          this.cantidadCabecera.set(cantidadDesdeCabecera(read));
          this.lineasCabecera.set(lineasDesdeCabecera(read));
          this.pagina.set(0);
          this.totalItems.set(lineas.count);
          this.lines.set(lineas.results.map((linea) => comercialDetalleToFormValue(linea)));
          if (!this.paginada() && lineas.count > lineas.results.length) {
            this.cargarTodasLasLineas(id);
          }
          this.pagos.set(pagos.map((pago) => pagoReadToFormValue(pago)));
          this.isLoading.set(false);
        },
        // El interceptor ya avisó el error (404, 5xx, red…): aquí solo se muestra
        // el estado vacío de la ficha, sin repetir el toast.
        error: () => {
          this.isLoading.set(false);
          this.notFound.set(true);
        },
      });
  }

  /** Todas las líneas, para sumarlas cuando no se puede paginar (ver `paginada`). */
  private cargarTodasLasLineas(id: number): void {
    this.cargandoItems.set(true);
    this.detalleService
      .itemsDelDocumento<ComercialDetalleRead>(id)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.cargandoItems.set(false)),
      )
      .subscribe({
        next: (items) => this.lines.set(items.map((linea) => comercialDetalleToFormValue(linea))),
        error: () => this.avisarErrorLineas(),
      });
  }

  private avisarErrorLineas(): void {
    const tx = this.t().documentos.ficha.toasts.lineasError;
    this.toast.error(tx.title, tx.desc);
  }
}
