import { Component, DestroyRef, computed, effect, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { type Observable, defer, finalize, forkJoin, map, of, tap } from 'rxjs';
import { FormArray, ReactiveFormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { InputNumberModule } from 'primeng/inputnumber';
import { SelectModule } from 'primeng/select';
import { TooltipModule } from 'primeng/tooltip';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ConfirmationService } from 'primeng/api';
import {
  I18nService,
  SELECT_ENDPOINTS,
  ToastService,
  catalogoCompartido,
  formatCop,
  toFiniteNumber,
  type ErpSelectOption,
  type ItemOption,
  ItemService,
  extractErrorMessage,
  lotesConCantidad,
  type LoteLinea,
  type ModoLotes,
} from '@reddoc/core';
import { ErpApiSelectComponent } from '@reddoc/ui';
import { DocumentoDetalleService } from '@erp/core/module-config';
import { ErpItemAutocompleteComponent } from '@erp/core/components/item-autocomplete/erp-item-autocomplete.component';
import type { AppDict } from '@erp/i18n';
import { LotesLineaBotonComponent } from '../../../lotes/lotes-linea-boton/lotes-linea-boton.component';
import { LotesLineaDialogComponent } from '../../../lotes/lotes-linea-dialog/lotes-linea-dialog.component';
import {
  createInventarioDetalleGroup,
  type InventarioDetalleGroup,
} from '../../inventario-documento-detalle.form';
import {
  inventarioDetalleToFormValue,
  inventarioDetalleToPayload,
  lineTotal,
  resumenInventario,
} from '../../inventario-documento-detalle.mapper';
import type { InventarioDetalleRead } from '../../inventario-documento-detalle.model';
import type {
  InventarioDetalleFormRawValue,
  OperacionInventario,
  ResumenInventario,
} from '../../inventario-documento-detalle.types';

/**
 * Tabla de **líneas (detalles)** de un documento de inventario. Reutilizable por
 * todos los documentos que mueven stock (entrada, salida y traslado): recibe el
 * `FormArray` del form padre y lo edita **inline**.
 *
 * Frente a la tabla comercial: sin impuestos ni descuento, y con **almacén por
 * línea** (precargado con el de la cabecera). El precio de la línea es el
 * **costo** del ítem, que exige una lectura extra (`GET /general/item/:id/`)
 * porque el autocomplete solo trae el precio de venta.
 *
 * Persistencia (igual que las otras familias): en **alta** (`documentId == null`)
 * las líneas viven en el `FormArray` y viajan embebidas al crear el documento;
 * en **edición** transaccionan al instante contra `/documento-detalle` (botón
 * "guardar línea" por fila; baja inmediata).
 */
@Component({
  selector: 'app-inventario-documento-detalles',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    ButtonModule,
    InputNumberModule,
    SelectModule,
    TooltipModule,
    ConfirmDialogModule,
    ErpItemAutocompleteComponent,
    ErpApiSelectComponent,
    LotesLineaBotonComponent,
    LotesLineaDialogComponent,
  ],
  providers: [ConfirmationService],
  templateUrl: './inventario-documento-detalles.component.html',
  styleUrl: './inventario-documento-detalles.component.scss',
})
export class InventarioDocumentoDetallesComponent {
  private readonly i18n = inject<I18nService<AppDict>>(I18nService);
  private readonly detalleService = inject(DocumentoDetalleService);
  private readonly itemService = inject(ItemService);
  private readonly confirmation = inject(ConfirmationService);
  private readonly toast = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly t = this.i18n.t;
  protected readonly formatMoney = formatCop;
  /** Catálogo de almacenes, cargado una vez para todas las filas (ver `catalogoCompartido`). */
  protected readonly almacenCatalogo = catalogoCompartido(SELECT_ENDPOINTS.almacen);

  /** FormArray de líneas, propiedad del form padre. */
  readonly detalles = input.required<FormArray<InventarioDetalleGroup>>();

  /**
   * Id del documento en edición (`null` en alta). Cuando existe, las líneas
   * transaccionan al instante contra `/documento-detalle`.
   */
  readonly documentId = input<number | null>(null);

  /**
   * Almacén de la cabecera. Precarga la bodega de cada línea nueva: lo normal es
   * que todas entren al mismo almacén y el usuario cambie solo las excepciones.
   */
  readonly almacenPorDefecto = input<ErpSelectOption | null>(null);

