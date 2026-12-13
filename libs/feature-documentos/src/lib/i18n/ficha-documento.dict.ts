/**
 * Textos de las piezas de la ficha de un documento (líneas, lotes, resumen,
 * pagos y estados). Viven en el lib para que el ERP y el POS compartan una sola
 * copia, igual que `ContenedoresDict`.
 */
export interface FichaDocumentoDict {
  lineas: {
    columns: {
      linea: string;
      ref: string;
      item: string;
      almacen: string;
      centroCosto: string;
      cantidad: string;
      precio: string;
      descuento: string;
      subtotal: string;
      impuesto: string;
      neto: string;
      detalle: string;
    };
    empty: string;
    cargando: string;
  };
  /** Lotes de una línea. `verMas` y `titulo` llevan `{n}`. */
  lotes: {
    vence: string;
    verMas: string;
    titulo: string;
    lote: string;
    cantidad: string;
    venceColumna: string;
  };
  resumen: {
    conteo: { linea: string; lineas: string; unidad: string; unidades: string };
    subtotal: string;
    descuento: string;
    totalImpuestos: string;
    total: string;
    debitos: string;
    creditos: string;
  };
  pagos: {
    columns: { id: string; cuentaBanco: string; monto: string; estado: string };
    anulado: string;
    empty: string;
    totalRecibido: string;
    saldo: string;
    excedenHint: string;
  };
  estados: {
    aprobado: string;
    contabilizado: string;
    electronico: string;
    enviadoDian: string;
    notificado: string;
    generado: string;
    anulado: string;
  };
}

export interface FichaDocumentoTranslationsHost {
  fichaDocumento: FichaDocumentoDict;
}
