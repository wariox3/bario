import type { Route } from '@angular/router';
import {
  INFORME,
  MODELO,
  PROCESO,
  withPermisoSeguridad,
  withPermission,
} from '@erp/core/permissions';
import { rutaContactos } from '../masters-compartidos.routes';
import { erpModuleResolver, moduleIndexRoute } from '@erp/core/erp-modules';
import { activeModuleResolver } from '@erp/core/module-config';
import { CONTABILIDAD_MODULE } from './contabilidad.module-descriptor';

/**
 * Rutas del módulo Contabilidad.
 *
 * Encadena dos resolvers ortogonales en la ruta raíz:
 *  - `erpModuleResolver('contabilidad')`: registra el módulo activo en
 *    `ActiveModuleStore` para que el topbar y el sidebar se sincronicen.
 *  - `activeModuleResolver('contabilidad')`: carga `CONTABILIDAD_CONFIG` desde el
 *    registry y lo deja en `ModuleNavigationStore`, para que
 *    `activeDocumentResolver(...)` resuelva sus documentos dentro de
 *    `documentos/<doc>/<doc>.routes.ts`.
 */
export const CONTABILIDAD_ROUTES: Route[] = [
  {
    path: '',
    resolve: {
      _navModule: erpModuleResolver('contabilidad'),
      _docModule: activeModuleResolver('contabilidad'),
    },
    children: [
      moduleIndexRoute(CONTABILIDAD_MODULE),
      {
        // Inicio del módulo: el estado de resultados en cascada.
        path: 'inicio',
        loadComponent: () =>
          import('./inicio/contabilidad-inicio.component').then(
            (m) => m.ContabilidadInicioComponent,
          ),
      },
      {
        path: 'asiento',
        loadChildren: () =>
          import('./documentos/asiento/asiento.routes').then((m) => m.ASIENTO_ROUTES),
      },
      {
        path: 'depreciacion',
        loadChildren: () =>
          import('./documentos/depreciacion/depreciacion.routes').then(
            (m) => m.DEPRECIACION_ROUTES,
          ),
      },
      {
        path: 'cierre',
        loadChildren: () =>
          import('./documentos/cierre/cierre.routes').then((m) => m.CIERRE_ROUTES),
      },
      ...withPermission(MODELO.contabilidad.conciliacion, {
        path: 'conciliacion',
        loadChildren: () =>
          import('./masters/conciliacion/conciliacion.routes').then((m) => m.CONCILIACION_ROUTES),
      }),
      {
        // Vivía en Utilidades; el redirect conserva los enlaces guardados.
        path: 'utilidades/conciliacion',
        pathMatch: 'full',
        redirectTo: 'conciliacion',
      },
      // Al entrar solo pide el selector de periodos, abierto a cualquier miembro:
      // sin guard, el 403 recién saldría al analizar (que exige crear periodos).
      ...withPermisoSeguridad(
        { modelo: MODELO.contabilidad.periodo, accion: 'crear' },
        {
          path: 'utilidades/inconsistencias',
          loadChildren: () =>
            import('./utilidades/inconsistencias/inconsistencias.routes').then(
              (m) => m.INCONSISTENCIAS_ROUTES,
            ),
        },
      ),
      {
        path: 'utilidades/contabilizar',
        loadChildren: () =>
          import('./utilidades/contabilizar/contabilizar.routes').then(
            (m) => m.CONTABILIZAR_ROUTES,
          ),
      },
      {
        // Movimientos de saldo inicial, con su importación.
        path: 'utilidades/movimientos',
        loadChildren: () =>
          import('./utilidades/movimiento/movimiento.routes').then(
            (m) => m.MOVIMIENTO_UTILIDAD_ROUTES,
          ),
      },
      ...withPermisoSeguridad(PROCESO.validarDepreciacion, {
        path: 'proceso/validar-depreciacion',
        loadChildren: () =>
          import('./procesos/validar-depreciacion/validar-depreciacion.routes').then(
            (m) => m.VALIDAR_DEPRECIACION_ROUTES,
          ),
      }),
      {
        path: 'informes/movimientos',
        loadChildren: () =>
          import('./informes/movimiento/movimiento.routes').then((m) => m.MOVIMIENTO_ROUTES),
      },
      {
        // La consulta vivía en `movimientos` cuando el sidebar tenía su propia
        // sección. Se mantiene el redirect para no romper enlaces guardados.
        path: 'movimientos',
        pathMatch: 'full',
        redirectTo: 'informes/movimientos',
      },
      ...withPermisoSeguridad(INFORME.balancePrueba, {
        path: 'informes/balance-prueba',
        loadChildren: () =>
          import('./informes/balance-prueba/balance-prueba.routes').then(
            (m) => m.BALANCE_PRUEBA_ROUTES,
          ),
      }),
      ...withPermisoSeguridad(INFORME.balancePruebaContacto, {
        path: 'informes/balance-prueba-contacto',
        loadChildren: () =>
          import('./informes/balance-prueba-contacto/balance-prueba-contacto.routes').then(
            (m) => m.BALANCE_PRUEBA_CONTACTO_ROUTES,
          ),
      }),
      ...withPermisoSeguridad(INFORME.estadoSituacionFinanciera, {
        path: 'informes/estado-situacion-financiera',
        loadChildren: () =>
          import('./informes/estado-situacion-financiera/estado-situacion-financiera.routes').then(
            (m) => m.ESTADO_SITUACION_FINANCIERA_ROUTES,
          ),
      }),
      ...withPermisoSeguridad(INFORME.estadoResultados, {
        path: 'informes/estado-resultados',
        loadChildren: () =>
          import('./informes/estado-resultados/estado-resultados.routes').then(
            (m) => m.ESTADO_RESULTADOS_ROUTES,
          ),
      }),
      ...withPermisoSeguridad(INFORME.certificadoRetencion, {
        path: 'informes/certificado-retencion',
        loadChildren: () =>
          import('./informes/certificado-retencion/certificado-retencion.routes').then(
            (m) => m.CERTIFICADO_RETENCION_ROUTES,
          ),
      }),
      ...withPermisoSeguridad(INFORME.bases, {
        path: 'informes/base',
        loadChildren: () =>
          import('./informes/base/base.routes').then((m) => m.INFORME_BASE_ROUTES),
      }),
      ...withPermisoSeguridad(INFORME.auxiliarContacto, {
        path: 'informes/auxiliar-contacto',
        loadChildren: () =>
          import('./informes/auxiliar-contacto/auxiliar-contacto.routes').then(
            (m) => m.AUXILIAR_CONTACTO_ROUTES,
          ),
      }),
      ...withPermisoSeguridad(INFORME.auxiliarGeneral, {
        path: 'informes/auxiliar-general',
        loadChildren: () =>
          import('./informes/auxiliar-general/auxiliar-general.routes').then(
            (m) => m.AUXILIAR_GENERAL_ROUTES,
          ),
      }),
      ...withPermisoSeguridad(INFORME.auxiliarCuenta, {
        path: 'informes/auxiliar-cuenta',
        loadChildren: () =>
          import('./informes/auxiliar-cuenta/auxiliar-cuenta.routes').then(
            (m) => m.AUXILIAR_CUENTA_ROUTES,
          ),
      }),
      // Master compartido: los informes contables se abren por tercero, así que
      // conviene tenerlo a mano sin cambiar de módulo.
      ...rutaContactos(),
      ...withPermission(MODELO.contabilidad.centroCosto, {
        path: 'centros-costo',
        loadChildren: () =>
          import('./masters/centro-costo/centro-costo.routes').then((m) => m.CENTRO_COSTO_ROUTES),
      }),
      ...withPermission(MODELO.contabilidad.cuenta, {
        path: 'cuentas',
        loadChildren: () => import('./masters/cuenta/cuenta.routes').then((m) => m.CUENTA_ROUTES),
      }),
      ...withPermission(MODELO.contabilidad.activo, {
        path: 'activos',
        loadChildren: () => import('./masters/activo/activo.routes').then((m) => m.ACTIVO_ROUTES),
      }),
      ...withPermission(MODELO.contabilidad.periodo, {
        path: 'periodo',
        loadChildren: () =>
          import('./masters/periodo/periodo.routes').then((m) => m.PERIODO_ROUTES),
      }),
      {
        path: 'exogena',
        loadChildren: () =>
          import('./masters/exogena/exogena.routes').then((m) => m.EXOGENA_ROUTES),
      },
    ],
  },
];
