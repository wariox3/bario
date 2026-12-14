import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  effect,
  inject,
  input,
  linkedSignal,
  signal,
  untracked,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  type Observable,
  type Subscription,
  catchError,
  defer,
  finalize,
  forkJoin,
  of,
  throwError,
} from 'rxjs';
import { FormArray, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { CheckboxModule } from 'primeng/checkbox';
import { InputNumberModule } from 'primeng/inputnumber';
import { InputTextModule } from 'primeng/inputtext';
import { type Popover, PopoverModule } from 'primeng/popover';
import { TooltipModule } from 'primeng/tooltip';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { PaginatorModule, type PaginatorState } from 'primeng/paginator';
import { ConfirmationService } from 'primeng/api';
import {
  DOCUMENTO_DETALLE_DETALLE_MAX,
  DocumentoDetalleService,
  ErpSelectDataService,
  I18nService,
  ItemService,
  LIST_PAGE_SIZE,
  PrecioDetalleService,
  SELECT_ENDPOINTS,
  aplicarDeltas,
  calcularResumen,
  catalogoCompartido,
  comercialDetalleToFormValue,
  comercialDetalleToPayload,
  formatCop,
  lineBase,
  lineBruto,
  lineNeto,
  precioUnitarioConImpuestos,
  precioUnitarioSinImpuestos,
  sumarCantidades,
  tasasDelItem,
  toItemOption,
  toLineaCalculo,
  ToastService,
  type ComercialDetalleFormRawValue,
  type ComercialDetalleRead,
  type ErpSelectOption,
  type Item,
  type ItemOption,
  type LineaCalculo,
  type LoteLinea,
  type ModoLotes,
  type ResumenDocumento,
  type TasaImpuesto,
} from '@reddoc/core';
import {
  LineasDiferidas,
  LineasEnCursoError,
  agregarFilas,
  cambiosDeEstado,
  createComercialDetalleGroup,
  type ComercialDetalleGroup,
  type LineaGuardada,
} from '@reddoc/core/formulario';
import { ErpApiSelectComponent } from '@reddoc/ui';
import {
  ErpImpuestoSelectComponent,
  ErpItemAutocompleteComponent,
  IMPUESTO_SELECCIONAR_ENDPOINT,
  LotesLineaBotonComponent,
  LotesLineaDialogComponent,
  tasaFromImpuestoOption,
  type ImpuestoSeleccionarOption,
} from '@reddoc/feature-documentos';
import type { AppDict } from '@pos/i18n';
import { ItemRapidoDialogComponent } from '../../../vender/item-rapido/components/item-rapido-dialog/item-rapido-dialog.component';

/** Cómo estaba guardada una línea: lo que se le resta a lo guardado si cambia. */
interface LineaOriginal {
  readonly calculo: LineaCalculo;
  readonly cantidad: number | null;
}

function lineaOriginal(leida: ComercialDetalleRead): LineaOriginal {
  const valor = comercialDetalleToFormValue(leida);
  return { calculo: toLineaCalculo(valor), cantidad: valor.cantidad };
}

/** Los documentos del POS son de venta: el catálogo de impuestos se acota a ellos. */
const IMPUESTOS_VENTA = { venta: 'True' } as const;

/**
 * Tabla editable de **líneas** de un documento del POS (factura POS, nota de
 * ajuste, devolución). Es la tabla de líneas del ERP (`ComercialDocumentoDetalles`)
 * recortada a lo que usan estos documentos: sin importar desde documento, AIU,
 * lector de barras, centro de costo ni modo compra. Crear un ítem desde una línea
 * abre el diálogo rápido de la caja en vez del maestro del ERP.
 *
 * La lógica es la misma y vive en `@reddoc/core/formulario`: el `FormArray` es del
 * form padre; en **alta** las líneas viajan embebidas al crear el documento y en
 * **edición** quedan pendientes y las persiste `saveAll()` contra
 * `documento-detalle` cuando el form guarda (`LineasDiferidas`).
 *
 * `OnPush`: la plantilla solo lee signals —el espejo `lines` y lo derivado de él— y
 * lo que cambia sin pasar por el valor (tocado, sucio) entra por `cambiosDeEstado`.
 */
@Component({
  selector: 'app-lineas-documento',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    FormsModule,
    ReactiveFormsModule,
    ButtonModule,
    CheckboxModule,
    InputNumberModule,
    InputTextModule,
    PopoverModule,
    TooltipModule,
    ConfirmDialogModule,
    PaginatorModule,
    ErpItemAutocompleteComponent,
    ErpImpuestoSelectComponent,
    ErpApiSelectComponent,
    LotesLineaBotonComponent,
    LotesLineaDialogComponent,
    ItemRapidoDialogComponent,
  ],
  providers: [ConfirmationService],
  templateUrl: './lineas-documento.component.html',
  styleUrl: './lineas-documento.component.scss',
})
export class LineasDocumentoComponent {
  private readonly i18n = inject<I18nService<AppDict>>(I18nService);
  private readonly detalleService = inject(DocumentoDetalleService);
  private readonly itemService = inject(ItemService);
  private readonly precioDetalleService = inject(PrecioDetalleService);
  private readonly selectData = inject(ErpSelectDataService);
  private readonly confirmation = inject(ConfirmationService);
  private readonly toast = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly t = this.i18n.t;
  protected readonly formatMoney = formatCop;
  /** Largo que acepta el backend para el detalle de la línea. */
  protected readonly detalleMax = DOCUMENTO_DETALLE_DETALLE_MAX;

