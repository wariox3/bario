import type { ColumnDef, FilterCondition, FilterField, SortSpec } from '../data-list';
import type { DocumentoListRowBase } from './documento.types';
import type { ModoLotes } from './lote/lote.model';

/**
 * Tipo discriminador de entidades del framework.
 *
 * En v2.0 el framework configuracional aplica únicamente a **documentos
 * transaccionales** sobre el endpoint genérico. Los masters administrativos
 * viven como features directos fuera de este tipo (ver docs/architecture).
 *
 * El campo se mantiene como discriminador (con una sola variante hoy) para
 * dejar abierta la extensión futura sin breaking changes.
 */
export type EntityKind = 'document';

/**
 * Efecto del documento sobre el inventario.
 * - `inflow`:  aumenta stock (compra, devolución de venta).
 * - `outflow`: disminuye stock (venta, devolución de compra).
 *
 * Los documentos que no mueven inventario (recaudos y demás movimientos
 * puramente contables) omiten el campo — ver `DocumentEntityConfig`.
 */
export type InventoryEffect = 'inflow' | 'outflow';

/**
 * Capacidades visibles en la UI del documento.
 * Cada flag declara lo que la entidad SOPORTA técnicamente; la visibilidad
 * final también depende de los permisos del usuario.
 */
export interface DocumentCapabilities {
  readonly canCreate: boolean;
  readonly canEdit: boolean;
  readonly canView: boolean;
  readonly canDelete: boolean;
  readonly canSelectRows: boolean;
  readonly canExportExcel: boolean;
  readonly canExportZip: boolean;
  readonly canGenerate: boolean;
  /**
   * El `id` de la fila del listado abre la **afectación del documento**: el
   * documento, su documento de referencia y las líneas de otros documentos que
   * lo afectan (`DocumentoAfectacionModalComponent` del ERP).
   * Opcional y `false` por defecto: se enciende documento por documento.
   */
  readonly canViewAfectacion?: boolean;
  /**
   * "Importar" en el dropdown "Acciones" del listado: carga documentos del tipo
   * desde un Excel (`POST <endpoint>/importar/`). Opcional y `false` por defecto.
   */
  readonly canImportExcel?: boolean;
  /**
   * "Corregir" en el dropdown "Opciones" de la ficha: arregla un documento
   * aprobado sin desaprobarlo —la sede y los datos contables de sus líneas—.
   * Opcional y `false` por defecto: inventario, procesos generados y
   * plantillas no lo ofrecen.
   */
  readonly canCorregir?: boolean;
  /**
   * Suma la fecha del documento a lo que "Corregir" deja cambiar. Opcional y
   * `false` por defecto. No va en un documento electrónico: su fecha viaja a la
   * DIAN y la corrige el "Corregir" del dropdown "Electrónico".
   */
  readonly canCorregirFecha?: boolean;
  /**
   * "Anular" en el dropdown "Acciones" de la ficha: cierra para siempre un
   * documento aprobado (`POST <endpoint>/anular/`). Opcional y `false` por
   * defecto: lo ofrecen los mismos documentos que en el ERP anterior; notas de
   * venta, pedidos, plantillas recurrentes y procesos de humano no.
   */
  readonly canAnular?: boolean;
}

/**
 * Un documento **electrónico** —se emite a la DIAN—. Lo lee el dropdown
 * "Electrónico" de la ficha, que con esto corrige la cabecera que viaja a la
 * DIAN (número, resolución y fechas).
 */
export interface DocumentElectronicoConfig {
  /**
   * Params del `seleccionar` de resoluciones del documento, p. ej.
   * `{ venta: 'True' }`. El filtro de activas lo suma quien consulta.
   */
  readonly resolucionParams: Readonly<Record<string, string>>;
}

/**
 * Datos mínimos que recibe `canEditRow`: el id y las banderas de estado base,
 * presentes tanto en la fila de lista (`DocumentoListRowBase`) como en la
 * lectura de detalle (`DocumentoReadBase`). Una regla que necesite más campos
 * debe exponerlos antes en el read-model del backend, para que las 3 capas
 * (lista, detalle, ruta de edición) puedan evaluar la misma política por igual.
 */
export type EditableRowContext = Pick<DocumentoListRowBase, 'id' | 'estado_aprobado'>;

