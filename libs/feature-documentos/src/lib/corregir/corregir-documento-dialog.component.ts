import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  effect,
  inject,
  input,
  model,
  output,
  signal,
  untracked,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { concat, defer, finalize, forkJoin, last, tap, type Observable } from 'rxjs';
import { ButtonModule } from 'primeng/button';
import { DatePickerModule } from 'primeng/datepicker';
import { DialogModule } from 'primeng/dialog';
import { InputNumberModule } from 'primeng/inputnumber';
import {
  I18nService,
  SELECT_ENDPOINTS,
  ToastService,
  extractErrorMessage,
  formatCop,
  type ErpSelectOption,
} from '@reddoc/core';
import {
  ErpApiAutocompleteComponent,
  ErpApiSelectComponent,
  ErpContactoSelectComponent,
  MascaraFechaDirective,
} from '@reddoc/ui';
import type { FichaDocumentoTranslationsHost } from '../i18n';
import { CorregirDocumentoService } from './corregir-documento.service';
import {
  aCabeceraCorregible,
  aLineaCorregible,
  cambioFecha,
  corrigeCampo,
  corrigeCentroCosto,
  exigidosFaltantes,
  payloadContabilidad,
  rechazoCorreccion,
  type CabeceraCorregible,
  type CampoExigible,
  type LineaCorregible,
} from './corregir-documento';

const SEDE_ENDPOINT = '/general/sede/seleccionar/';

/**
 * Diálogo **Corregir** del dropdown "Opciones" de la ficha —la corrección
 * **contable**—: arregla un documento aprobado sin desaprobarlo, que liberaría
 * su número. Corrige la sede de la cabecera, el centro de costo de cada línea y
 * la base y el contacto de las líneas de cuenta cuya cuenta los exige. Lo que en el ERP anterior se
 * llamaba "grupo" es acá el centro de costo. Lo que viaja a la DIAN lo corrige
 * `CorregirElectronicoDialogComponent`, en el dropdown Electrónico.
 *
 * A diferencia del legacy, que guardaba cada campo al soltarlo, junta los
 * cambios y los manda con **Guardar** en un solo `actualizar-contabilidad/`:
 * un aviso por corrección, no uno por campo, y Cancelar no deja nada a medias.
 * Solo viaja lo que cambió. La fecha, donde se ofrece (`corrigeFecha`), es una
 * segunda petición: ese endpoint no la recibe.
 *
 * Carga su propia cabecera y líneas al abrirse: la ficha solo pasa el id.
 */