  /**
   * Campo del ítem con el que se valoriza la línea al elegirlo: `costo` (costo
   * de reposición) o `costo_promedio` (promedio ponderado de las existencias).
   * Lo decide cada documento — ver `costoFieldFor` en la familia movimiento.
   */
  readonly costoField = input<'costo' | 'costo_promedio'>('costo');

  /**
   * Muestra (y envía) la columna **operación**: si la línea suma o resta
   * existencias en su bodega. Solo la prende el traslado, el único documento que
   * mueve stock en los dos sentidos dentro del mismo documento.
   */
  readonly showOperacion = input(false);

  /**
   * Cómo capturan lotes las líneas, según la config del documento. Con valor
   * aparece la columna **Lotes** y viajan los de las líneas cuyo ítem los
   * maneja; `null` ⇒ el documento no lleva lotes.
   */
  readonly modoLotes = input<ModoLotes | null>(null);

  /** Línea cuyo diálogo de lotes está abierto. */
  protected readonly lineaLotes = signal<InventarioDetalleGroup | null>(null);

  /** Opciones del select de operación; se rearman al cambiar de idioma. */
  // Array mutable: `p-select` tipa `options` como `any[]` y rechaza `readonly`.
  protected readonly operacionOptions = computed<{ label: string; value: OperacionInventario }[]>(
    () => {
      const labels = this.t().entities.inventarioDetalle.operaciones;
      return [
        { label: labels.suma, value: 1 },
        { label: labels.resta, value: -1 },
      ];
    },
  );

  /** Espejo reactivo del valor del array para la tabla y los totales. */
  protected readonly lines = signal<readonly InventarioDetalleFormRawValue[]>([]);

  /** Hay al menos una línea: la página pinta el resumen solo entonces. */
  readonly hayLineas = computed(() => this.lines().length > 0);

  /**
   * Resumen del documento: cantidad acumulada, subtotal y total.
   * Público: la página lo pinta fuera de la card de líneas, leyéndolo por
   * referencia de plantilla (`#detallesTabla`).
   */
  readonly resumen = computed<ResumenInventario>(() => resumenInventario(this.lines()));

  /** Grupo persistiéndose ahora mismo (edición); bloquea su botón. */
  protected readonly savingGroup = signal<InventarioDetalleGroup | null>(null);

  /** Guardado en lote ("Guardar líneas" / flush del padre) en curso. */
  protected readonly savingAll = signal(false);

  /** Filas ya cableadas al fetch del costo (evita doble suscripción). */
  private readonly wired = new WeakSet<InventarioDetalleGroup>();

  constructor() {
    effect((onCleanup) => {
      const array = this.detalles();
      const sync = (): void => {
        this.lines.set(array.getRawValue());
        this.wireRows(array);
      };
      sync();
      const sub = array.valueChanges.subscribe(sync);
      onCleanup(() => sub.unsubscribe());
    });
  }

  protected addLinea(): void {
    this.detalles().push(createInventarioDetalleGroup(undefined, this.almacenPorDefecto()));
  }

  /** Pide confirmación y, al aceptar, elimina la línea (persiste en edición). */
  protected removeLinea(group: InventarioDetalleGroup): void {
    const { id } = group.getRawValue();
    this.confirmation.confirm({
      message: this.t().entities.inventarioDetalle.confirmDeleteLine,
      header: this.t().common.confirms.deleteHeader,
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: this.t().common.actions.delete,
      rejectLabel: this.t().common.actions.cancel,
      acceptButtonStyleClass: 'p-button-danger',
      accept: () => this.deleteLinea(group, id),
    });
  }

  /**
   * Una fila está **pendiente** (sin persistir) cuando es nueva con ítem elegido
   * o cuando una existente fue modificada. Una fila recién agregada y vacía no
   * cuenta: no hay nada que guardar ni perder.
   */
  protected isPending(group: InventarioDetalleGroup): boolean {
    // En alta no hay persistencia por línea: las líneas viajan con el documento.
    if (this.documentId() == null) return false;
    return group.controls.id.value == null ? group.controls.item.value != null : group.dirty;
  }

  /** Filas pendientes (para el conteo del toolbar y el flush del padre). */
  private pendingRows(): readonly InventarioDetalleGroup[] {
    return this.detalles().controls.filter((row) => this.isPending(row));
  }

  /** Nº de líneas sin guardar; alimenta el botón, el toolbar y el guard de salida. */
  pendingCount(): number {
    return this.pendingRows().length;
  }