  /** FormArray de líneas, propiedad del form padre. */
  readonly detalles = input.required<FormArray<ComercialDetalleGroup>>();

  /** Id del documento en edición (`null` en alta). */
  readonly documentId = input<number | null>(null);

  /**
   * Lista de precios del cliente de la cabecera (`precioListaDeContacto`): al
   * elegir un ítem se cotiza contra ella y ese precio pisa el del ítem.
   */
  readonly precioListaId = input<number | null>(null);

  /** Almacén de la cabecera: lo toma cada línea nueva. */
  readonly almacenPorDefecto = input<ErpSelectOption | null>(null);

  /** Catálogo de almacenes, cargado una vez para todas las filas. */
  protected readonly almacenCatalogo = catalogoCompartido(SELECT_ENDPOINTS.almacen);

  /**
   * Cómo capturan lotes las líneas, según la config del documento. Con valor
   * aparece la columna **Lotes**; `null` ⇒ el documento no lleva lotes.
   */
  readonly modoLotes = input<ModoLotes | null>(null);

  /** Línea cuyo diálogo de lotes está abierto. */
  protected readonly lineaLotes = signal<ComercialDetalleGroup | null>(null);

  protected abrirLotes(group: ComercialDetalleGroup): void {
    this.lineaLotes.set(group);
  }

  /** Lotes confirmados en el diálogo: quedan en la línea, que pasa a estar pendiente. */
  protected aplicarLotes(lotes: LoteLinea[]): void {
    const group = this.lineaLotes();
    if (!group) return;
    group.controls.lotes.setValue(lotes);
    group.controls.lotes.markAsDirty();
  }

  /**
   * En edición la tabla trae sus propias líneas, de a una página de 25
   * (`LIST_PAGE_SIZE`). Va con `resumenBase`: sin todas las líneas, el resumen no
   * se puede sumar en el front.
   */
  readonly paginada = input(false);

  /** Resumen que calculó el backend con todas las líneas guardadas. Solo con `paginada`. */
  readonly resumenBase = input<ResumenDocumento | null>(null);

  /** Número de líneas guardadas, según la cabecera. Solo con `paginada`. */
  readonly lineasBase = input<number | null>(null);

  /** Unidades guardadas, según la cabecera. Solo con `paginada`. */
  readonly cantidadBase = input<number | null>(null);

  protected readonly pageSize = LIST_PAGE_SIZE;

  /** Página visible, 0-based como `p-paginator`. */
  protected readonly pagina = signal(0);

  /** Líneas guardadas del documento según el backend (el `count` de la página). */
  protected readonly totalLineas = signal(0);

  private readonly cargandoPagina = signal(false);
  private paginaSub: Subscription | null = null;

  /** Resumen guardado vigente: arranca en `resumenBase` y se mueve con cada línea guardada. */
  private readonly baseGuardada = linkedSignal(() => this.resumenBase());

