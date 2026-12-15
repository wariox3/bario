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
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import {
  I18nService,
  SELECT_ENDPOINTS,
  ToastService,
  formatFechaCorta,
  toItemOption,
  type ErpSelectOption,
  type Item,
  type ItemOption,
} from '@reddoc/core';
import { ErpApiSelectComponent } from '@reddoc/ui';
import { ErpItemAutocompleteComponent } from '@erp/core/components/item-autocomplete/erp-item-autocomplete.component';
import { formModal } from '@erp/core/components/form-modal/form-modal';
import { extractDocumentoId } from '@erp/core/module-config';
import { parseRedEDocError } from '@erp/features/asistente-electronico/rededoc-error';
import type { AppDict } from '@erp/i18n';
import type { DocumentoRecibido } from '../../documento-recibido.model';
import { DocumentoRecibidoService } from '../../documento-recibido.service';
import type { CrearCompraPayload } from '../../recepcion-compra.model';

/**
 * Registrar una factura recibida como compra sin revisarla línea por línea.
 *
 * El backend arma la compra desde el XML: cada línea con equivalencia lleva su
 * ítem, y el ítem que se elija aquí va en las que no la tienen (una factura de
 * restaurante: todo es «Restaurante»). Si aun así queda algo por resolver, el
 * backend responde 400 con la lista y el modal la muestra junto con el paso a
 * «Preparar compra», donde se resuelve cada línea.
 *
 * También recibe esos errores de entrada (`errores`): así la ficha lo abre
 * cuando falla «Registrar compra» automática.
 */
@Component({
  selector: 'app-registrar-compra-rapida-dialog',
  standalone: true,
  imports: [
    FormsModule,
    ButtonModule,
    DialogModule,
    ErpApiSelectComponent,
    ErpItemAutocompleteComponent,
  ],
  templateUrl: './registrar-compra-rapida-dialog.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RegistrarCompraRapidaDialogComponent {
  private readonly service = inject(DocumentoRecibidoService);
  private readonly toast = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly formModal = formModal();
  protected readonly t = inject<I18nService<AppDict>>(I18nService).t;

  readonly visible = model(false);
  readonly documento = input<DocumentoRecibido | null>(null);
  /** Por qué no se pudo registrar (los de la automática, o los del último intento). */
  readonly errores = model<readonly string[]>([]);
  /** La compra quedó grabada: su id (o `null` si la respuesta no lo trae). */
  readonly registrada = output<number | null>();
  /** Revisar la factura en el modal completo. */
  readonly preparar = output<void>();

  protected readonly almacenEndpoint = SELECT_ENDPOINTS.almacen;
  protected readonly item = signal<ItemOption | null>(null);
  protected readonly almacen = signal<ErpSelectOption | null>(null);
  protected readonly guardando = signal(false);

  protected readonly subtitulo = computed(() => {
    const doc = this.documento();
    if (!doc) return '';
    return [doc.numero, doc.proveedor_razon_social, formatFechaCorta(doc.fecha_emision, '')]
      .filter(Boolean)
      .join(' · ');
  });

  constructor() {
    // Cada apertura empieza limpia, salvo los errores con que se abre.
    effect(() => {
      if (!this.visible()) return;
      untracked(() => {
        this.item.set(null);
        this.almacen.set(null);
      });
    });
  }

  protected crearItem(): void {
    this.formModal
      .abrir<Item>(() =>
        import('@erp/features/general/masters/item/pages/item-form/item-form.component').then(
          (m) => m.ItemFormComponent,
        ),
      )
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((creado) =>
        this.item.set(
          toItemOption({
            id: creado.id,
            codigo: creado.codigo ?? undefined,
            nombre: creado.nombre,
            precio: creado.precio,
          }),
        ),
      );
  }

  /** Cualquier status se muestra en el modal (la petición va sin toast del interceptor). */
  protected registrar(): void {
    const doc = this.documento();
    if (!doc || this.guardando()) return;
    this.guardando.set(true);
    this.errores.set([]);
    this.service
      .crearCompra(this.payload(doc.id))
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (compra) => {
          this.guardando.set(false);
          const r = this.t().entities.documentoRecibido.registrarCompra;
          this.toast.success(r.exito.title, r.exito.desc.replace('{numero}', doc.numero));
          this.visible.set(false);
          this.registrada.emit(extractDocumentoId(compra));
        },
        error: (err: unknown) => {
          this.guardando.set(false);
          const r = this.t().entities.documentoRecibido.registrarCompra;
          this.errores.set(parseRedEDocError(err, r.fallo).mensajes);
        },
      });
  }

  protected irAPreparar(): void {
    this.visible.set(false);
    this.preparar.emit();
  }

  protected cerrar(): void {
    if (this.guardando()) return;
    this.visible.set(false);
  }

  private payload(id: string): CrearCompraPayload {
    const item = this.item()?.id;
    const almacen = this.almacen()?.id;
    return {
      id,
      ...(item != null ? { item } : {}),
      ...(almacen != null ? { almacen } : {}),
    };
  }
}
