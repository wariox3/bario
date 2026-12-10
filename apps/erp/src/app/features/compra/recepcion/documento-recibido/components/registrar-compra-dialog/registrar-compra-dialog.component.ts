import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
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
  formatCantidad,
  formatCop,
  formatFechaCorta,
  toFiniteNumber,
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
import type { Contacto } from '@erp/features/general/masters/contacto/contacto.model';
import type { ContactoFormDialogData } from '@erp/features/general/masters/contacto/pages/contacto-form/contacto-form.types';
import type { AppDict } from '@erp/i18n';
import type { DocumentoRecibido } from '../../documento-recibido.model';
import { DocumentoRecibidoService } from '../../documento-recibido.service';
import {
  AVISOS_LINEA_EN_SU_LUGAR,
  AVISOS_PROVEEDOR_INCOMPLETO,
  ZONA_AVISO,
  sinPrefijoDeLinea,
  type CompraAviso,
  type CompraPreparada,
  type CompraPropuesta,
  type CompraPropuestaDetalle,
} from '../../recepcion-compra.model';

/**
 * El proveedor de la compra: ya existe, el backend lo crea al registrar con los
 * datos del XML, o al XML le falta algo y hay que crearlo a mano.
 */
type EstadoProveedor = 'existe' | 'se-creara' | 'incompleto';

/** Id del botón «Crear proveedor»: ahí va el foco si se intenta grabar sin él. */
const CREAR_PROVEEDOR_ID = 'registrar-compra-crear-proveedor';

/** Destinos de «por revisar» y del resumen del pie. */
const ANCLA = {
  proveedor: 'registrar-compra-proveedor',
  cabecera: 'registrar-compra-cabecera',
  lineas: 'registrar-compra-lineas',
  cuadre: 'registrar-compra-cuadre',
} as const;

/**
 * Un aviso del backend ya ubicado; `grave` si llegó en `errores` (revisar antes
 * de grabar), no si llegó en `advertencias`.
 */
interface Aviso {
  readonly texto: string;
  readonly grave: boolean;
}

/** Los avisos del encabezado repartidos por el lugar del modal al que se refieren. */
interface AvisosPorZona {
  readonly proveedor: readonly Aviso[];
  readonly cabecera: readonly Aviso[];
  readonly cuadre: readonly Aviso[];
  /** Sin lugar propio (un código nuevo): van plegados al final. */
  readonly otros: readonly Aviso[];
}

/** Errores primero: es lo que hay que mirar. */
function avisosOrdenados(
  errores: readonly CompraAviso[] | undefined,
  advertencias: readonly CompraAviso[] | undefined,
): readonly (CompraAviso & { readonly grave: boolean })[] {
  return [
    ...(errores ?? []).map((a) => ({ ...a, grave: true })),
    ...(advertencias ?? []).map((a) => ({ ...a, grave: false })),
  ];
}

/** Los avisos propios de una línea, sin los que ya dice su selector de ítem. */
function avisosDeLinea(detalle: CompraPropuestaDetalle): readonly Aviso[] {
  return avisosOrdenados(detalle.errores, detalle.advertencias)
    .filter((a) => !AVISOS_LINEA_EN_SU_LUGAR.has(a.codigo))
    .map((a) => ({ texto: sinPrefijoDeLinea(a.mensaje), grave: a.grave }));
}

/** Diferencias menores a medio centavo no cuentan: son redondeo. */
const TOLERANCIA_CUADRE = 0.005;

/** Una línea de la factura tal como la pinta el modal. */
interface LineaVista {
  readonly indice: number;
  readonly numero: string;
  readonly descripcion: string;
  readonly codigo: string;
  readonly cantidad: string;
  readonly precio: string;
  readonly subtotal: string;
  /** El código no tenía equivalencia: el ítem que se elija se recordará para él. */
  readonly sinEquivalencia: boolean;
  readonly avisos: readonly Aviso[];
}

/**
 * Registrar como compra una factura recibida.
 *
 * El backend propone la compra leyendo el XML (`documento-preparar/`); el modal
 * solo resuelve lo que impide o empobrece el registro: **el proveedor** (si no
 * existe lo crea el backend al registrar; si al XML le falta algo, se crea aquí
 * con lo que trae ya puesto), **el ítem de cada línea**
 * (opcional: el borrador se completa después) y **el almacén**. Cantidades,
 * precios e impuestos son los de la factura y no se tocan aquí: cambiarlos
 * rompería el cuadre con lo que facturó el proveedor. La compra nace en
 * borrador, así que cualquier otro ajuste se hace en su formulario.
 *
 * Al pie, el cuadre: lo que sumará la compra contra el total de la factura,
 * como un recibo (ver «acuse de una acción masiva» en `system.md`).
 */