  /** Líneas guardadas vigentes, para «Total líneas». */
  private readonly lineasGuardadas = linkedSignal(() => this.lineasBase());

  /** Unidades guardadas vigentes, para «Total cantidad». */
  private readonly cantidadGuardada = linkedSignal(() => this.cantidadBase());

  /** Cómo está guardada cada línea persistida que pasó por la tabla, por id. */
  private readonly originales = new Map<number, LineaOriginal>();

  /** El padre está trayendo las líneas guardadas: se ve «Cargando líneas…». */
  readonly cargando = input<boolean>(false);

  protected readonly mostrarCargando = computed(() => this.cargando() || this.cargandoPagina());

  /** Columnas de la tabla, para el `colspan` del estado vacío. */
  protected readonly columnCount = computed(() => 12 + (this.modoLotes() ? 1 : 0));

  /** Reemplazo de líneas en curso (lee todas las páginas antes de reemplazar). */
  protected readonly reemplazando = signal(false);

  /** Espejo reactivo del valor del array para la tabla, los totales y el resumen. */
  protected readonly lines = signal<readonly ComercialDetalleFormRawValue[]>([]);

  /** Filas marcadas para quitar en bloque (por `FormGroup`: las nuevas no tienen id). */
  private readonly marcadas = signal<ReadonlySet<ComercialDetalleGroup>>(new Set());

  /** Filas marcadas que siguen en la tabla. */
  protected readonly seleccionadas = computed(() => {
    this.lines();
    const marcadas = this.marcadas();
    return this.montada() ? this.detalles().controls.filter((row) => marcadas.has(row)) : [];
  });

  protected readonly todasSeleccionadas = computed(
    () => this.lines().length > 0 && this.seleccionadas().length === this.lines().length,
  );

  protected readonly seleccionParcial = computed(
    () => this.seleccionadas().length > 0 && !this.todasSeleccionadas(),
  );

  /** Hay al menos una línea: la página pinta el resumen solo entonces. */
  readonly hayLineas = computed(
    () => this.lines().length > 0 || this.totalLineas() > this.lineas.bajas().length,
  );

  /**
   * Resumen del documento. Paginada, parte del resumen guardado y le suma solo lo
   * que cambió (`aplicarDeltas`).
   */
  readonly resumen = computed<ResumenDocumento>(() => {
    const { actuales, originales } = this.comparables();
    const base = this.baseGuardada();
    const calculo = actuales.map(toLineaCalculo);
    if (!this.paginada() || !base) return calcularResumen(calculo);
    return aplicarDeltas(
      base,
      calculo,
      originales.map((original) => original.calculo),
    );
  });

  /** Número de líneas del documento (fila «Total líneas» del resumen). */
  readonly conteoLineas = computed(() => {
    const { actuales, originales } = this.comparables();
    const base = this.lineasGuardadas();
    if (!this.paginada() || base == null) return actuales.length;
    return base + actuales.length - originales.length;
  });

  /** Unidades del documento (fila «Total cantidad» del resumen). */
  readonly totalCantidad = computed(() => {
    const { actuales, originales } = this.comparables();
    const base = this.cantidadGuardada();
    if (!this.paginada() || base == null) return sumarCantidades(actuales);
    return base + sumarCantidades(actuales) - sumarCantidades(originales);
  });

  /** Filas visibles y editadas de otras páginas, y los originales de esas y de las quitadas. */
  private readonly comparables = computed(() => {
    const visibles = this.lines();
    const fuera = this.lineas.fueraDePagina().map((fila) => fila.getRawValue());
    const actuales = [...visibles, ...fuera];
    const ids = actuales.map((linea) => linea.id).concat(this.lineas.bajas());
    const originales = ids.flatMap((id) => {
      const original = id != null ? this.originales.get(id) : undefined;
      return original ? [original] : [];
    });
    return { actuales, originales };
  });

  /** Altas, ediciones y bajas pendientes; las persiste `saveAll()` al guardar el documento. */
  private readonly lineas = new LineasDiferidas<ComercialDetalleGroup, ComercialDetalleRead>({
    detalles: () => this.detalles(),
    documentId: () => this.documentId(),
    service: this.detalleService,
    tieneContenido: (fila) => fila.controls.item.value != null,
    payload: (fila) => comercialDetalleToPayload(fila.getRawValue(), this.modoLotes() != null),
    reconstruir: (leida) => createComercialDetalleGroup(comercialDetalleToFormValue(leida)),
    alGuardar: (cambio) => this.alGuardado(cambio),
  });

