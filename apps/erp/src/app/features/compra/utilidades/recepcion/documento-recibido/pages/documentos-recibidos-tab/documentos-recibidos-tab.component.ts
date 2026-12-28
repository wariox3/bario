import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { DatePickerModule } from 'primeng/datepicker';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { InputTextModule } from 'primeng/inputtext';
import type { MenuItem } from 'primeng/api';
import { MenuModule } from 'primeng/menu';
import { SelectModule } from 'primeng/select';
import { catchError, finalize, of, switchMap } from 'rxjs';
import {
  FilterStorageService,
  I18nService,
  ToastService,
  fromIsoDate,
  toIsoDate,
  type FilterCondition,
  type SortSpec,
} from '@reddoc/core';
import {
  DataTableComponent,
  type PageChangeEvent,
  type RowActionInvokedEvent,
} from '@reddoc/feature-base';
import { MascaraFechaDirective } from '@reddoc/ui';
import type { AppDict } from '@erp/i18n';
import { ACCIONES_RECEPCION_ROW } from '../../documento-recibido.acciones';
import { RecepcionAccionesComponent } from '../../components/recepcion-acciones/recepcion-acciones.component';
import { CargarDocumentoDialogComponent } from '../../components/cargar-documento-dialog/cargar-documento-dialog.component';
import { CargarCufeDialogComponent } from '../../components/cargar-cufe-dialog/cargar-cufe-dialog.component';
import { CargarCufesDialogComponent } from '../../components/cargar-cufes-dialog/cargar-cufes-dialog.component';
import {
  COLUMNS,
  DOCUMENTOS_RECIBIDOS_FILTERS_STORAGE_KEY,
  ESTADOS_RECEPCION,
  ESTADOS_REGISTRO_COMPRA,
  ROW_ACTIONS,
  ROW_ACTION_DETALLE,
  TIPOS,
} from '../../documento-recibido.constants';
import {
  toDocumentoRecibidoRow,
  type DocumentoRecibidoOrden,
  type DocumentoRecibidoQuery,
  type DocumentoRecibidoRow,
  type DocumentoRecibidoTipo,
  type EstadoRecepcionFiltro,
  type RegistroCompraFiltro,
} from '../../documento-recibido.model';
import { DocumentoRecibidoService } from '../../documento-recibido.service';

const PAGE_SIZE = 25;
/** Orden del backend cuando no se pide otro: los más recientes primero. */
const DEFAULT_SORT: readonly SortSpec[] = [{ field: 'fecha_emision', direction: 'desc' }];

/** Estado de la barra al entrar sin nada guardado, y al que vuelve Limpiar. */
const FILTROS_INICIALES: FiltrosRecepcion = {
  busqueda: '',
  tipo: null,
  estadoRecepcion: 'no',
  registroCompra: 'todos',
  desde: null,
  hasta: null,
};

/** Filtros que viajan al backend; la barra los edita en borrador hasta pulsar Filtrar. */
interface FiltrosRecepcion {
  readonly busqueda: string;
  readonly tipo: DocumentoRecibidoTipo | null;
  readonly estadoRecepcion: EstadoRecepcionFiltro;
  readonly registroCompra: RegistroCompraFiltro;
  readonly desde: Date | null;
  readonly hasta: Date | null;
}

/**
 * Pestaña **Documentos** de Recepción (Compra › Utilidad › Recepción): la
 * bandeja de lo que los proveedores mandan al buzón del emisor en RedEDoc.
 * Migas, título y recuadro los pone `RecepcionComponent`; aquí van la botonera
 * (como banda) y la tabla.
 *
 * Los filtros van a la vista en la barra —búsqueda, tipo y rango de emisión—
 * porque el endpoint no habla `campo__operador` sino parámetros propios. Se
 * editan en borrador y solo viajan al pulsar **Filtrar**.
 * Arranca en los documentos sin recepción y sin fechas: vacías no viajan y el
 * backend decide el rango. Lo aplicado con Filtrar se guarda en `localStorage`
 * (por tenant) y es lo que se encuentra al volver. A la derecha,
 * **Cargar archivo** y **Cargar por CUFE** para lo que no llegó por correo.
 *
 * Desde Correos se llega con `?correo=&desde=&hasta=`: los documentos que salieron
 * de ese correo, con un chip para quitar el filtro y volver a la bandeja.
 */