@Component({
  selector: 'app-registrar-compra-dialog',
  standalone: true,
  imports: [
    FormsModule,
    ButtonModule,
    DialogModule,
    ErpApiSelectComponent,
    ErpItemAutocompleteComponent,
  ],
  templateUrl: './registrar-compra-dialog.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RegistrarCompraDialogComponent {
  private readonly service = inject(DocumentoRecibidoService);
  private readonly toast = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly document = inject(DOCUMENT);
  private readonly formModal = formModal();
  protected readonly t = inject<I18nService<AppDict>>(I18nService).t;

  readonly visible = model(false);
  readonly documento = input<DocumentoRecibido | null>(null);
  /** La compra quedó grabada: su id (o `null` si la respuesta no lo trae). */
  readonly registrada = output<number | null>();

  protected readonly crearProveedorId = CREAR_PROVEEDOR_ID;
  protected readonly ancla = ANCLA;
  protected readonly almacenEndpoint = SELECT_ENDPOINTS.almacen;

  /** `undefined` mientras se prepara. */
  protected readonly preparada = signal<CompraPreparada | null | undefined>(undefined);
  /** Por qué no se pudo preparar (400: ya registrada, descartada…). */
  protected readonly errorCarga = signal<string | null>(null);
  /** Ítem elegido por línea, en el orden de `documento.detalles`. */
  protected readonly items = signal<readonly (ItemOption | null)[]>([]);
  protected readonly almacen = signal<ErpSelectOption | null>(null);
  protected readonly guardando = signal(false);
  /** Lo que respondió el backend al grabar, si falló. */
  protected readonly errorGuardar = signal<readonly string[]>([]);
  /** Se intentó grabar sin proveedor: el bloque lo señala. */
  protected readonly faltaProveedor = signal(false);

  protected readonly cargando = computed(() => this.preparada() === undefined);

  protected readonly subtitulo = computed(() => {
    const doc = this.documento();
    if (!doc) return '';
    return [doc.numero, doc.proveedor_razon_social, formatFechaCorta(doc.fecha_emision, '')]
      .filter(Boolean)
      .join(' · ');
  });

  protected readonly estadoProveedor = computed<EstadoProveedor | null>(() => {
    const p = this.preparada();
    if (!p) return null;
    if (p.documento.contacto != null) return 'existe';
    return p.errores.some((a) => AVISOS_PROVEEDOR_INCOMPLETO.has(a.codigo))
      ? 'incompleto'
      : 'se-creara';
  });

  protected readonly nitProveedor = computed(() => {
    const p = this.preparada()?.proveedor;
    if (!p) return '';
    return p.digito_verificacion
      ? `${p.numero_identificacion}-${p.digito_verificacion}`
      : p.numero_identificacion;
  });

  protected readonly cabecera = computed(() => {
    const doc = this.preparada()?.documento;
    if (!doc) return null;
    return {
      soporte: doc.soporte,
      fecha: formatFechaCorta(doc.fecha, ''),
      vence: formatFechaCorta(doc.fecha_vence, ''),
    };
  });

  /**
   * Cada aviso del encabezado junto al dato que afecta (`ZONA_AVISO`). Los de
   * línea llegan en su detalle y los pinta su fila.
   */
  protected readonly avisos = computed<AvisosPorZona>(() => {
    const p = this.preparada();
    const proveedor: Aviso[] = [];
    const cabecera: Aviso[] = [];
    const cuadre: Aviso[] = [];
    const otros: Aviso[] = [];
    for (const { codigo, mensaje, grave } of avisosOrdenados(p?.errores, p?.advertencias)) {
      const aviso: Aviso = { texto: mensaje, grave };
      switch (ZONA_AVISO[codigo]) {
        case 'en-su-lugar':
          break;
        case 'proveedor':
          proveedor.push(aviso);
          break;
        case 'cabecera':
          cabecera.push(aviso);
          break;
        case 'cuadre':
          cuadre.push(aviso);
          break;
        default:
          otros.push(aviso);
      }
    }
    return { proveedor, cabecera, cuadre, otros };
  });

  protected readonly lineas = computed<readonly LineaVista[]>(() => {
    const detalles = this.preparada()?.documento.detalles ?? [];
    return detalles.map((d, indice) => ({
      indice,
      numero: d.xml?.numero ?? String(indice + 1),
      descripcion: d.xml?.descripcion || d.detalle,
      codigo: d.xml?.codigo ?? '',
      cantidad: formatCantidad(d.cantidad),
      precio: formatCop(d.precio),
      subtotal: formatCop(d.xml?.subtotal),
      sinEquivalencia: d.item === null && !!d.xml?.codigo,
      avisos: avisosDeLinea(d),
    }));
  });

  /** Números de las líneas de ítem que aún no tienen ítem elegido. */
  private readonly lineasSinItem = computed(() => {
    const detalles = this.preparada()?.documento.detalles ?? [];
    const items = this.items();
    return this.lineas()
      .filter((l) => detalles[l.indice]?.tipo_registro === 'I' && !items[l.indice])
      .map((l) => l.numero);
  });

  protected readonly cuadre = computed(() => {
    const p = this.preparada();
    if (!p) return null;
    const total = toFiniteNumber(p.totales.total) ?? 0;
    const factura = toFiniteNumber(p.totales_xml.total) ?? 0;
    const diferencia = total - factura;
    return {
      subtotal: formatCop(p.totales.subtotal),
      descuento: formatCop(p.totales.descuento),
      tieneDescuento: (toFiniteNumber(p.totales.descuento) ?? 0) !== 0,
      impuesto: formatCop(p.totales.impuesto),
      total: formatCop(p.totales.total),
      factura: formatCop(p.totales_xml.total),
      cuadra: Math.abs(diferencia) < TOLERANCIA_CUADRE,
      diferencia: formatCop(Math.abs(diferencia)),
    };
  });

  /**
   * El estado en una línea, bajo el título: qué falta y qué hay que mirar.
   * `porRevisar` cuenta lo que el backend mandó en `errores` (salvo el ítem de
   * cada línea, que no es obligatorio) y la diferencia con la factura;
   * `primeraRevision` es adónde lleva el clic.
   */
  protected readonly estado = computed(() => {
    const p = this.preparada();
    if (!p) return null;
    const avisos = this.avisos();
    const graves = (lista: readonly Aviso[]) => lista.filter((a) => a.grave).length;
    const enLineas = this.lineas().reduce((n, linea) => n + graves(linea.avisos), 0);
    const cuadre = this.cuadre();
    const difiere = cuadre !== null && !cuadre.cuadra;
    const enProveedor = graves(avisos.proveedor);
    const enCabecera = graves(avisos.cabecera);
    const enCuadre = graves(avisos.cuadre) + (difiere ? 1 : 0);
    const primeraRevision = enProveedor
      ? ANCLA.proveedor
      : enCabecera
        ? ANCLA.cabecera
        : enLineas
          ? ANCLA.lineas
          : enCuadre
            ? ANCLA.cuadre
            : null;
    return {
      conItem: this.items().filter((item) => item !== null).length,
      lineas: p.documento.detalles.length,
      porRevisar: enProveedor + enCabecera + enLineas + enCuadre + graves(avisos.otros),
      primeraRevision,
    };
  });

  constructor() {
    // Cada vez que se abre, se prepara desde cero: la factura pudo cambiar.
    effect(() => {
      if (!this.visible()) return;
      const doc = this.documento();
      if (!doc) return;
      untracked(() => this.reiniciar(doc.id));
    });
  }

  protected setItem(indice: number, item: ItemOption | null): void {
    this.items.update((items) => items.map((actual, i) => (i === indice ? item : actual)));
  }

  /** Alta del proveedor con lo que trae el XML; creado, se vuelve a preparar. */
  protected crearProveedor(): void {
    const p = this.preparada();
    if (!p) return;
    const data: ContactoFormDialogData = {
      rol: 'proveedor',
      prefill: {
        tipo_persona: p.proveedor.tipo_persona,
        identificacion: p.proveedor.identificacion,
        numero_identificacion: p.proveedor.numero_identificacion,
        nombre_corto: p.proveedor.nombre_corto,
        direccion: p.proveedor.direccion,
        correo: p.proveedor.correo,
        telefono: p.proveedor.telefono,
      },
    };
    this.formModal
      .abrir<Contacto>(
        () =>
          import('@erp/features/general/masters/contacto/pages/contacto-form/contacto-form.component').then(
            (m) => m.ContactoFormComponent,
          ),
        { data, width: 'min(80rem, 95vw)' },
      )
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.faltaProveedor.set(false);
        // Con el contacto creado, el backend ya resuelve equivalencias y plazo.
        this.preparar(p.recepcion.id, true);
      });
  }

  protected crearItem(indice: number): void {
    this.formModal
      .abrir<Item>(() =>
        import('@erp/features/general/masters/item/pages/item-form/item-form.component').then(
          (m) => m.ItemFormComponent,
        ),
      )
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((creado) =>
        this.setItem(
          indice,
          toItemOption({
            id: creado.id,
            codigo: creado.codigo ?? undefined,
            nombre: creado.nombre,
            precio: creado.precio,
          }),
        ),
      );
  }

  /**
   * Graba la compra con la propuesta corregida. Sin `contacto`, el backend crea
   * el proveedor con los datos del XML; solo si al XML le falta algo se señala
   * el bloque y el foco va a «Crear proveedor». Cada línea de ítem necesita su
   * ítem: si falta alguno, se dice cuáles antes de enviar. Cualquier status se muestra
   * en el modal (la petición va sin toast del interceptor).
   */
  protected registrar(): void {
    const p = this.preparada();
    const doc = this.documento();
    if (!p || !doc || this.guardando()) return;
    if (this.estadoProveedor() === 'incompleto') {
      this.faltaProveedor.set(true);
      this.document.querySelector<HTMLElement>(`#${CREAR_PROVEEDOR_ID} button`)?.focus();
      return;
    }
    // El backend no graba líneas de ítem sin ítem: se dice aquí, con sus números.
    const sinItem = this.lineasSinItem();
    if (sinItem.length > 0) {
      const r = this.t().entities.documentoRecibido.registrarCompra;
      this.errorGuardar.set([r.lineasSinItem.replace('{lineas}', sinItem.join(', '))]);
      this.irA(ANCLA.lineas);
      return;
    }
    this.guardando.set(true);
    this.errorGuardar.set([]);
    this.service
      .crearCompra({ id: doc.id, documento: this.propuestaCorregida(p.documento) })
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
          this.errorGuardar.set(parseRedEDocError(err, r.fallo).mensajes);
        },
      });
  }

  /** Lleva la vista a una sección del modal (estado de arriba, resumen del pie). */
  protected irA(id: string | null): void {
    if (!id) return;
    this.document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  protected cerrar(): void {
    if (this.guardando()) return;
    this.visible.set(false);
  }

  private reiniciar(id: string): void {
    this.items.set([]);
    this.almacen.set(null);
    this.errorGuardar.set([]);
    this.faltaProveedor.set(false);
    this.preparar(id, false);
  }

  /**
   * Pide la propuesta. Al volver a prepararla (tras crear el proveedor) se
   * conservan los ítems ya elegidos; los demás toman la equivalencia que el
   * backend haya encontrado.
   */
  private preparar(id: string, conservar: boolean): void {
    this.preparada.set(undefined);
    this.errorCarga.set(null);
    this.service
      .prepararCompra(id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (preparada) => {
          const anteriores = conservar ? this.items() : [];
          this.items.set(
            preparada.documento.detalles.map(
              (d, i) => anteriores[i] ?? (d.item !== null ? this.itemPorId(d.item) : null),
            ),
          );
          this.preparada.set(preparada);
        },
        error: (err: unknown) => {
          const r = this.t().entities.documentoRecibido.registrarCompra;
          this.errorCarga.set(parseRedEDocError(err, r.falloPreparar).mensajes.join(' '));
          this.preparada.set(null);
        },
      });
  }

  /**
   * El ítem que el backend resolvió por equivalencia llega solo con su id: se
   * muestra con él hasta que `documento-preparar/` traiga el nombre.
   */
  private itemPorId(id: number): ItemOption {
    const etiqueta = this.t().entities.documentoRecibido.registrarCompra.itemPorId;
    return { id, nombre: etiqueta.replace('{id}', String(id)), precio: 0 };
  }

  /** La propuesta con lo que eligió la persona: ítem por línea y almacén en todo. */
  private propuestaCorregida(propuesta: CompraPropuesta): CompraPropuesta {
    const almacen = this.almacen()?.id ?? propuesta.almacen;
    const items = this.items();
    return {
      ...propuesta,
      almacen,
      // Los `errores`/`advertencias` de cada línea viajan tal cual: el backend los ignora.
      detalles: propuesta.detalles.map((detalle, i) => ({
        ...detalle,
        item: items[i]?.id ?? null,
        almacen: almacen ?? detalle.almacen,
      })),
    };
  }
}
