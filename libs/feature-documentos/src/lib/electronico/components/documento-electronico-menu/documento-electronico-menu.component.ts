import {
  Component,
  DestroyRef,
  computed,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs';
import type { MenuItem } from 'primeng/api';
import { Menu, MenuModule } from 'primeng/menu';
import {
  capacidadesDocumento,
  DOCUMENT_TYPE_ID,
  DocumentoElectronicoEmisionService,
  DocumentoElectronicoErrorService,
  extractErrorMessage,
  I18nService,
  ToastService,
  type DocumentEntityConfig,
  type DocumentoEstados,
} from '@reddoc/core';
import type { FichaDocumentoTranslationsHost } from '../../../i18n';
import { ElectronicoLogModalComponent } from '../electronico-log-modal/electronico-log-modal.component';
import { CorregirElectronicoDialogComponent } from '../corregir-electronico-dialog/corregir-electronico-dialog.component';

/**
 * Dropdown **Electrónico** de la ficha de un documento electrónico (factura de
 * venta, documento soporte…): *Emitir* lo envía a la DIAN cuando está aprobado
 * y aún no es electrónico, *Corregir* arregla la cabecera que viaja a la DIAN
 * (número, resolución y fechas) mientras no haya salido, e *Información* abre
 * el rastro de envíos y las validaciones DIAN.
 *
 * Agnóstico del tipo de documento: recibe el id y las banderas de estado, y
 * avisa con `documentoChanged` tras emitir para que la ficha se recargue —el
 * estado electrónico y el CUE cambian en el backend, no aquí—.
 *
 * El botón que lo abre **no** vive aquí: lo declara la ficha dentro de la
 * botonera (`actionsEnd`) y llama a `toggle($event)` por template ref. El
 * `p-buttongroup` une sus segmentos contando los `p-button` hermanos
 * (`:first-of-type` / `:last-of-type`); envuelto en este componente, el botón
 * sería primero y último a la vez y rompería la costura del grupo. Mismo
 * patrón que Utilidades: botón en el grupo, menú fuera.
 *
 * ```html
 * <p-button actionsEnd [label]="t().fichaDocumento.electronico.action"
 *   [loading]="electronico.isEmitiendo()" (onClick)="electronico.toggle($event)" … />
 * …
 * <lib-documento-electronico-menu #electronico [documentoId]="…" [estados]="…" [document]="…" />
 * ```
 */
@Component({
  selector: 'lib-documento-electronico-menu',
  standalone: true,
  imports: [MenuModule, ElectronicoLogModalComponent, CorregirElectronicoDialogComponent],
  templateUrl: './documento-electronico-menu.component.html',
})
export class DocumentoElectronicoMenuComponent {
  private readonly emision = inject(DocumentoElectronicoEmisionService);
  private readonly errores = inject(DocumentoElectronicoErrorService);
  private readonly toast = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly i18n = inject<I18nService<FichaDocumentoTranslationsHost>>(I18nService);

  protected readonly t = this.i18n.t;

  readonly documentoId = input.required<number | null>();
  readonly estados = input.required<DocumentoEstados>();
  /** Documento activo: Corregir sale de su config (`electronico`) y va por su gateway. */
  readonly document = input.required<DocumentEntityConfig>();

  /** Se emitió o se corrigió el documento: la ficha debe recargarse. */
  readonly documentoChanged = output<void>();

  private readonly menu = viewChild<Menu>('menu');

  /** `true` mientras viaja el `emitir/`: evita un doble envío a la DIAN. El botón lo pinta como `loading`. */
  readonly isEmitiendo = signal(false);

  /** Control del modal "Información". */
  protected readonly logVisible = signal(false);
  /** Control del diálogo "Corregir". */
  protected readonly corregirVisible = signal(false);

  /** Reglas puras de la botonera (`capacidadesDocumento`): ver su tabla. */
  private readonly capacidades = computed(() => capacidadesDocumento(this.estados()));

  /** Aprobado, sin contabilizar y sin salir a la DIAN. */
  private readonly puedeCorregir = computed(() => this.capacidades().puedeCorregirElectronico);

  /**
   * Aprobado, no anulado y que la DIAN todavía no aceptó. Uno que ya es
   * electrónico tiene su CUE: no hay nada más que enviar.
   */
  private readonly puedeEmitir = computed(() => this.capacidades().puedeEmitirElectronico);

  /** La DIAN solo registra eventos del cliente sobre facturas de venta. */
  protected readonly admiteEventosDian = computed(
    () => this.document().documentTypeId === DOCUMENT_TYPE_ID.FACTURA_VENTA,
  );

  /**
   * Con el documento notificado ya hay registro de envíos. Una factura de venta
   * además tiene eventos ante la DIAN desde que se envía, aunque el correo no
   * haya salido.
   */
  private readonly puedeVerInformacion = computed(() => {
    const estados = this.estados();
    return (
      !!estados.estado_electronico_notificado ||
      (this.admiteEventosDian() && !!estados.estado_electronico_enviado)
    );
  });

  /**
   * Entradas del menú. `computed` porque recrear el array en cada detección de
   * cambios le hace perder el primer click a `p-menu`. Corregir solo aparece si
   * el documento se declara electrónico en su config. Información se
   * habilita cuando hay algo que consultar (`puedeVerInformacion`).
   */
  protected readonly items = computed<MenuItem[]>(() => {
    const e = this.t().fichaDocumento.electronico;
    const items: MenuItem[] = [
      {
        label: e.emitir,
        icon: 'pi pi-send',
        disabled: !this.puedeEmitir() || this.isEmitiendo(),
        command: () => this.onEmitir(),
      },
    ];
    if (this.document().electronico) {
      items.push({
        label: e.corregir.action,
        icon: 'pi pi-pencil',
        disabled: !this.puedeCorregir() || this.isEmitiendo(),
        command: () => this.corregirVisible.set(true),
      });
    }
    items.push({
      label: e.informacion,
      icon: 'pi pi-info-circle',
      disabled: !this.puedeVerInformacion(),
      command: () => this.logVisible.set(true),
    });
    return items;
  });

  /** Abre/cierra el menú; lo llama el botón de la ficha. */
  toggle(event: Event): void {
    this.menu()?.toggle(event);
  }

  /**
   * Envía el documento a la DIAN por el mismo `emitir/` de la utilidad de envío
   * (lote de un solo id). El 200 no dice que salió bien: si el documento vuelve
   * en `con_error`, el aviso muestra los motivos de su último intento.
   */
  private onEmitir(): void {
    const id = this.documentoId();
    if (id == null || this.isEmitiendo()) return;
    this.isEmitiendo.set(true);
    this.emision
      .emitir([id])
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.isEmitiendo.set(false)),
      )
      .subscribe({
        next: (resultado) => {
          this.documentoChanged.emit();
          if (resultado.con_error.includes(id)) {
            this.avisarErrorEmision(id);
            return;
          }
          const ts = this.t().fichaDocumento.electronico.toasts.emitirSuccess;
          this.toast.success(ts.title, ts.desc);
        },
        error: (err: unknown) => {
          const ts = this.t().fichaDocumento.electronico.toasts.emitirError;
          this.toast.error(ts.title, extractErrorMessage(err, ts.desc));
        },
      });
  }

  /** El documento no se emitió: avisa con los mensajes de su último intento. */
  private avisarErrorEmision(id: number): void {
    const ts = this.t().fichaDocumento.electronico.toasts.emitirError;
    this.errores
      .errores(id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response) => {
          const motivos = response.results.map((error) => error.mensaje).join(' ');
          this.toast.error(ts.title, motivos || ts.desc);
        },
        error: () => this.toast.error(ts.title, ts.desc),
      });
  }
}