  /** Filas pendientes y válidas: las que `saveAll`/el ✓ pueden persistir ya. */
  private pendingSavable(): readonly InventarioDetalleGroup[] {
    return this.pendingRows().filter((row) => row.valid);
  }

  /** `true` si alguna línea pendiente está incompleta (p. ej. sin ítem o sin almacén). */
  hasInvalidPending(): boolean {
    return this.pendingRows().some((row) => row.invalid);
  }

  /** `true` cuando procede mostrar el botón "guardar línea" (solo edición). */
  protected canSaveRow(group: InventarioDetalleGroup): boolean {
    return this.documentId() != null && group.valid && this.isPending(group);
  }

  protected isSavingRow(group: InventarioDetalleGroup): boolean {
    return this.savingGroup() === group;
  }

  /**
   * Persiste una línea (PATCH si ya tiene `id`, POST con `documento_id` si es
   * nueva) y la reconstruye desde la respuesta autoritativa del backend. Núcleo
   * compartido por el ✓ por fila y el guardado en lote; no muestra toasts (los
   * pone cada caller).
   */
  private persistRow(group: InventarioDetalleGroup): Observable<InventarioDetalleRead> {
    const docId = this.documentId() as number;
    const payload = inventarioDetalleToPayload(
      group.getRawValue(),
      this.showOperacion(),
      this.modoLotes() != null,
    );
    const id = group.controls.id.value;
    const op =
      id != null
        ? this.detalleService.actualizar<InventarioDetalleRead>(id, payload)
        : this.detalleService.crear<InventarioDetalleRead>(docId, payload);
    return op.pipe(
      tap((saved) => {
        const index = this.detalles().controls.indexOf(group);
        if (index >= 0)
          this.detalles().setControl(
            index,
            createInventarioDetalleGroup(inventarioDetalleToFormValue(saved)),
          );
      }),
    );
  }