  /** Guardado, reemplazo o página en curso: el form padre deshabilita "Guardar". */
  readonly ocupado = computed(
    () => this.lineas.guardando() || this.reemplazando() || this.cargandoPagina(),
  );

  /** `true` desde que el effect de sincronización corrió, con los inputs ya asignados. */
  private readonly montada = signal(false);

  /** Sube con cada cambio de tocado o sucio de las filas, que no mueve `lines`. */
  private readonly revisionEstado = signal(0);

  private readonly pendientes = computed<ReadonlySet<ComercialDetalleGroup>>(() => {
    this.lines();
    this.revisionEstado();
    return this.montada() ? new Set(this.lineas.pendientes()) : new Set();
  });

  private readonly cambiosPendientes = computed(() => {
    this.lines();
    this.revisionEstado();
    return this.montada() ? this.lineas.pendingCount() : 0;
  });

  /** Filas que recorre la plantilla (copia: `FormArray` muta `controls` en el lugar). */
  protected readonly filas = computed(() => {
    this.lines();
    return this.montada() ? [...this.detalles().controls] : [];
  });

  /** Montos de cada fila, en el orden del array. */
  protected readonly montos = computed(() =>
    this.lines().map((line) => ({
      subtotal: lineBruto(line),
      base: lineBase(line),
      neto: lineNeto(line),
    })),
  );

  /** Suscripciones de cada fila cableada; se cierran cuando la fila sale del array. */
  private readonly cableadas = new Map<ComercialDetalleGroup, Subscription>();

  /** Pool de tasas de venta del catálogo: con él se calcula cualquier impuesto elegido. */
  protected readonly impuestosCatalog = signal<readonly TasaImpuesto[]>([]);

  /** Línea para la que se está creando un ítem con el diálogo rápido de la caja. */
  protected readonly lineaNuevoItem = signal<ComercialDetalleGroup | null>(null);