@Component({
  selector: 'lib-corregir-documento-dialog',
  standalone: true,
  imports: [
    FormsModule,
    DialogModule,
    ButtonModule,
    InputNumberModule,
    ErpApiSelectComponent,
    ErpApiAutocompleteComponent,
    ErpContactoSelectComponent,
    DatePickerModule,
    MascaraFechaDirective,
  ],
  templateUrl: './corregir-documento-dialog.component.html',
  styleUrl: './corregir-documento-dialog.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CorregirDocumentoDialogComponent {
  private readonly service = inject(CorregirDocumentoService);
  private readonly toast = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly i18n = inject<I18nService<FichaDocumentoTranslationsHost>>(I18nService);
  protected readonly t = this.i18n.t;

  /** Visibilidad two-way: la abre el dropdown "Opciones". */
  readonly visible = model<boolean>(false);
  readonly documentoId = input<number | null>(null);
  /** Ofrece la fecha del documento (`capabilities.canCorregirFecha`). */
  readonly corrigeFecha = input<boolean>(false);
  /** Se guardó al menos una corrección: la ficha debe recargarse. */
  readonly corregido = output<void>();

  protected readonly sedeEndpoint = SEDE_ENDPOINT;
  protected readonly centroCostoEndpoint = SELECT_ENDPOINTS.centroCosto;
  protected readonly formatMoney = formatCop;
  protected readonly corrigeCampo = corrigeCampo;
  protected readonly corrigeCentroCosto = corrigeCentroCosto;

  protected readonly isLoading = signal(false);
  protected readonly isSaving = signal(false);
  /** No se pudo cargar el documento: no hay nada que corregir. */
  protected readonly loadFailed = signal(false);

  private readonly cabeceraOriginal = signal<CabeceraCorregible | null>(null);
  protected readonly cabecera = signal<CabeceraCorregible | null>(null);
  private readonly lineasOriginales = signal<ReadonlyMap<number, LineaCorregible>>(new Map());
  protected readonly lineas = signal<readonly LineaCorregible[]>([]);

  /**
   * Se intentó guardar con algún campo exigido vacío. Desde ahí cada celda en
   * falta se marca y se desmarca sola al completarla.
   */
  private readonly mostrarFaltantes = signal(false);
  protected readonly faltantes = computed(() =>
    this.mostrarFaltantes()
      ? exigidosFaltantes(this.lineas())
      : new Map<number, ReadonlySet<CampoExigible>>(),
  );

  /** Se intentó guardar sin fecha: todo documento la necesita. */
  protected readonly faltaFecha = computed(
    () => this.mostrarFaltantes() && this.corrigeFecha() && !this.cabecera()?.fecha,
  );

  /**
   * Motivo con que el backend rechazó cada línea en el último guardado. Se
   * borra el de una línea al editarla y todos al recargar.
   */
  protected readonly rechazos = signal<ReadonlyMap<number, string>>(new Map());

  constructor() {
    // Se consulta cada vez que se abre: entre una apertura y otra la ficha pudo
    // cambiar el documento, y las correcciones se comparan contra lo vigente.
    effect(() => {
      if (!this.visible()) return;
      const id = untracked(this.documentoId);
      if (id == null) return;
      untracked(() => this.load(id));
    });
  }

  protected onVisibleChange(value: boolean): void {
    if (!value && this.isSaving()) return;
    this.visible.set(value);
  }

  protected onCancel(): void {
    if (this.isSaving()) return;
    this.visible.set(false);
  }

  protected setSede(sede: ErpSelectOption | null): void {
    this.cabecera.update((c) => (c ? { ...c, sede } : c));
  }

  protected setFecha(fecha: Date | null): void {
    this.cabecera.update((c) => (c ? { ...c, fecha } : c));
  }

  protected setLinea(id: number, cambio: Partial<LineaCorregible>): void {
    if (this.rechazos().has(id)) {
      this.rechazos.update((rechazos) => {
        const resto = new Map(rechazos);
        resto.delete(id);
        return resto;
      });
    }
    this.lineas.update((lineas) =>
      lineas.map((linea) => (linea.id === id ? { ...linea, ...cambio } : linea)),
    );
  }

  /**
   * Manda todo lo que cambió en un solo `actualizar-contabilidad/`. Si falla,
   * el aviso dice el motivo del backend, cada línea rechazada muestra el suyo
   * y el diálogo queda abierto con lo editado, para corregir y reintentar.
   *
   * La fecha va después, solo si lo contable se guardó: es lo que el backend
   * rechaza más, y así un rechazo no deja nada a medias. Si la que falla es la
   * fecha, lo ya guardado pasa a ser el original y reintentar manda solo lo
   * que falta.
   */
  protected onGuardar(): void {
    const id = this.documentoId();
    const cabeceraOriginal = this.cabeceraOriginal();
    const cabecera = this.cabecera();
    if (id == null || !cabeceraOriginal || !cabecera || this.isSaving()) return;
    const ts = this.t().fichaDocumento.corregir.toasts;

    if (this.corrigeFecha() && !cabecera.fecha) {
      this.mostrarFaltantes.set(true);
      this.toast.error(ts.error.title, this.t().fichaDocumento.corregir.validation.fechaRequerida);
      return;
    }

    // La cuenta manda: lo que exige no se puede dejar vacío. Lo que no exige,
    // vaciarlo es válido y viaja `null`.
    if (exigidosFaltantes(this.lineas()).size > 0) {
      this.mostrarFaltantes.set(true);
      this.toast.error(ts.exigidos.title, ts.exigidos.desc);
      return;
    }

    const payload = payloadContabilidad(
      id,
      { cabecera: cabeceraOriginal, lineas: this.lineasOriginales() },
      { cabecera, lineas: this.lineas() },
    );
    const fecha = this.corrigeFecha() ? cambioFecha(cabeceraOriginal, cabecera) : null;
    if (!payload && !fecha) {
      this.toast.info(ts.sinCambios.title, ts.sinCambios.desc);
      this.visible.set(false);
      return;
    }

    this.isSaving.set(true);
    this.rechazos.set(new Map());
    let contabilidadGuardada = false;
    const peticiones: Observable<unknown>[] = [];
    if (payload) {
      const lineas = this.lineas();
      peticiones.push(
        this.service.actualizarContabilidad(payload).pipe(
          tap(() => {
            contabilidadGuardada = true;
            this.cabeceraOriginal.set({ ...cabecera, fecha: cabeceraOriginal.fecha });
            this.lineasOriginales.set(new Map(lineas.map((l) => [l.id, l])));
          }),
        ),
      );
    }
    if (fecha) peticiones.push(defer(() => this.service.actualizarFecha(id, fecha)));

    concat(...peticiones)
      .pipe(
        last(),
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.isSaving.set(false)),
      )
      .subscribe({
        next: () => {
          this.toast.success(ts.success.title, ts.success.desc);
          this.corregido.emit();
          this.visible.set(false);
        },
        error: (err: unknown) => {
          if (contabilidadGuardada) {
            // Falló la fecha: lo contable ya quedó y la ficha debe mostrarlo.
            this.corregido.emit();
            this.toast.error(
              ts.fechaError.title,
              `${extractErrorMessage(err, ts.error.desc)} ${ts.fechaError.desc}`,
            );
            return;
          }
          const rechazo = rechazoCorreccion(err, payload?.detalles ?? []);
          if (rechazo && rechazo.porLinea.size > 0) {
            this.rechazos.set(rechazo.porLinea);
            this.toast.error(
              ts.error.title,
              `${rechazo.detail ?? ts.error.desc} ${ts.revisaLineas}`,
            );
            return;
          }
          this.toast.error(ts.error.title, extractErrorMessage(err, ts.error.desc));
        },
      });
  }

  private load(id: number): void {
    this.isLoading.set(true);
    this.loadFailed.set(false);
    this.mostrarFaltantes.set(false);
    this.rechazos.set(new Map());
    forkJoin({ cabecera: this.service.cabecera(id), lineas: this.service.lineas(id) })
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.isLoading.set(false)),
      )
      .subscribe({
        next: ({ cabecera, lineas }) => {
          const cab = aCabeceraCorregible(cabecera);
          const lns = lineas.map(aLineaCorregible);
          this.cabeceraOriginal.set(cab);
          this.cabecera.set(cab);
          this.lineasOriginales.set(new Map(lns.map((l) => [l.id, l])));
          this.lineas.set(lns);
        },
        error: () => {
          this.loadFailed.set(true);
          const ts = this.t().fichaDocumento.corregir.toasts.loadError;
          this.toast.error(ts.title, ts.desc);
        },
      });
  }
}
