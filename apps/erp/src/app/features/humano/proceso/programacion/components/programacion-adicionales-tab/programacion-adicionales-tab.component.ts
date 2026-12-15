import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, computed, effect, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { EMPTY, filter, finalize, from, switchMap } from 'rxjs';
import { ConfirmationService } from 'primeng/api';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { DialogService } from 'primeng/dynamicdialog';
import {
  I18nService,
  ToastService,
  type FilterCondition,
  type ListQuery,
  extractErrorMessage,
} from '@reddoc/core';
import {
  DataTableComponent,
  DataToolbarComponent,
  type PageChangeEvent,
  type RowAction,
  type RowActionInvokedEvent,
  type ToolbarAction,
} from '@reddoc/feature-base';
import { AccessDeniedComponent } from '@reddoc/ui';
import { ENTITY_ACTION_DIALOG_DEFAULTS } from '@erp/core/module-config/actions/entity-action-dialog.defaults';
import { AdicionalService } from '@erp/features/humano/masters/adicional/adicional.service';
import type { Adicional } from '@erp/features/humano/masters/adicional/adicional.model';
import { ImportDialogComponent } from '@erp/core/components/import-dialog/import-dialog.component';
import { IMPORT_MASTERS_ALL } from '@erp/core/components/import-dialog/import-masters.constant';
import { importState } from '@erp/core/components/import-dialog/import-state';
import type { AppDict } from '@erp/i18n';
import { ADICIONALES_PROGRAMACION_COLUMNS } from '../../programacion.constants';
import type { CapacidadesProgramacion } from '../../programacion.estado';

/**
 * Los **conceptos adicionales** del periodo: pagos o descuentos extra que se
 * suman a la liquidación de un empleado concreto.
 *
 * No es una entidad nueva: es el master `humano/adicional` acotado a esta
 * programación, así que **reusa `AdicionalService`** en vez de duplicar el
 * transporte. El filtro por programación se inyecta como condición de la consulta.
 *
 * Como el resto del workspace, obedece las capacidades: con la programación
 * generada la pestaña queda de solo consulta.
 *
 * El backend los gobierna con el permiso de **Adicional**, no con la función
 * Programación: quien no lo tiene ve el acceso denegado acá adentro y el resto de
 * la programación le sigue sirviendo.
 */