  constructor() {
    this.selectData
      .fetchOptions<ImpuestoSeleccionarOption>(IMPUESTO_SELECCIONAR_ENDPOINT, IMPUESTOS_VENTA)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (options) => {
          this.impuestosCatalog.set(options.map(tasaFromImpuestoOption));
          for (const group of this.detalles().controls) this.seedRow(group);
        },
        error: () => {
          // Sin catálogo, las líneas conservan los montos del ítem/backend.
        },
      });

    this.destroyRef.onDestroy(() => {
      for (const sub of this.cableadas.values()) sub.unsubscribe();
    });

    // Paginada, la tabla trae su primera página al conocer el documento.
    effect(() => {
      const id = this.documentId();
      if (!this.paginada() || id == null) return;
      untracked(() => this.cargarPagina(0));
    });
    this.destroyRef.onDestroy(() => this.paginaSub?.unsubscribe());

    effect((onCleanup) => {
      const array = this.detalles();
      this.montada.set(true);
      const sync = (): void => {
        this.lines.set(array.getRawValue());
        this.wireRows(array);
      };
      sync();
      const sub = array.valueChanges.subscribe(sync);
      sub.add(cambiosDeEstado(array).subscribe(() => this.revisionEstado.update((n) => n + 1)));
      onCleanup(() => sub.unsubscribe());
    });
  }

  protected onPageChange(event: PaginatorState): void {
    const pagina = event.page ?? 0;
    if (this.ocupado() || pagina === this.pagina()) return;
    this.cargarPagina(pagina);
  }

  /** Trae una página de líneas; los cambios sin guardar de otras páginas se conservan. */
  private cargarPagina(pagina: number): void {
    const id = this.documentId();
    if (id == null) return;
    this.paginaSub?.unsubscribe();
    this.cargandoPagina.set(true);
    this.paginaSub = this.detalleService
      .paginaDeItems<ComercialDetalleRead>(id, pagina + 1)
      .pipe(finalize(() => this.cargandoPagina.set(false)))
      .subscribe({
        next: (res) => {
          const leidas = res.results;
          this.registrarOriginales(leidas);
          this.pagina.set(pagina);
          this.totalLineas.set(res.count);
          this.marcadas.set(new Set());
          this.lineas.mostrarPagina(leidas);
        },
        error: () => {
          const toast = this.t().documentos.lineas.toasts.loadError;
          this.toast.error(toast.title, toast.desc);
        },
      });
  }

  /** Anota cómo está guardada cada línea leída, la primera vez que se ve. */
  private registrarOriginales(leidas: readonly ComercialDetalleRead[]): void {
    for (const leida of leidas) {
      if (leida.id == null || this.originales.has(leida.id)) continue;
      this.originales.set(leida.id, lineaOriginal(leida));
    }
  }

  /** Una línea quedó escrita o borrada en el backend: el resumen guardado la cuenta desde ya. */
  private alGuardado(cambio: LineaGuardada<ComercialDetalleRead>): void {
    const original = this.originales.get(cambio.id);
    const guardada = cambio.tipo === 'escrita' ? lineaOriginal(cambio.leida) : undefined;
    if (guardada) this.originales.set(cambio.id, guardada);
    else this.originales.delete(cambio.id);

    const base = this.baseGuardada();
    if (base) {
      this.baseGuardada.set(
        aplicarDeltas(base, guardada ? [guardada.calculo] : [], original ? [original.calculo] : []),
      );
    }
    const lineas = this.lineasGuardadas();
    if (lineas != null) {
      this.lineasGuardadas.set(lineas + (guardada ? 1 : 0) - (original ? 1 : 0));
    }
    const cantidad = this.cantidadGuardada();
    if (cantidad != null) {
      this.cantidadGuardada.set(cantidad + (guardada?.cantidad ?? 0) - (original?.cantidad ?? 0));
    }
  }

  protected addLinea(): void {
    this.detalles().push(createComercialDetalleGroup(undefined, this.almacenPorDefecto()));
  }

  /** «Crear ítem» desde una línea: abre el diálogo rápido de la caja. */
  protected onCreateItem(group: ComercialDetalleGroup): void {
    this.lineaNuevoItem.set(group);
  }

  /**
   * Con el ítem creado, lo selecciona en **esa** fila: de ahí corre la tubería
   * normal de una selección (precio pactado + impuestos).
   */
  protected onItemCreado(created: Item): void {
    const group = this.lineaNuevoItem();
    this.lineaNuevoItem.set(null);
    if (!group) return;
    group.controls.item.setValue(
      toItemOption({
        id: created.id,
        codigo: created.codigo ?? undefined,
        nombre: created.nombre,
        precio: created.precio,
      }),
    );
    // Un `setValue` no ensucia: sin esto, en una línea ya guardada el cambio de
    // ítem no cuenta como pendiente y "Guardar" no lo envía.
    group.controls.item.markAsDirty();
  }

  protected onDialogoItem(visible: boolean): void {
    if (!visible) this.lineaNuevoItem.set(null);
  }

  /**
   * Reemplaza **todas** las líneas por `values` (las de la factura que referencia
   * una nota). La confirmación es del llamador. En edición las persistidas quedan
   * como bajas y las nuevas pendientes: todo se escribe al guardar el documento.
   */
  reemplazarLineas(values: readonly ComercialDetalleFormRawValue[]): void {
    const id = this.documentId();
    if (this.paginada() && id != null) {
      this.reemplazarTodasLasPaginas(id, values);
      return;
    }
    this.lineas.quitarTodas();
    this.marcadas.set(new Set());
    agregarFilas(
      this.detalles(),
      values.map((value) => createComercialDetalleGroup(value)),
    );
  }

  /** `reemplazarLineas` con la tabla paginada: las líneas de las otras páginas también son bajas. */
  private reemplazarTodasLasPaginas(
    documentoId: number,
    values: readonly ComercialDetalleFormRawValue[],
  ): void {
    this.reemplazando.set(true);
    this.detalleService
      .itemsDelDocumento<ComercialDetalleRead>(documentoId)
      .pipe(
        finalize(() => this.reemplazando.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (leidas) => {
          this.registrarOriginales(leidas);
          this.lineas.marcarBajas(
            leidas.map((leida) => leida.id).filter((x): x is number => x != null),
          );
          this.lineas.quitarTodas();
          this.marcadas.set(new Set());
          agregarFilas(
            this.detalles(),
            values.map((value) => createComercialDetalleGroup(value)),
          );
        },
        error: () => {
          const toast = this.t().documentos.lineas.toasts.loadError;
          this.toast.error(toast.title, toast.desc);
        },
      });
  }

  protected estaSeleccionada(group: ComercialDetalleGroup): boolean {
    return this.marcadas().has(group);
  }

  protected toggleSeleccion(group: ComercialDetalleGroup): void {
    this.marcadas.update((actuales) => {
      const siguiente = new Set(actuales);
      if (!siguiente.delete(group)) siguiente.add(group);
      return siguiente;
    });
  }

  protected toggleTodas(): void {
    this.marcadas.set(this.todasSeleccionadas() ? new Set() : new Set(this.detalles().controls));
  }

  /** Una sola confirmación para quitar todas las filas marcadas. */
  protected removeSeleccionadas(): void {
    const filas = this.seleccionadas();
    if (filas.length === 0) return;
    const dict = this.t().documentos.lineas;
    this.confirmation.confirm({
      message:
        filas.length === 1
          ? dict.confirmDeleteLine
          : dict.confirmDeleteLines.replace('{count}', String(filas.length)),
      header: this.t().common.confirms.deleteHeader,
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: this.t().common.actions.delete,
      rejectLabel: this.t().common.actions.cancel,
      acceptButtonStyleClass: 'p-button-danger',
      accept: () => this.deleteLineas(filas),
    });
  }

  protected removeLinea(group: ComercialDetalleGroup): void {
    this.confirmation.confirm({
      message: this.t().documentos.lineas.confirmDeleteLine,
      header: this.t().common.confirms.deleteHeader,
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: this.t().common.actions.delete,
      rejectLabel: this.t().common.actions.cancel,
      acceptButtonStyleClass: 'p-button-danger',
      accept: () => this.lineas.quitar(group),
    });
  }

  protected isPending(group: ComercialDetalleGroup): boolean {
    return this.pendientes().has(group);
  }

  /** Nº de cambios sin guardar: filas nuevas o editadas más las quitadas. */
  pendingCount(): number {
    return this.cambiosPendientes();
  }

  /** `true` si alguna línea pendiente está incompleta (p. ej. sin ítem). */
  hasInvalidPending(): boolean {
    return this.lineas.hayIncompletas();
  }

  /** Persiste todos los cambios pendientes. Lo llama el form padre al guardar el documento. */
  saveAll(): Observable<void> {
    return defer(() =>
      this.reemplazando() ? throwError(() => new LineasEnCursoError()) : this.lineas.guardar(),
    ).pipe(takeUntilDestroyed(this.destroyRef));
  }

  /**
   * Cablea cada fila nueva: al (re)elegir ítem trae su precio pactado y sus
   * impuestos de venta; al cambiar los impuestos asegura el pool de tasas; si
   * cambia el almacén de una línea de salida, sus lotes ya no valen.
   */
  private wireRows(array: FormArray<ComercialDetalleGroup>): void {
    const actuales = new Set(array.controls);
    for (const [group, sub] of this.cableadas) {
      if (actuales.has(group)) continue;
      sub.unsubscribe();
      this.cableadas.delete(group);
    }
    for (const group of array.controls) {
      if (this.cableadas.has(group)) continue;
      const sub = group.controls.item.valueChanges.subscribe((opt) =>
        this.loadItemTaxes(group, opt),
      );
      sub.add(group.controls.impuestos_ids.valueChanges.subscribe(() => this.ensureCatalog(group)));
      sub.add(
        group.controls.almacen.valueChanges.subscribe(() => {
          const { lotes } = group.controls;
          if (this.modoLotes() === 'salida' && lotes.value.length > 0) lotes.setValue([]);
        }),
      );
      this.cableadas.set(group, sub);
      this.seedRow(group);
    }
  }

  /**
   * Normaliza contra el catálogo los impuestos que vinieron del backend: nombre
   * extendido y signo. Un impuesto que no esté en el catálogo queda como llegó.
   */
  private normalizarImpuestosLeidos(group: ComercialDetalleGroup): void {
    const catalog = this.impuestosCatalog();
    if (catalog.length === 0) return;
    const tasas = new Map(catalog.map((tasa) => [tasa.id, tasa]));
    const actuales = group.controls.impuestos_totales.value;
    const normalizados = actuales.map((imp) => {
      const tasa = tasas.get(imp.id);
      if (!tasa) return imp;
      const total = Math.abs(imp.total) * ((tasa.operacion ?? 1) < 0 ? -1 : 1);
      const nombre = tasa.nombre || imp.nombre;
      return total === imp.total && nombre === imp.nombre ? imp : { ...imp, total, nombre };
    });
    if (normalizados.some((imp, i) => imp !== actuales[i])) {
      group.controls.impuestos_totales.setValue(normalizados);
    }
  }

  /** Default-selecciona los impuestos de venta del ítem y aplica el precio de la lista. */
  private loadItemTaxes(group: ComercialDetalleGroup, opt: ItemOption | null): void {
    if (!opt) {
      group.controls.impuestos_ids.setValue([]);
      return;
    }
    this.ensureCatalog(group);
    forkJoin({
      item: this.itemService.getById(opt.id),
      precioLista: this.consultarPrecioLista(opt.id),
    })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(({ item, precioLista }) => {
        // La persona cambió de ítem mientras esta consulta viajaba: la respuesta es del anterior.
        if (group.controls.item.value?.id !== opt.id) return;
        // Respeta un precio ya tecleado: solo pisa el que sembró el autocomplete.
        if (precioLista != null && group.controls.precio.value === opt.precio) {
          group.controls.precio.setValue(precioLista);
        }
        group.controls.impuestos_ids.setValue(tasasDelItem(item, 'venta').map((tasa) => tasa.id));
      });
  }

  /** Precio del ítem en la lista del cliente, si tiene. Un fallo cae al precio del ítem. */
  private consultarPrecioLista(itemId: number): Observable<number | null> {
    const precioId = this.precioListaId();
    if (precioId == null) return of(null);
    return this.precioDetalleService
      .consultarPrecioItem(precioId, itemId)
      .pipe(catchError(() => of(null)));
  }

  /** Asegura que la fila tenga el pool de tasas del catálogo para recalcular. */
  private ensureCatalog(group: ComercialDetalleGroup, emitEvent = true): void {
    const catalog = this.impuestosCatalog();
    if (catalog.length === 0) return;
    if (group.controls.impuestos_disponibles.value.length > 0) return;
    group.controls.impuestos_disponibles.setValue(catalog, { emitEvent });
  }

  /**
   * Deja una fila lista para calcular. En las filas cargadas se siembra **sin
   * emitir**: se conservan los montos del backend hasta que la persona edita algo.
   */
  private seedRow(group: ComercialDetalleGroup): void {
    this.ensureCatalog(group, group.controls.id.value == null);
    this.normalizarImpuestosLeidos(group);
  }

  // ── Precio con impuestos incluidos (extraer IVA) ────────────────────────────

  private extraerIvaGroup: ComercialDetalleGroup | null = null;
  protected readonly extraerIvaValor = signal<number | null>(null);

  protected openExtraerIva(op: Popover, event: Event, group: ComercialDetalleGroup): void {
    this.ensureCatalog(group);
    this.extraerIvaGroup = group;
    this.extraerIvaValor.set(precioUnitarioConImpuestos(group.getRawValue()));
    op.toggle(event);
  }

  protected extraerIvaBase(): number {
    const group = this.extraerIvaGroup;
    const valor = this.extraerIvaValor();
    if (!group || valor == null) return 0;
    return precioUnitarioSinImpuestos(valor, group.getRawValue());
  }

  protected applyExtraerIva(op: Popover): void {
    const group = this.extraerIvaGroup;
    if (!group) return;
    group.controls.precio.setValue(this.extraerIvaBase());
    group.controls.precio.markAsDirty();
    op.hide();
  }

  private deleteLineas(filas: readonly ComercialDetalleGroup[]): void {
    for (const fila of filas) this.lineas.quitar(fila);
    this.marcadas.set(new Set());
  }
}
