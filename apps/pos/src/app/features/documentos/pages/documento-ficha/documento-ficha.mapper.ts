import { formatFechaLarga, type DocumentEntityConfig } from '@reddoc/core';
import type {
  CabeceraFicha,
  CampoCabecera,
  DatoCabecera,
  DocumentoPosRead,
} from './documento-ficha.model';

/**
 * Arma la cabecera de la ficha a partir del read. Los mismos datos que mostraba
 * el ERP para cada familia:
 *
 * - **Factura POS** (las dos): vencimiento, plazo, método, sede, almacén,
 *   asesor y orden de compra.
 * - **Nota de ajuste / devolución** (declaran `referencia`): la factura que
 *   corrigen, método, concepto de corrección (si el config lo pide), sede y
 *   almacén (si el config declara `almacenGeneral`).
 *
 * Un dato vacío se deja vacío, sin relleno.
 */
export function cabeceraDesdeRead(
  read: DocumentoPosRead,
  config: DocumentEntityConfig,
): CabeceraFicha {
  const valores: Readonly<Record<CampoCabecera, string>> = {
    numero: read.numero ?? '',
    cliente: read.contacto_nombre_corto ?? '',
    identificacion: read.contacto_numero_identificacion ?? '',
    fecha: formatFechaLarga(read.fecha, ''),
    fechaVence: formatFechaLarga(read.fecha_vence, ''),
    plazoPago: read.plazo_pago_nombre ?? '',
    metodoPago: read.metodo_pago_nombre ?? '',
    sede: read.sede_nombre ?? '',
    almacen: read.almacen_nombre ?? '',
    asesor: read.asesor_nombre ?? '',
    ordenCompra: read.orden_compra ?? '',
    documentoReferencia: read.documento_referencia_numero ?? '',
    conceptoCorreccion: read.documento_concepto_correccion_nombre ?? '',
    comentario: read.comentario ?? '',
  };

  const campos: readonly CampoCabecera[] = config.referencia
    ? [
        'numero',
        'cliente',
        'identificacion',
        'fecha',
        'documentoReferencia',
        'metodoPago',
        ...(config.conceptoCorreccionClaseId != null ? (['conceptoCorreccion'] as const) : []),
        'sede',
        ...(config.almacenGeneral ? (['almacen'] as const) : []),
      ]
    : [
        'numero',
        'cliente',
        'identificacion',
        'fecha',
        'fechaVence',
        'plazoPago',
        'metodoPago',
        'sede',
        'almacen',
        'asesor',
        'ordenCompra',
      ];

  const datos: DatoCabecera[] = [
    ...campos.map((campo) => ({ campo, valor: valores[campo] })),
    { campo: 'comentario', valor: valores.comentario, ancho: true },
  ];

  return {
    datos,
    cue: read.cue ?? null,
    estados: {
      estado_aprobado: read.estado_aprobado,
      estado_anulado: read.estado_anulado,
      estado_contabilizado: read.estado_contabilizado,
      estado_electronico: read.estado_electronico,
      estado_electronico_enviado: read.estado_electronico_enviado,
      estado_electronico_notificado: read.estado_electronico_notificado,
      estado_generado: read.estado_generado,
    },
  };
}
