/**
 * Menú del sidebar del POS.
 *
 * Misma estructura visual que el sidebar del ERP: ítems sueltos con ícono
 * (Vender, Configuración) y acordeones (Funciones, Documentos, Administración)
 * cuyas hojas van sin ícono y con sangría. Como en el ERP, solo un acordeón está abierto a
 * la vez y se abre solo el que contiene la ruta actual.
 *
 * A diferencia del ERP no hay módulos ni grupos dentro del acordeón: el POS es
 * mono-módulo y su menú es corto.
 *
 * `path` es relativo al tenant; el `WorkspaceLayout` le prepende `/t/<slug>/`.
 */

/** Pantallas navegables del POS; cada una tiene su etiqueta en `layout.nav`. */
export type PosNavKey =
  | 'vender'
  | 'caja'
  | 'turno'
  | 'configuracion'
  | 'facturaPosElectronica'
  | 'facturaPos'
  | 'notaAjustePos'
  | 'devolucionPos';

/** Acordeones del sidebar; cada uno tiene su título en `layout.secciones`. */
export type PosSeccionKey = 'funciones' | 'documentos' | 'administracion';

/** Enlace de primer nivel, con ícono. */
export interface PosNavItem {
  readonly kind: 'item';
  /** Clave del bloque `layout.nav` del diccionario. */
  readonly labelKey: PosNavKey;
  /** Clase PrimeIcon, p. ej. `'pi pi-shopping-cart'`. */
  readonly iconClass: string;
  readonly path: string;
}

/** Enlace dentro de un acordeón: sin ícono, como las hojas del ERP. */
export interface PosNavHoja {
  /** Clave del bloque `layout.nav` del diccionario. */
  readonly labelKey: PosNavKey;
  readonly path: string;
}

export interface PosNavAcordeon {
  readonly kind: 'accordion';
  /** Clave del bloque `layout.secciones`; también identifica el acordeón abierto. */
  readonly labelKey: PosSeccionKey;
  readonly iconClass: string;
  readonly items: readonly PosNavHoja[];
}

export type PosNavEntrada = PosNavItem | PosNavAcordeon;

export const WORKSPACE_MENU: readonly PosNavEntrada[] = [
  { kind: 'item', labelKey: 'vender', iconClass: 'pi pi-shopping-cart', path: 'vender' },
  {
    kind: 'accordion',
    labelKey: 'funciones',
    iconClass: 'pi pi-bolt',
    items: [{ labelKey: 'turno', path: 'turno' }],
  },
  {
    kind: 'accordion',
    labelKey: 'documentos',
    iconClass: 'pi pi-file',
    items: [
      { labelKey: 'facturaPosElectronica', path: 'documentos/factura-pos-electronica' },
      { labelKey: 'facturaPos', path: 'documentos/factura-pos' },
      { labelKey: 'notaAjustePos', path: 'documentos/nota-ajuste-pos' },
      { labelKey: 'devolucionPos', path: 'documentos/devolucion-pos' },
    ],
  },
  {
    kind: 'accordion',
    labelKey: 'administracion',
    iconClass: 'pi pi-folder',
    items: [{ labelKey: 'caja', path: 'caja' }],
  },
  { kind: 'item', labelKey: 'configuracion', iconClass: 'pi pi-cog', path: 'configuracion' },
];
