import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  effect,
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
import { I18nService } from '@reddoc/core';
import type { AppDict } from '@erp/i18n';
import {
  CUFES_MAXIMO,
  abreviarCufe,
  leerCufe,
  leerCufes,
  type CufeLeido,
  type CufesEncolados,
} from '../../cargar-cufe.model';
import { esCargaIncierta, mensajesCargaCufe, motivoCufeInvalido } from '../../cargar-cufe.textos';
import { DocumentoRecibidoService } from '../../documento-recibido.service';

/**
 * Carga de varios documentos por su CUFE: se encolan en RedEDoc, que le pide cada
 * XML a la DIAN, y solo se sabe cuántos quedaron en proceso. Para uno, con
 * respuesta inmediata, `CargarCufeDialogComponent`.
 *
 * Se pega la columna de Excel y lo pegado pasa a una lista donde se quita lo que
 * sobra o se corrige uno solo; los mal copiados quedan marcados y no se envían. El
 * resultado se lee aquí mismo, sin toast; `cargado` pide recargar la bandeja.
 */
@Component({
  selector: 'app-cargar-cufes-dialog',
  standalone: true,
  imports: [FormsModule, ButtonModule, DialogModule, TextareaModule],
  templateUrl: './cargar-cufes-dialog.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CargarCufesDialogComponent {
  private readonly service = inject(DocumentoRecibidoService);
  protected readonly t = inject<I18nService<AppDict>>(I18nService).t;

  readonly visible = model(false);
  readonly cargado = output<void>();

  private readonly entrada = viewChild<ElementRef<HTMLTextAreaElement>>('entrada');
  private readonly editor = viewChild<ElementRef<HTMLTextAreaElement>>('editor');

  protected readonly maximo = CUFES_MAXIMO;

  protected readonly texto = signal('');
  protected readonly items = signal<readonly CufeLeido[]>([]);
  protected readonly cargando = signal(false);
  /** Aviso sobre lo último que se pegó (nada reconocible, o más del tope). */
  protected readonly aviso = signal('');
  protected readonly errores = signal<readonly string[]>([]);
  /** Las cantidades que respondió la cola; con ellas la ventana pasa al resultado. */
  protected readonly cola = signal<CufesEncolados | null>(null);
  protected readonly terminado = computed(() => this.cola() !== null);

  /** El CUFE de la fila que se está corrigiendo, como estaba en la lista. */
  protected readonly editando = signal<string | null>(null);
  protected readonly borrador = signal('');
  /** Por qué no se puede guardar la corrección; vacío si está bien. */
  protected readonly errorBorrador = computed(() => {
    const original = this.editando();
    if (original === null) return '';
    const c = this.t().entities.documentoRecibido.cargaCufe;
    const { cufe, valido } = leerCufe(this.borrador());
    if (!valido) return motivoCufeInvalido(cufe, c);
    if (cufe !== original && this.items().some((i) => i.cufe === cufe)) return c.yaEnLista;
    const otros = this.porEnviar().filter((i) => i.cufe !== original).length;
    return otros >= CUFES_MAXIMO ? c.tope : '';
  });

  /** Lo que viaja al pulsar Cargar; los inválidos se quedan en la lista. */
  protected readonly porEnviar = computed(() => this.items().filter((i) => i.valido));
  /** Los que siguen en la lista tras cargar: los mal copiados, por corregir. */
  protected readonly sinEnviar = computed(() => (this.terminado() ? this.items().length : 0));

  constructor() {
    effect(() => this.editor()?.nativeElement.focus());
  }

  protected enfocar(): void {
    this.entrada()?.nativeElement.focus();
  }

  protected onPegar(event: ClipboardEvent): void {
    const pegado = event.clipboardData?.getData('text/plain') ?? '';
    // Con algo ya escrito se deja pegar normal: puede estar completando un CUFE.
    if (!pegado.trim() || this.texto().trim()) return;
    event.preventDefault();
    this.agregar(pegado);
  }

  protected onEnter(event: Event): void {
    event.preventDefault();
    this.agregar(this.texto());
  }

  /** Pasa el texto a la lista; si no hay ningún CUFE, lo deja a la vista para corregirlo. */
  private agregar(texto: string): void {
    if (!texto.trim()) return;
    const c = this.t().entities.documentoRecibido.cargaCufe;
    this.errores.set([]);
    const leidos = leerCufes(texto);
    if (leidos.length === 0) {
      this.texto.set(texto);
      this.aviso.set(c.sinCufes);
      return;
    }

    const lista = [...this.items()];
    const presentes = new Set(lista.map((i) => i.cufe));
    let cupo = CUFES_MAXIMO - this.porEnviar().length;
    let sobrantes = 0;
    for (const leido of leidos) {
      if (presentes.has(leido.cufe)) continue;
      if (leido.valido && cupo-- <= 0) {
        sobrantes++;
        continue;
      }
      lista.push(leido);
    }
    this.items.set(lista);
    this.texto.set('');
    this.aviso.set(sobrantes > 0 ? c.sobrantes.replace('{n}', String(sobrantes)) : '');
  }

  protected quitar(cufe: string): void {
    this.items.update((lista) => lista.filter((i) => i.cufe !== cufe));
    this.aviso.set('');
  }

  protected editar(cufe: string): void {
    this.editando.set(cufe);
    this.borrador.set(cufe);
    this.aviso.set('');
  }

  /** Cambia el CUFE en su misma fila; con error se queda editando. */
  protected guardarEdicion(event?: Event): void {
    event?.preventDefault();
    const original = this.editando();
    if (original === null || this.errorBorrador()) return;
    const leido = leerCufe(this.borrador());
    this.items.update((lista) => lista.map((i) => (i.cufe === original ? leido : i)));
    this.errores.set([]);
    this.cancelarEdicion();
  }

  /** Con Escape no debe cerrarse también el diálogo. */
  protected cancelarEdicion(event?: Event): void {
    event?.stopPropagation();
    this.editando.set(null);
    this.borrador.set('');
    this.enfocar();
  }

  protected readonly abreviar = abreviarCufe;
  protected readonly motivoInvalido = motivoCufeInvalido;

  protected cargar(): void {
    if (this.cargando() || this.terminado()) return;
    // Una corrección a medias se guarda primero; si está mal, su error queda a la vista.
    this.guardarEdicion();
    if (this.editando() !== null) return;
    this.agregar(this.texto());
    const cufes = this.porEnviar().map((i) => i.cufe);
    if (cufes.length === 0) return;

    this.cargando.set(true);
    this.errores.set([]);
    this.aviso.set('');
    this.service.cargarPorCufes(cufes).subscribe({
      next: (respuesta) => {
        this.cargando.set(false);
        this.items.update((lista) => lista.filter((i) => !i.valido));
        this.cola.set(respuesta);
        this.cargado.emit();
      },
      error: (err: unknown) => {
        this.cargando.set(false);
        const c = this.t().entities.documentoRecibido.cargaCufe;
        this.errores.set(mensajesCargaCufe(err, c, c.limiteCola));
        if (esCargaIncierta(err)) this.cargado.emit();
      },
    });
  }

  /** Vuelve a la lista: vacía, o con los mal copiados para corregirlos. */
  protected continuar(): void {
    this.cola.set(null);
  }

  /** Deja la ventana como nueva. */
  private limpiar(): void {
    this.texto.set('');
    this.items.set([]);
    this.editando.set(null);
    this.borrador.set('');
    this.aviso.set('');
    this.errores.set([]);
    this.cola.set(null);
  }

  protected cerrar(): void {
    this.visible.set(false);
    this.limpiar();
  }
}