@Component({
  selector: 'app-documentos-recibidos-tab',
  standalone: true,
  imports: [
    FormsModule,
    ButtonModule,
    DatePickerModule,
    IconFieldModule,
    InputIconModule,
    InputTextModule,
    MenuModule,
    SelectModule,
    MascaraFechaDirective,
    DataTableComponent,
    CargarDocumentoDialogComponent,
    CargarCufeDialogComponent,
    CargarCufesDialogComponent,
    RecepcionAccionesComponent,
  ],
  templateUrl: './documentos-recibidos-tab.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  // Llena el recuadro de la página: la banda arriba y la tabla, que es lo que scrollea.
  host: { class: 'flex min-h-0 flex-1 flex-col' },
})
export class DocumentosRecibidosTabComponent {
  private readonly service = inject(DocumentoRecibidoService);
  private readonly toast = inject(ToastService);
  private readonly filterStorage = inject(FilterStorageService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  protected readonly t = inject<I18nService<AppDict>>(I18nService).t;

  protected readonly columns = COLUMNS;
  /** Ver detalle (en línea) y, en el menú, las acciones que el estado de cada fila habilite. */
  protected readonly rowActions = [...ROW_ACTIONS, ...ACCIONES_RECEPCION_ROW];

  // ── Filtros ───────────────────────────────────────────────────────────────
  // Borrador de la barra: no dispara peticiones hasta `filtrar()`.
  protected readonly busquedaInput = signal(FILTROS_INICIALES.busqueda);
  protected readonly tipo = signal(FILTROS_INICIALES.tipo);
  protected readonly estadoRecepcion = signal(FILTROS_INICIALES.estadoRecepcion);
  protected readonly registroCompra = signal(FILTROS_INICIALES.registroCompra);
  protected readonly desde = signal(FILTROS_INICIALES.desde);
  protected readonly hasta = signal(FILTROS_INICIALES.hasta);
  /** Lo que viaja al backend: la foto del borrador al pulsar Filtrar. */
  private readonly filtros = signal<FiltrosRecepcion>(this.borrador());
  /** Limpiar solo aparece si lo aplicado difiere del estado inicial. */
  protected readonly hayFiltros = computed(() => {
    const f = this.filtros();
    return (
      f.busqueda.trim() !== FILTROS_INICIALES.busqueda ||
      f.tipo !== FILTROS_INICIALES.tipo ||
      f.estadoRecepcion !== FILTROS_INICIALES.estadoRecepcion ||
      f.registroCompra !== FILTROS_INICIALES.registroCompra ||
      f.desde !== FILTROS_INICIALES.desde ||
      f.hasta !== FILTROS_INICIALES.hasta
    );
  });
  /** Correo del que salieron los documentos, si se llegó desde Correos. */
  protected readonly correo = signal<number | null>(null);

  // ── Tabla ─────────────────────────────────────────────────────────────────
  protected readonly currentPage = signal(0);
  protected readonly pageSize = signal(PAGE_SIZE);
  protected readonly sort = signal<readonly SortSpec[]>(DEFAULT_SORT);
  protected readonly items = signal<readonly DocumentoRecibidoRow[]>([]);
  protected readonly totalCount = signal(0);
  protected readonly isLoading = signal(true);
  /** Cambia para forzar una recarga con la misma consulta (tras cargar un archivo). */
  private readonly recargas = signal(0);

  protected readonly cargaVisible = signal(false);
  protected readonly cargaCufeVisible = signal(false);
  protected readonly cargaCufesVisible = signal(false);
  /** Menú de «Cargar por CUFE»: cada opción abre su ventana, con su propio endpoint. */
  protected readonly cargaCufeItems = computed<MenuItem[]>(() => {
    const c = this.t().entities.documentoRecibido.cargaCufe;
    return [
      { label: c.uno.menu, icon: 'pi pi-file', command: () => this.cargaCufeVisible.set(true) },
      { label: c.varios.menu, icon: 'pi pi-list', command: () => this.cargaCufesVisible.set(true) },
    ];
  });

  /** Ejecuta las acciones de fila: confirmación, diálogos y avisos. */
  private readonly acciones = viewChild.required(RecepcionAccionesComponent);

  protected readonly tipoOptions = computed(() => {
    const tipos = this.t().entities.documentoRecibido.tipos;
    return TIPOS.map((value) => ({ value, label: tipos[value] }));
  });

  protected readonly estadoRecepcionOptions = computed(() => {
    const estados = this.t().entities.documentoRecibido.filtros.estadosRecepcion;
    return ESTADOS_RECEPCION.map((value) => ({ value, label: estados[value] }));
  });

  protected readonly registroCompraOptions = computed(() => {
    const estados = this.t().entities.documentoRecibido.filtros.estadosRecepcion;
    return ESTADOS_REGISTRO_COMPRA.map((value) => ({ value, label: estados[value] }));
  });

  private readonly query = computed<DocumentoRecibidoQuery>(() => {
    const orden = this.sort()[0];
    const f = this.filtros();
    this.recargas();
    return {
      page: this.currentPage() + 1,
      page_size: this.pageSize(),
      search: f.busqueda.trim() || undefined,
      documento_tipo: f.tipo ?? undefined,
      estado_recepcion: f.estadoRecepcion === 'todos' ? undefined : f.estadoRecepcion === 'si',
      registro_compra: f.registroCompra === 'todos' ? undefined : f.registroCompra === 'si',
      correo: this.correo() ?? undefined,
      desde: toIsoDate(f.desde) ?? undefined,
      hasta: toIsoDate(f.hasta) ?? undefined,
      ordering: orden
        ? ((orden.direction === 'desc' ? `-${orden.field}` : orden.field) as DocumentoRecibidoOrden)
        : undefined,
    };
  });

  constructor() {
    this.leerFiltrosGuardados();
    this.leerFiltrosDeUrl();

    toObservable(this.query)
      .pipe(
        switchMap((query) => {
          this.isLoading.set(true);
          return this.service.listar(query).pipe(
            catchError(() => of(null)),
            finalize(() => this.isLoading.set(false)),
          );
        }),
        takeUntilDestroyed(),
      )
      .subscribe((res) => {
        this.items.set(res ? res.results.map(toDocumentoRecibidoRow) : []);
        this.totalCount.set(res?.count ?? 0);
      });
  }

  /** Restaura en la barra lo último que se aplicó con Filtrar. */
  private leerFiltrosGuardados(): void {
    for (const { field, value } of this.filterStorage.read(
      DOCUMENTOS_RECIBIDOS_FILTERS_STORAGE_KEY,
    )) {
      if (typeof value !== 'string') continue;
      switch (field) {
        case 'search':
          this.busquedaInput.set(value);
          break;
        case 'documento_tipo':
          if ((TIPOS as readonly string[]).includes(value))
            this.tipo.set(value as DocumentoRecibidoTipo);
          break;
        case 'estado_recepcion':
          if ((ESTADOS_RECEPCION as readonly string[]).includes(value))
            this.estadoRecepcion.set(value as EstadoRecepcionFiltro);
          break;
        case 'registro_compra':
          if ((ESTADOS_REGISTRO_COMPRA as readonly string[]).includes(value))
            this.registroCompra.set(value as RegistroCompraFiltro);
          break;
        case 'desde':
          this.desde.set(fromIsoDate(value));
          break;
        case 'hasta':
          this.hasta.set(fromIsoDate(value));
          break;
      }
    }
    this.filtros.set(this.borrador());
  }

  /** Guarda lo aplicado; lo vacío no se guarda y queda en su valor inicial. */
  private guardarFiltros(f: FiltrosRecepcion): void {
    const condiciones: FilterCondition[] = [];
    const agregar = (field: string, value: string | null): void => {
      if (value) condiciones.push({ field, operator: 'eq', value });
    };
    agregar('search', f.busqueda.trim());
    agregar('documento_tipo', f.tipo);
    agregar('estado_recepcion', f.estadoRecepcion);
    agregar('registro_compra', f.registroCompra);
    agregar('desde', toIsoDate(f.desde));
    agregar('hasta', toIsoDate(f.hasta));
    this.filterStorage.write(DOCUMENTOS_RECIBIDOS_FILTERS_STORAGE_KEY, condiciones);
  }

  /** Toma de la URL el correo y el rango con que lo abre Correos. */
  private leerFiltrosDeUrl(): void {
    const params = this.route.snapshot.queryParamMap;
    const correo = Number(params.get('correo'));
    if (Number.isInteger(correo) && correo > 0) this.correo.set(correo);
    const desde = fromIsoDate(params.get('desde'));
    const hasta = fromIsoDate(params.get('hasta'));
    if (desde) this.desde.set(desde);
    if (hasta) this.hasta.set(hasta);
    this.filtros.set(this.borrador());
  }

  private borrador(): FiltrosRecepcion {
    return {
      busqueda: this.busquedaInput(),
      tipo: this.tipo(),
      estadoRecepcion: this.estadoRecepcion(),
      registroCompra: this.registroCompra(),
      desde: this.desde(),
      hasta: this.hasta(),
    };
  }

  /** Aplica lo que hay en la barra y vuelve a la primera página. */
  protected filtrar(): void {
    const filtros = this.borrador();
    this.filtros.set(filtros);
    this.guardarFiltros(filtros);
    this.currentPage.set(0);
  }

  /** Vuelve la barra al estado inicial, olvida lo guardado y aplica. El correo queda. */
  protected limpiar(): void {
    this.busquedaInput.set(FILTROS_INICIALES.busqueda);
    this.tipo.set(FILTROS_INICIALES.tipo);
    this.estadoRecepcion.set(FILTROS_INICIALES.estadoRecepcion);
    this.registroCompra.set(FILTROS_INICIALES.registroCompra);
    this.desde.set(FILTROS_INICIALES.desde);
    this.hasta.set(FILTROS_INICIALES.hasta);
    this.filterStorage.clear(DOCUMENTOS_RECIBIDOS_FILTERS_STORAGE_KEY);
    this.filtros.set(FILTROS_INICIALES);
    this.currentPage.set(0);
  }

  /** Quita el filtro por correo y lo saca de la URL; el rango queda como está. */
  protected quitarCorreo(): void {
    this.correo.set(null);
    this.currentPage.set(0);
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { correo: null, desde: null, hasta: null },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  protected onPageChange(event: PageChangeEvent): void {
    this.currentPage.set(event.page);
  }

  protected onSortChange(sort: readonly SortSpec[]): void {
    this.sort.set(sort.length > 0 ? sort.slice(0, 1) : DEFAULT_SORT);
    this.currentPage.set(0);
  }

  protected onRowAction(event: RowActionInvokedEvent): void {
    const doc = event.row as DocumentoRecibidoRow;
    if (event.actionId === ROW_ACTION_DETALLE) {
      this.abrirDetalle(doc.id);
      return;
    }
    this.acciones().ejecutar(event.actionId, doc);
  }

  protected abrirDetalle(id: string): void {
    void this.router.navigate(['detalle', id], { relativeTo: this.route });
  }

  /** Tras cualquier acción, o una carga por CUFE, la bandeja pudo cambiar. */
  protected onCambio(): void {
    this.recargas.update((n) => n + 1);
  }

  protected onCargado(): void {
    const c = this.t().entities.documentoRecibido.carga;
    this.toast.success(c.exito.title, c.exito.desc);
    this.recargas.update((n) => n + 1);
  }
}