@Component({
  selector: 'app-programacion-adicionales-tab',
  standalone: true,
  imports: [
    AccessDeniedComponent,
    ConfirmDialogModule,
    DataTableComponent,
    DataToolbarComponent,
    ImportDialogComponent,
  ],
  providers: [ConfirmationService, DialogService],
  templateUrl: './programacion-adicionales-tab.component.html',
})
export class ProgramacionAdicionalesTabComponent {
  private readonly service = inject(AdicionalService);
  private readonly toast = inject(ToastService);
  private readonly confirmation = inject(ConfirmationService);
  private readonly dialog = inject(DialogService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly i18n = inject<I18nService<AppDict>>(I18nService);

  protected readonly t = this.i18n.t;

  readonly programacionId = input.required<number>();
  readonly capacidades = input.required<CapacidadesProgramacion>();
  readonly reloadToken = input<number>(0);

  protected readonly items = signal<readonly Adicional[]>([]);
  protected readonly totalCount = signal(0);
  protected readonly isLoading = signal(false);
  protected readonly currentPage = signal(0);
  protected readonly selectedRows = signal<readonly Adicional[]>([]);
  protected readonly isBusy = signal(false);
  /** El backend negó los adicionales (403): se avisa en la pestaña, no en la pantalla. */
  protected readonly sinAcceso = signal(false);

  protected readonly columns = ADICIONALES_PROGRAMACION_COLUMNS;

  protected readonly hasSelection = computed(() => this.selectedRows().length > 0);

  protected readonly selectionMode = computed<'none' | 'multiple'>(() =>
    this.capacidades().puedeGestionarAdicionales ? 'multiple' : 'none',
  );

  protected readonly rowActions = computed<readonly RowAction[]>(() =>
    this.capacidades().puedeGestionarAdicionales
      ? [{ id: 'edit', labelKey: 'common.actions.edit', iconClass: 'pi pi-pencil', inline: true }]
      : [],
  );

  /** Fuera de borrador o con algo en curso: se ve, no se usa (estándar de la botonera). */
  private readonly sinGestion = computed(
    () => !this.capacidades().puedeGestionarAdicionales || this.isBusy(),
  );

  /** "Acciones" de la tabla, como en los masters: por ahora solo importar. */
  protected readonly trailingActions = computed<readonly ToolbarAction[]>(() => [
    {
      id: 'actions',
      labelKey: 'common.actions.actions',
      iconClass: '',
      children: [
        {
          id: 'import',
          labelKey: 'common.actions.import',
          iconClass: 'pi pi-upload',
          disabled: this.sinGestion(),
        },
      ],
    },
  ]);

  /** Plantilla de ejemplo que sirve el backend para armar el archivo. */
  protected readonly exampleConfig = {
    mode: 'enabled' as const,
    endpoint: '/humano/adicional/importar-ejemplo/',
  };

  /**
   * Importación masiva: multipart con `archivo`, `programacion_id` y
   * `permanente: false`. Lo subido queda en esta programación y la tabla vuelve a
   * la página 1. Un adicional permanente es del contrato, no de una programación:
   * el backend rechaza la combinación, y se carga desde el master. Ofrece **todos** los maestros, como contactos: el archivo cruza
   * contratos, conceptos y empleados, y acotarlos dejaría afuera el que falte.
   */
  protected readonly importar = importState({
    upload: (file) =>
      this.service.importar(file, { programacion_id: this.programacionId(), permanente: false }),
    onImported: () => this.loadPage(0),
    masters: IMPORT_MASTERS_ALL,
  });

  protected readonly primaryAction = computed<ToolbarAction>(() => ({
    id: 'new',
    labelKey: 'common.actions.new',
    iconClass: 'pi pi-plus',
    disabled: this.sinGestion(),
  }));

  constructor() {
    effect(() => {
      this.programacionId();
      this.reloadToken();
      this.loadPage(0);
    });
  }

  // ── Handlers del template ─────────────────────────────────────────────────

  protected onPageChange(event: PageChangeEvent): void {
    this.loadPage(event.page);
  }

  protected onSelectionChange(rows: unknown[]): void {
    this.selectedRows.set(rows as Adicional[]);
  }

  protected onToolbarAction(actionId: string): void {
    if (actionId === 'new') this.abrirModal(null);
    if (actionId === 'import') this.importar.open();
  }

  protected onRowAction(event: RowActionInvokedEvent): void {
    if (event.actionId === 'edit') this.abrirModal(event.row as Adicional);
  }

  protected removeSelected(): void {
    const ids = this.selectedRows().map((a) => a.id);
    if (ids.length === 0 || this.isBusy()) return;

    this.confirmation.confirm({
      header: this.t().common.confirms.deleteHeader,
      message: this.t().common.confirms.deleteMessage,
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: this.t().common.actions.delete,
      rejectLabel: this.t().common.actions.cancel,
      acceptButtonStyleClass: 'p-button-danger',
      accept: () => this.eliminar(ids),
    });
  }

  // ── Internos ──────────────────────────────────────────────────────────────

  /** Abre el alta (con `null`) o la edición de un adicional; recarga si guardó. */
  private abrirModal(adicional: Adicional | null): void {
    from(import('../adicional-modal/adicional-modal.component'))
      .pipe(
        switchMap(({ AdicionalModalComponent }) => {
          const ref = this.dialog.open(AdicionalModalComponent, {
            ...ENTITY_ACTION_DIALOG_DEFAULTS,
            width: '32rem',
            data: { programacionId: this.programacionId(), adicional },
          });
          return ref ? ref.onClose : EMPTY;
        }),
        filter((guardo: unknown): guardo is true => guardo === true),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(() => this.loadPage(adicional ? this.currentPage() : 0));
  }

  private eliminar(ids: readonly number[]): void {
    this.isBusy.set(true);
    this.service
      .remove(ids)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.isBusy.set(false)),
      )
      .subscribe({
        next: () => {
          this.toast.success(
            this.t().common.toasts.deleteSuccess.title,
            this.t().common.toasts.deleteSuccess.desc,
          );
          this.selectedRows.set([]);
          this.loadPage(0);
        },
        error: (err: unknown) =>
          this.toast.error(
            this.t().common.toasts.deleteError.title,
            extractErrorMessage(err, this.t().common.toasts.deleteError.desc),
          ),
      });
  }

  private loadPage(page: number): void {
    const id = this.programacionId();
    if (!id) return;

    // El acote a la programación viaja como filtro de la consulta: así se reusa el
    // `list` del master sin tocarlo.
    const filters: readonly FilterCondition[] = [
      { field: 'programacion_id', operator: 'eq', value: id },
    ];
    const query: ListQuery = { filters, sort: [], page };

    this.currentPage.set(page);
    this.isLoading.set(true);
    // `pageContent: false`: la pestaña se carga al abrir la programación, y un 403
    // acá no puede tapar la pantalla entera. Todo error lo muestra este componente.
    this.service
      .list(query, { errorToast: false, pageContent: false })
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.isLoading.set(false)),
      )
      .subscribe({
        next: (response) => {
          this.sinAcceso.set(false);
          this.items.set(response.results);
          this.totalCount.set(response.count);
        },
        error: (err: unknown) => {
          this.items.set([]);
          this.totalCount.set(0);
          const negado = err instanceof HttpErrorResponse && err.status === 403;
          this.sinAcceso.set(negado);
          if (negado) return;
          this.toast.error(
            this.t().common.toasts.loadError.title,
            extractErrorMessage(err, this.t().common.toasts.loadError.desc),
          );
        },
      });
  }
}
