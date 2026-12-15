import { Injectable, computed, inject, type Signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import {
  catchError,
  distinctUntilChanged,
  filter,
  map,
  of,
  startWith,
  switchMap,
  take,
  type Observable,
} from 'rxjs';
import { BaseHttpService, TenantService } from '@reddoc/core';

export const PERMISOS_USUARIO_ENDPOINT = '/general/seguridad-permiso/usuario/';

/** Informe, tarjeta, utilidad o proceso permitido (`GenSeguridadPermiso`). */
export interface PermisoUsuario {
  readonly permiso_id: number;
  /** App del backend: `general`, `cartera`, `contabilidad`… */
  readonly app: string;
  /** `T` tarjeta, `I` informe y `P` proceso; utilidades y funciones todavía no se leen. */
  readonly tipo: string;
  readonly codigo: string;
}

/**
 * Respuesta de `GET general/seguridad-permiso/usuario/`: lo que puede hacer quien
 * consulta en el contenedor activo, sumados sus permisos y los de sus grupos.
 * `modelos` también llega, pero acá solo se leen los `permisos`.
 */
export interface PermisosUsuario {
  /** Propietario, administrador o soporte: todo el catálogo. */
  readonly todo: boolean;
  readonly permisos: readonly PermisoUsuario[];
}

/** Una tarjeta del catálogo del backend (`GenSeguridadPermiso` tipo `T`). */
export interface Tarjeta {
  readonly app: string;
  readonly codigo: string;
}

/**
 * Tarjetas de los inicios, espejo de `general/catalogos/23_seguridad_permiso.json`
 * del backend. Cada endpoint `<app>/tarjeta/<codigo>/` exige la suya.
 */
export const TARJETA = {
  resumenNegocio: { app: 'general', codigo: 'resumen_negocio' },
  estadoResultados: { app: 'contabilidad', codigo: 'estado_resultados' },
  pendienteContabilizar: { app: 'contabilidad', codigo: 'pendiente_contabilizar' },
  contrato: { app: 'humano', codigo: 'contrato' },
  venta: { app: 'venta', codigo: 'resumen' },
  compra: { app: 'compra', codigo: 'resumen' },
  cartera: { app: 'cartera', codigo: 'resumen' },
  tesoreria: { app: 'tesoreria', codigo: 'resumen' },
} as const satisfies Record<string, Tarjeta>;

/**
 * Permiso del catálogo que abre una pantalla: un informe (`I`) o un proceso (`P`)
 * de `GenSeguridadPermiso`.
 */
export interface PermisoPantalla {
  readonly tipo: 'I' | 'P';
  readonly app: string;
  readonly codigo: string;
}

/**
 * Procesos con pantalla propia, espejo del mismo catálogo. Cada
 * `<app>/proceso/<codigo>/` exige el suyo.
 */
export const PROCESO = {
  regenerarAfectadoVenta: { tipo: 'P', app: 'venta', codigo: 'regenerar_afectado' },
  regenerarAfectadoCompra: { tipo: 'P', app: 'compra', codigo: 'regenerar_afectado' },
  validarCartera: { tipo: 'P', app: 'cartera', codigo: 'validar_cartera' },
  validarTesoreria: { tipo: 'P', app: 'tesoreria', codigo: 'validar_cartera' },
  validarDepreciacion: { tipo: 'P', app: 'contabilidad', codigo: 'depreciacion_validar' },
  validarCreditos: { tipo: 'P', app: 'humano', codigo: 'validar_creditos' },
} as const satisfies Record<string, PermisoPantalla>;

/**
 * Informes que no consultan al entrar (esperan a que se generen). Cada
 * `<app>/informe/<codigo>/` exige el suyo. Los que listan al entrar no van acá:
 * su propio 403 ya bloquea la pantalla (`pageContent`).
 */
export const INFORME = {
  cobrarCorte: { tipo: 'I', app: 'cartera', codigo: 'cobrar_corte' },
  pagarCorte: { tipo: 'I', app: 'tesoreria', codigo: 'pagar_corte' },
  balancePrueba: { tipo: 'I', app: 'contabilidad', codigo: 'balance_prueba' },
  balancePruebaContacto: { tipo: 'I', app: 'contabilidad', codigo: 'balance_prueba_contacto' },
  auxiliarCuenta: { tipo: 'I', app: 'contabilidad', codigo: 'auxiliar_cuenta' },
  auxiliarContacto: { tipo: 'I', app: 'contabilidad', codigo: 'auxiliar_contacto' },
  auxiliarGeneral: { tipo: 'I', app: 'contabilidad', codigo: 'auxiliar_general' },
  bases: { tipo: 'I', app: 'contabilidad', codigo: 'bases' },
  certificadoRetencion: { tipo: 'I', app: 'contabilidad', codigo: 'certificado_retencion' },
  estadoResultados: { tipo: 'I', app: 'contabilidad', codigo: 'estado_resultados' },
  estadoSituacionFinanciera: {
    tipo: 'I',
    app: 'contabilidad',
    codigo: 'estado_situacion_financiera',
  },
} as const satisfies Record<string, PermisoPantalla>;

/** Permisos del tenant activo: `'todos'` o el set de `tipo:app:codigo`. */
type Permitidos = 'todos' | ReadonlySet<string>;

interface Cargado {
  readonly slug: string;
  readonly permitidos: Permitidos;
}

const clave = (tipo: string, app: string, codigo: string): string => `${tipo}:${app}:${codigo}`;

const permite = (permitidos: Permitidos, tipo: string, { app, codigo }: Tarjeta) =>
  permitidos === 'todos' || permitidos.has(clave(tipo, app, codigo));

/**
 * Permisos propios del usuario en el tenant activo: las **tarjetas** de los
 * inicios, los **informes** y los **procesos** (`GenSeguridadPermiso` tipos `T`,
 * `I` y `P`). El backend
 * exige el suyo a cada uno y responde 403 sin él; preguntar antes evita ofrecer
 * lo que va a rebotar.
 *
 * Se pide una vez por tenant y se vuelve a pedir al cambiar de tenant. Si la
 * consulta falla, el interceptor ya avisó y se permite todo: el backend sigue
 * decidiendo, y esconder pantallas por un error de red sería peor.
 *
 * Como el resto de la capa de permisos, esto es UX, no seguridad.
 */
@Injectable({ providedIn: 'root' })
export class PermisosUsuarioService extends BaseHttpService {
  private readonly tenant = inject(TenantService);

  private readonly cargado = toSignal(
    toObservable(this.tenant.currentSlug).pipe(
      distinctUntilChanged(),
      switchMap((slug) => {
        if (!slug) return of(null);
        return this.get<PermisosUsuario>(PERMISOS_USUARIO_ENDPOINT).pipe(
          map((res): Cargado => ({ slug, permitidos: permitidosDe(res) })),
          catchError(() => of<Cargado>({ slug, permitidos: 'todos' })),
          // Al cambiar de tenant no vale lo del anterior: vuelve a "no sé".
          startWith(null),
        );
      }),
    ),
    { initialValue: null },
  );

  private readonly cargado$ = toObservable(this.cargado);

  /**
   * ¿Puede ver la tarjeta? `null` mientras no se sabe: quien la pinta no
   * muestra nada todavía, ni la tarjeta ni el aviso de que no hay.
   */
  puedeVerTarjeta(tarjeta: Tarjeta): Signal<boolean | null> {
    return computed(() => {
      const cargado = this.cargado();
      if (!cargado || cargado.slug !== this.tenant.currentSlug()) return null;
      return permite(cargado.permitidos, 'T', tarjeta);
    });
  }

  /**
   * ¿Puede entrar a la pantalla? Emite una vez, cuando ya se sabe: lo usa el
   * guard de su ruta.
   */
  puedeAbrir(permiso: PermisoPantalla): Observable<boolean> {
    return this.cargado$.pipe(
      filter((c): c is Cargado => c !== null && c.slug === this.tenant.currentSlug()),
      take(1),
      map((c) => permite(c.permitidos, permiso.tipo, permiso)),
    );
  }
}

function permitidosDe(res: PermisosUsuario): Permitidos {
  if (res.todo) return 'todos';
  return new Set(res.permisos.map((p) => clave(p.tipo, p.app, p.codigo)));
}