  /** Guarda una sola línea (botón ✓ por fila). */
  protected saveLinea(group: InventarioDetalleGroup): void {
    if (this.documentId() == null || group.invalid || this.savingGroup() || this.savingAll())
      return;
    this.savingGroup.set(group);
    this.persistRow(group)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.savingGroup.set(null);
          const toast = this.t().entities.inventarioDetalle.toasts.lineSaveSuccess;
          this.toast.success(toast.title, toast.desc);
        },
        error: () => {
          this.savingGroup.set(null);
          const toast = this.t().entities.inventarioDetalle.toasts.lineSaveError;
          this.toast.error(toast.title, toast.desc);
        },
      });
  }

  /** Click del botón "Guardar líneas": avisa de incompletas y guarda las válidas. */
  protected onSaveAllClick(): void {
    if (this.hasInvalidPending()) {
      const toast = this.t().entities.inventarioDetalle.toasts.incompleteLines;
      this.toast.warn(toast.title, toast.desc);
    }
    if (this.pendingSavable().length === 0) return;
    this.saveAll().subscribe({
      next: () => {
        const toast = this.t().entities.inventarioDetalle.toasts.allSaved;
        this.toast.success(toast.title, toast.desc);
      },
      error: () => {
        const toast = this.t().entities.inventarioDetalle.toasts.lineSaveError;
        this.toast.error(toast.title, toast.desc);
      },
    });
  }

  /**
   * Guarda en lote todas las líneas pendientes y válidas. Lo usa el botón del
   * toolbar y el form padre al guardar el documento (para no perder cambios).
   * Devuelve un Observable que completa al persistir todas y emite error si
   * alguna falla. No existe update masivo en la API, así que persiste fila por
   * fila (altas y ediciones mezcladas) en paralelo.
   *
   * Operación pura: no muestra toasts (el feedback es decisión de cada caller).
   */
  saveAll(): Observable<void> {
    // `defer`: el flag de carga y las peticiones se atan al `subscribe`, no a la
    // llamada. Así `savingAll` nunca queda colgado si alguien arma el observable
    // sin suscribirse, y las filas se evalúan en el momento de ejecutar.
    return defer(() => {
      const rows = this.pendingSavable();
      if (this.documentId() == null || rows.length === 0) return of(undefined);

      this.savingAll.set(true);
      return forkJoin(rows.map((row) => this.persistRow(row))).pipe(
        map(() => undefined),
        finalize(() => this.savingAll.set(false)),
      );
    }).pipe(takeUntilDestroyed(this.destroyRef));
  }

  protected abrirLotes(group: InventarioDetalleGroup): void {
    this.lineaLotes.set(group);
  }

  /**
   * Cómo captura lotes una línea. En el traslado lo decide el sentido de cada
   * línea —la que sale los elige, la que entra los digita—; en el resto, la
   * config del documento.
   */
  protected modoDe(group: InventarioDetalleGroup): ModoLotes {
    if (this.showOperacion()) {
      return group.controls.operacion_inventario.value === -1 ? 'salida' : 'entrada';
    }
    return this.modoLotes() ?? 'entrada';
  }

  /** Lotes confirmados en el diálogo: quedan en la línea, que pasa a estar pendiente. */
  protected aplicarLotes(lotes: LoteLinea[]): void {
    const group = this.lineaLotes();
    if (!group) return;
    group.controls.lotes.setValue(lotes);
    group.controls.lotes.markAsDirty();
  }

  /** Valorización de la fila (`cantidad × precio`), derivada del espejo `lines`. */
  protected totalOf(index: number): number {
    const line = this.lines()[index];
    return line ? lineTotal(line) : 0;
  }

  /**
   * Cablea cada fila nueva:
   * - al (re)elegir ítem, autollena el precio con su costo (el campo que declare
   *   `costoField`; el autocomplete solo trae el precio de venta, así que se lee
   *   el ítem completo) y descarta los lotes, que eran del ítem anterior;
   * - al cambiar la cantidad, un lote único la sigue (como `ajustar_lotes` del
   *   backend); con varios, la línea queda «no cuadra» hasta repartir de nuevo;
   * - al cambiar el almacén de una línea que sale, descarta los lotes elegidos.
   */
  private wireRows(array: FormArray<InventarioDetalleGroup>): void {
    for (const group of array.controls) {
      if (this.wired.has(group)) continue;
      this.wired.add(group);
      const { item, cantidad, lotes } = group.controls;
      item.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((opt) => {
        if (lotes.value.length > 0) lotes.setValue([]);
        this.loadItemCosto(group, opt);
      });
      cantidad.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((valor) => {
        const ajustados = lotesConCantidad(lotes.value, valor);
        if (ajustados !== lotes.value) lotes.setValue(ajustados);
      });
      // Los lotes elegidos son del almacén anterior; los digitados en una
      // entrada no dependen de él.
      group.controls.almacen.valueChanges
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe(() => {
          if (this.modoDe(group) === 'salida' && lotes.value.length > 0) lotes.setValue([]);
        });
    }
  }

  /**
   * Trae el costo del ítem elegido y lo deja como precio de la línea. Si el
   * documento pide `costo_promedio` y el ítem no lo trae (aún sin movimientos, o
   * el backend no lo expone), cae al `costo`: mejor un valor razonable que 0.
   */
  private loadItemCosto(group: InventarioDetalleGroup, opt: ItemOption | null): void {
    if (!opt) return;
    const field = this.costoField();
    this.itemService
      .getById(opt.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      // El backend serializa los costos como decimal en texto ("1500.000000"): sin
      // normalizar, el precio queda string y `inventarioDetalleToPayload` revienta
      // en `.toFixed` antes de enviar nada, dejando el guardado colgado.
      .subscribe((item) =>
        group.controls.precio.setValue(
          toFiniteNumber(item[field]) ?? toFiniteNumber(item.costo) ?? 0,
        ),
      );
  }

  /** Ejecuta la baja: local en alta/línea no persistida; contra la API en edición. */
  private deleteLinea(group: InventarioDetalleGroup, id: number | null): void {
    if (this.documentId() == null || id == null) {
      this.removeGroup(group);
      return;
    }
    this.detalleService
      .eliminar(id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.removeGroup(group);
          this.toast.success(
            this.t().common.toasts.deleteSuccess.title,
            this.t().common.toasts.deleteSuccess.desc,
          );
        },
        error: (err: unknown) =>
          this.toast.error(
            this.t().common.toasts.deleteError.title,
            extractErrorMessage(err, this.t().common.toasts.deleteError.desc),
          ),
      });
  }

  /** Quita un grupo del `FormArray` por su referencia (robusto ante reordenamientos). */
  private removeGroup(group: InventarioDetalleGroup): void {
    const i = this.detalles().controls.indexOf(group);
    if (i >= 0) this.detalles().removeAt(i);
  }
}
