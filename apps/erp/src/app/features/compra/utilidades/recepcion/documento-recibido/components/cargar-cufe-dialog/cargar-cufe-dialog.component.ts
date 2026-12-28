import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  inject,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { TextareaModule } from 'primeng/textarea';
import { I18nService, formatFechaCorta } from '@reddoc/core';
import type { AppDict } from '@erp/i18n';
import { CUFE_LONGITUD, leerCufe, leerCufes, type CufeCargado } from '../../cargar-cufe.model';
import { esCargaIncierta, mensajesCargaCufe, motivoCufeInvalido } from '../../cargar-cufe.textos';
import { DocumentoRecibidoService } from '../../documento-recibido.service';

/**
 * Carga de un documento por su CUFE, para lo que no llegó al buzón y de lo que no
 * se tiene el archivo: RedEDoc le pide el XML a la DIAN en el momento. Para
 * varios, `CargarCufesDialogComponent`.
 *
 * Termina mostrando el documento, sin toast. `cargado` pide recargar la bandeja y
 * `verDocumento`, abrir su ficha.
 */
@Component({
  selector: 'app-cargar-cufe-dialog',
  standalone: true,
  imports: [FormsModule, ButtonModule, DialogModule, TextareaModule],
  templateUrl: './cargar-cufe-dialog.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CargarCufeDialogComponent {
  private readonly service = inject(DocumentoRecibidoService);
  protected readonly t = inject<I18nService<AppDict>>(I18nService).t;

  readonly visible = model(false);
  readonly cargado = output<void>();
  readonly verDocumento = output<string>();

  private readonly entrada = viewChild<ElementRef<HTMLTextAreaElement>>('entrada');

  protected readonly longitud = CUFE_LONGITUD;

  protected readonly texto = signal('');
  /** Ya se pegó o se intentó cargar: desde ahí el formato se valida al escribir. */
  protected readonly revisado = signal(false);
  protected readonly cargando = signal(false);
  protected readonly errores = signal<readonly string[]>([]);
  /** El documento que respondió el backend; con él la ventana pasa al resultado. */
  protected readonly resultado = signal<CufeCargado | null>(null);

  protected readonly leido = computed(() => leerCufe(this.texto()));
  private readonly motivo = computed(() => {
    const c = this.t().entities.documentoRecibido.cargaCufe;
    if (!this.texto().trim()) return c.uno.vacio;
    if (leerCufes(this.texto()).length > 1) return c.uno.pegoVarios;
    const { cufe, valido } = this.leido();
    return valido ? '' : motivoCufeInvalido(cufe, c);
  });
  protected readonly errorCufe = computed(() => (this.revisado() ? this.motivo() : ''));

  /** Número, proveedor y fecha del documento cargado. */
  protected readonly resumen = computed(() => {
    const doc = this.resultado()?.documento;
    if (!doc) return '';
    return [doc.numero, doc.proveedor_razon_social, formatFechaCorta(doc.fecha_emision, '')]
      .filter((parte) => !!parte)
      .join(' · ');
  });

  protected enfocar(): void {
    this.entrada()?.nativeElement.focus();
  }

  protected onTexto(texto: string): void {
    this.texto.set(texto);
    this.errores.set([]);
  }

  protected cargar(event?: Event): void {
    event?.preventDefault();
    if (this.cargando()) return;
    this.revisado.set(true);
    if (this.motivo()) {
      this.enfocar();
      return;
    }

    this.cargando.set(true);
    this.errores.set([]);
    this.service.cargarPorCufe(this.leido().cufe).subscribe({
      next: (respuesta) => {
        this.cargando.set(false);
        this.resultado.set(respuesta);
        this.cargado.emit();
      },
      error: (err: unknown) => {
        this.cargando.set(false);
        const c = this.t().entities.documentoRecibido.cargaCufe;
        this.errores.set(mensajesCargaCufe(err, c, c.limite));
        if (esCargaIncierta(err)) this.cargado.emit();
      },
    });
  }

  protected abrirDocumento(id: string): void {
    this.cerrar();
    this.verDocumento.emit(id);
  }

  /** Deja la ventana como nueva, para cargar otro. */
  protected limpiar(): void {
    this.texto.set('');
    this.revisado.set(false);
    this.errores.set([]);
    this.resultado.set(null);
  }

  protected cerrar(): void {
    this.visible.set(false);
    this.limpiar();
  }
}
