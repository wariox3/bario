import type { ErpModuleDescriptor } from '@erp/core/erp-modules';
import { MODELO } from '@reddoc/core';

/**
 * Descriptor del módulo Contabilidad para la capa de navegación.
 *
 * Los `path` del menú son **relativos al módulo** — el `WorkspaceLayout` les
 * prepende `/t/<slug>/contabilidad/`. Sumar entradas cuando se implementen más
 * masters/documentos.
 */
export const CONTABILIDAD_MODULE: ErpModuleDescriptor = {
  id: 'contabilidad',
  accessFlag: 'acceso_contabilidad',
  displayNameKey: 'modules.contabilidad.name',
  iconClass: 'pi pi-calculator',
  defaultChildPath: 'inicio',
  menu: [
    { kind: 'item', labelKey: 'layout.nav.home', iconClass: 'pi pi-home', path: 'inicio' },
    {
      kind: 'accordion',
      id: 'contabilidad-contabilidad',
      labelKey: 'layout.nav.sections.functions',
      iconClass: 'pi pi-bolt',
      defaultExpanded: true,
      groups: [
        {
          items: [
            {
              labelKey: 'entities.conciliacion.name',
              path: 'conciliacion',
              modelo: MODELO.contabilidad.conciliacion,
            },
            { labelKey: 'entities.exogena.name', path: 'exogena' },
          ],
        },
      ],
    },
    {
      kind: 'accordion',
      id: 'contabilidad-documentos',
      labelKey: 'layout.nav.sections.document',
      iconClass: 'pi pi-file',
      defaultExpanded: true,
      groups: [
        {
          items: [
            { labelKey: 'entities.asiento.name', path: 'asiento/list', activeMatch: 'asiento' },
            {
              labelKey: 'entities.depreciacion.name',
              path: 'depreciacion/list',
              activeMatch: 'depreciacion',
            },
            { labelKey: 'entities.cierre.name', path: 'cierre/list', activeMatch: 'cierre' },
          ],
        },
      ],
    },
    {
      kind: 'accordion',
      id: 'contabilidad-administracion',
      labelKey: 'layout.nav.sections.master',
      iconClass: 'pi pi-folder',
      defaultExpanded: true,
      groups: [
        {
          items: [
            {
              labelKey: 'entities.contacto.name',
              path: 'contactos',
              modelo: MODELO.general.contacto,
            },
            {
              labelKey: 'entities.cuenta.name',
              path: 'cuentas',
              modelo: MODELO.contabilidad.cuenta,
            },
            {
              labelKey: 'entities.centroCosto.name',
              path: 'centros-costo',
              modelo: MODELO.contabilidad.centroCosto,
            },
            {
              labelKey: 'entities.activo.name',
              path: 'activos',
              modelo: MODELO.contabilidad.activo,
            },
            {
              labelKey: 'entities.periodo.name',
              path: 'periodo/anio',
              // La ruta es `periodo`; el menú entra por su subruta de años.
              activeMatch: 'periodo',
              modelo: MODELO.contabilidad.periodo,
            },
          ],
        },
      ],
    },
    {
      kind: 'accordion',
      id: 'contabilidad-utilidades',
      labelKey: 'layout.nav.sections.utility',
      iconClass: 'pi pi-wrench',
      defaultExpanded: false,
      groups: [
        {
          items: [
            { labelKey: 'entities.contabilizar.name', path: 'utilidades/contabilizar' },
            { labelKey: 'entities.inconsistencias.name', path: 'utilidades/inconsistencias' },
            { labelKey: 'entities.movimientoContable.name', path: 'utilidades/movimientos' },
          ],
        },
      ],
    },
    {
      kind: 'accordion',
      id: 'contabilidad-proceso',
      labelKey: 'layout.nav.sections.process',
      iconClass: 'pi pi-sync',
      defaultExpanded: false,
      groups: [
        {
          items: [
            {
              labelKey: 'entities.validarDepreciacion.name',
              path: 'proceso/validar-depreciacion',
            },
          ],
        },
      ],
    },
    {
      kind: 'accordion',
      id: 'contabilidad-informes',
      labelKey: 'layout.nav.sections.report',
      iconClass: 'pi pi-chart-bar',
      defaultExpanded: false,
      groups: [
        {
          items: [
            // Encabeza la sección: es el movimiento crudo, y los nueve informes
            // de abajo son agregaciones de estas mismas líneas.
            {
              labelKey: 'entities.movimientoContable.name',
              path: 'informes/movimientos',
              activeMatch: 'informes/movimientos',
            },
            { labelKey: 'entities.balancePrueba.name', path: 'informes/balance-prueba' },
            {
              labelKey: 'entities.balancePruebaContacto.name',
              path: 'informes/balance-prueba-contacto',
            },
            { labelKey: 'entities.auxiliarCuenta.name', path: 'informes/auxiliar-cuenta' },
            { labelKey: 'entities.auxiliarContacto.name', path: 'informes/auxiliar-contacto' },
            { labelKey: 'entities.auxiliarGeneral.name', path: 'informes/auxiliar-general' },
            { labelKey: 'entities.informeBase.name', path: 'informes/base' },
            {
              labelKey: 'entities.certificadoRetencion.name',
              path: 'informes/certificado-retencion',
            },
            { labelKey: 'entities.estadoResultados.name', path: 'informes/estado-resultados' },
            {
              labelKey: 'entities.estadoSituacionFinanciera.name',
              path: 'informes/estado-situacion-financiera',
            },
          ],
        },
      ],
    },
  ],
};
