import { Injectable, computed, inject, type Signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { catchError, distinctUntilChanged, map, of, startWith, switchMap } from 'rxjs';
import { BaseHttpService, TenantService } from '@reddoc/core';

export const PERMISOS_USUARIO_ENDPOINT = '/general/seguridad-permiso/usuario/';

/** Informe, tarjeta, utilidad o proceso permitido (`GenSeguridadPermiso`). */
export interface PermisoUsuario {
  readonly permiso_id: number;
  /** App del backend: `general`, `cartera`, `contabilidad`… */
  readonly app: string;
  /** `T` tarjeta; el resto (informes, utilidades, procesos) todavía no se lee. */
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

/** Tarjetas permitidas del tenant activo: `'todas'` o el set de `app:codigo`. */
type Tarjetas = 'todas' | ReadonlySet<string>;

interface Cargado {
  readonly slug: string;
  readonly tarjetas: Tarjetas;
}

const clave = ({ app, codigo }: Tarjeta): string => `${app}:${codigo}`;

/**
 * Permisos propios del usuario en el tenant activo: hoy, las **tarjetas** de los
 * inicios (`GenSeguridadPermiso` tipo `T`). Cada tarjeta del backend exige la
 * suya y responde 403 sin ella; preguntar antes evita pedir lo que va a rebotar.
 *
 * Se pide una vez por tenant y se vuelve a pedir al cambiar de tenant. Si la
 * consulta falla, el interceptor ya avisó y se muestran todas: el backend sigue
 * decidiendo, y esconder los inicios por un error de red sería peor.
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
          map((res): Cargado => ({ slug, tarjetas: tarjetasDe(res) })),
          catchError(() => of<Cargado>({ slug, tarjetas: 'todas' })),
          // Al cambiar de tenant no vale lo del anterior: vuelve a "no sé".
          startWith(null),
        );
      }),
    ),
    { initialValue: null },
  );

  /**
   * ¿Puede ver la tarjeta? `null` mientras no se sabe: quien la pinta no
   * muestra nada todavía, ni la tarjeta ni el aviso de que no hay.
   */
  puedeVerTarjeta(tarjeta: Tarjeta): Signal<boolean | null> {
    return computed(() => {
      const cargado = this.cargado();
      if (!cargado || cargado.slug !== this.tenant.currentSlug()) return null;
      return cargado.tarjetas === 'todas' || cargado.tarjetas.has(clave(tarjeta));
    });
  }
}

function tarjetasDe(res: PermisosUsuario): Tarjetas {
  if (res.todo) return 'todas';
  return new Set(res.permisos.filter((p) => p.tipo === 'T').map(clave));
}