/**
 * Rutas relativas al módulo.
 * El framework las prefija con el path del módulo en runtime.
 *
 * Ej: `list: 'documento/factura-compra/list'` en módulo `compra` resuelve
 * a `/t/<slug>/compra/documento/factura-compra/list`.
 */
export interface EntityRoutes {
  readonly list: string;
  readonly new: string;
  readonly edit: string;
  readonly detail: string;
}

/**
 * Configuración de un documento transaccional.
 *
 * Vive sobre el endpoint genérico del backend y se discrimina por
 * `documentTypeId`. Toda la información que el `BaseDocumentListComponent`,
 * el form y el detalle necesitan vive aquí.
 */
export interface DocumentEntityConfig {
  readonly kind: 'document';
  /** Identificador estable en URLs (kebab-case). Ej: `'factura-compra'`. */
  readonly id: string;
  /** Clave i18n del nombre visible. */
  readonly displayNameKey: string;
  /** Endpoint REST. Para documentos típicamente `'/api/documento'`. */
  readonly endpoint: string;
  /** Discriminador para el backend genérico. Único across todo el ERP. */
  readonly documentTypeId: number;
  /**
   * Clase de documento (`documento_clase_id`) que agrupa varios tipos. Si se
   * declara, el listado filtra por la clase en vez de por `documentTypeId`, así
   * una misma vista muestra toda la familia (la nómina junto a primas, cesantías
   * y liquidaciones). El resto del framework sigue usando `documentTypeId`.
   */
  readonly documentClassId?: number;
  /**
   * Efecto sobre el inventario. Metadata para forms/inventario — la lista no la
   * usa. Se omite en los documentos que no mueven stock (p. ej. el pago, que es
   * un recaudo: sus líneas son movimientos contables, no ítems).
   */
  readonly inventoryEffect?: InventoryEffect;
  /**
   * Cómo capturan lotes sus líneas, para los ítems que `maneja_lote`. Se declara
   * **solo** en los documentos cuyas líneas mueven inventario o remisión en el
   * backend (`operacion_inventario`/`operacion_remision` ≠ 0): en los demás,
   * mandar lotes da 400. No se deriva de `inventoryEffect`, que es metadata y
   * también lo declaran documentos que no mueven stock (nota débito, pedidos…).
   * Se omite ⇒ las líneas no llevan lotes.
   */
  readonly lotes?: ModoLotes;
  /**
   * El documento **se cobra en el acto**: lleva pagos (cuenta de banco + monto).
   * Lo leen las páginas que comparten documentos con y sin pagos (la familia de
   * notas de venta: la nota crédito los tiene, la débito no) para mostrar la
   * pestaña, el resumen de pagos y enviarlos en el payload. Se omite ⇒ sin pagos.
   */
  readonly hasPagos?: boolean;
  /**
   * El form ofrece **cargar las líneas del documento referencia** (botón junto al
   * select de referencia): reemplaza las líneas por las de la factura. Lo lee la
   * familia de notas de venta: la nota crédito arranca igual a la factura que
   * devuelve; la débito agrega cobros nuevos y no lo necesita. Se omite ⇒ sin botón.
   */
  readonly cargaLineasReferencia?: boolean;
  /**
   * Con `cargaLineasReferencia`, el botón también trae los **pagos** del documento
   * referencia, recortados al total de las líneas cargadas. Lo declaran los
   * documentos POS (nota de ajuste y devolución): el cajero devuelve por el mismo
   * medio con que cobró. La nota crédito no: abona a cartera y la plata es de la
   * factura. Se omite ⇒ solo líneas.
   */
  readonly cargaPagosReferencia?: boolean;
  /**
   * La cabecera lleva **almacén general**, el que heredan las líneas nuevas. Lo
   * leen las páginas que comparten documentos con y sin él (la familia de notas
   * de venta: la nota crédito lo tiene, la débito no, como en el ERP anterior).
   * La columna de almacén por línea no depende de esto. Se omite ⇒ sin campo.
   */
  readonly almacenGeneral?: boolean;
  /**
   * La cabecera se pide a `GET <endpoint>/<id>/detalle/` en vez de
   * `<endpoint>/<id>/`: mismo documento más `documento_impuestos`, los impuestos
   * de todas las líneas agrupados por el backend. Lo aplica el gateway en
   * `getById`, así que lo heredan la ficha, el form y el resolver de edición.
   * Se omite ⇒ el GET de siempre.
   */
  readonly cabeceraConImpuestos?: boolean;
  /**
   * La cabecera lleva **concepto de corrección** (el motivo DIAN de la nota). Es la
   * `documento_clase_id` con que se filtra el `seleccionar` de conceptos: cada clase
   * de nota tiene los suyos. Se omite ⇒ sin campo.
   */
  readonly conceptoCorreccionClaseId?: number;
  /**
   * Qué documento referencia la nota, para la familia de notas de venta. Se omite
   * ⇒ factura de venta (clase 100), opcional y de cualquier estado electrónico,
   * como la nota crédito y la débito.
   *
   * - `documentoClaseId`: clase con que se filtra `seleccionar-referencia/`.
   * - `requerida`: la nota no se guarda sin referencia (la de ajuste POS: el
   *   backend responde 400 sin ella).
   * - `documentoTipoId`: acota además a un tipo de la clase. Separa la POS
   *   electrónica (24) de la POS sin envío (27), que comparten la clase 105.
   */
  readonly referencia?: {
    readonly documentoClaseId: number;
    readonly requerida?: boolean;
    readonly documentoTipoId?: number;
  };
  /**
   * Versión del schema. Se usa como sufijo en la clave de localStorage
   * para invalidar filtros guardados cuando el shape cambia.
   */
  readonly schemaVersion: number;
  readonly columns: readonly ColumnDef[];
  readonly filters: readonly FilterField[];
  /**
   * Orden por defecto que el gateway aplica cuando el usuario no ha ordenado.
   * Invisible en la UI (no marca columna); el orden del usuario lo reemplaza.
   * Ej: `[{ field: 'id', direction: 'desc' }]`.
   */
  readonly defaultSort?: readonly SortSpec[];
  /**
   * Filtros implícitos que el gateway inyecta siempre, invisibles al usuario y
   * no editables desde la UI (se combinan con AND junto a los del usuario).
   * Mismo rol que `documento_tipo_id`, pero declarado por el documento.
   * Ej: `[{ field: 'venta', operator: 'eq', value: true }]`.
   */
  readonly defaultFilters?: readonly FilterCondition[];
  /**
   * `formato_excel` que el gateway suma al body de `<endpoint>/excel/`: el
   * backend arma un Excel distinto por formato. Sin él sale el genérico.
   * Ej: `100`, las columnas de venta POS.
   */
  readonly formatoExcel?: number;
  readonly routes: EntityRoutes;
  readonly capabilities: DocumentCapabilities;
  /**
   * Política de editabilidad por documento: decide si una fila/cabecera concreta
   * puede editarse AHORA según su estado de negocio. Es ortogonal a
   * `capabilities.canEdit`, que declara si el documento soporta edición en
   * absoluto. Es la fuente ÚNICA consumida por las 3 capas: la acción "editar"
   * de la lista (`visibleFor`), el botón "editar" del detalle (`[disabled]`) y
   * el resolver de la ruta `editar/:id` (bloqueo por URL directa).
   *
   * Si se omite → siempre editable (cuando `capabilities.canEdit` es true).
   * Aislar la regla aquí permite que evolucione (de un estado a varios) tocando
   * solo este archivo, sin alterar el mecanismo genérico de cada capa.
   *
   * Ej: `canEditRow: (row) => !row.estado_aprobado`.
   */
  readonly canEditRow?: (row: EditableRowContext) => boolean;
  /**
   * Ids de strategies que el documento expone como acciones extras.
   * Cada id debe corresponder a un `EntityActionStrategy` registrado.
   */
  readonly extraActionIds?: readonly string[];
  /** Solo en los documentos que se emiten a la DIAN. */
  readonly electronico?: DocumentElectronicoConfig;
}

/**
 * Alias del único tipo de entidad del framework en v2.0.
 * Se conserva el nombre `EntityConfig` para no romper imports existentes;
 * el discriminador `kind` queda como hook de extensión futura.
 */
export type EntityConfig = DocumentEntityConfig;
