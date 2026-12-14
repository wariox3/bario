import { DEVOLUCION_POS, FACTURA_POS, NOTA_AJUSTE_POS } from '../../documentos.config';
import { cabeceraDesdeRead } from './documento-ficha.mapper';
import type { DocumentoPosRead } from './documento-ficha.model';

const READ: DocumentoPosRead = {
  id: 7,
  contacto: 3,
  contacto_nombre_corto: 'Ana Pérez',
  contacto_numero_identificacion: '1020',
  fecha: '2026-08-05',
  numero: 'POS-12',
  fecha_vence: '2026-08-05',
  plazo_pago: 1,
  plazo_pago_nombre: 'Contado',
  sede: 1,
  sede_nombre: 'Centro',
  almacen: 2,
  almacen_nombre: 'Principal',
  metodo_pago: 1,
  metodo_pago_nombre: 'Efectivo',
  asesor: null,
  asesor_nombre: null,
  orden_compra: null,
  comentario: null,
  cue: null,
  documento_referencia_numero: 'POS-10',
  documento_concepto_correccion_nombre: 'Devolución parcial',
  estado_aprobado: true,
  estado_anulado: false,
  subtotal: '1000',
  descuento: '0',
  total_bruto: '1190',
  base_impuesto: '1000',
  impuesto: '190',
  impuesto_retencion: '0',
  total: '1190',
};

const campos = (c: ReturnType<typeof cabeceraDesdeRead>) => c.datos.map((d) => d.campo);

describe('cabeceraDesdeRead', () => {
  it('la factura muestra sus datos comerciales y no los de una nota', () => {
    const c = cabeceraDesdeRead(READ, FACTURA_POS.config);
    expect(campos(c)).toEqual([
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
      'comentario',
    ]);
  });

  it('la nota de ajuste suma la referencia y el concepto de corrección', () => {
    const c = cabeceraDesdeRead(READ, NOTA_AJUSTE_POS.config);
    expect(campos(c)).toEqual([
      'numero',
      'cliente',
      'identificacion',
      'fecha',
      'documentoReferencia',
      'metodoPago',
      'conceptoCorreccion',
      'sede',
      'almacen',
      'comentario',
    ]);
    expect(c.datos.find((d) => d.campo === 'documentoReferencia')?.valor).toBe('POS-10');
  });

  it('la devolución no lleva concepto de corrección: no se emite a la DIAN', () => {
    expect(campos(cabeceraDesdeRead(READ, DEVOLUCION_POS.config))).not.toContain(
      'conceptoCorreccion',
    );
  });

  it('un dato vacío queda vacío, sin relleno', () => {
    const c = cabeceraDesdeRead(READ, FACTURA_POS.config);
    expect(c.datos.find((d) => d.campo === 'asesor')?.valor).toBe('');
    expect(c.datos.find((d) => d.campo === 'comentario')).toEqual({
      campo: 'comentario',
      valor: '',
      ancho: true,
    });
  });

  it('la fecha va en formato largo y los estados pasan tal cual', () => {
    const c = cabeceraDesdeRead(READ, FACTURA_POS.config);
    expect(c.datos.find((d) => d.campo === 'fecha')?.valor).toBe('05 de agosto de 2026');
    expect(c.estados.estado_aprobado).toBe(true);
    expect(c.estados.estado_anulado).toBe(false);
  });
});
