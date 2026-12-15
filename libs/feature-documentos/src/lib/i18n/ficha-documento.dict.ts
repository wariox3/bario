/**
 * Textos de las piezas de la ficha de un documento (líneas, lotes, resumen,
 * pagos, estados y el menú Electrónico). Viven en el lib para que el ERP y el POS compartan una sola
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
  /** Dropdown "Electrónico" de la ficha de un documento electrónico. */
  electronico: {
    action: string;
    emitir: string;
    informacion: string;
    toasts: {
      emitirSuccess: { title: string; desc: string };
      emitirError: { title: string; desc: string };
    };
    /** Diálogo "Corregir": la cabecera que viaja a la DIAN. */
    corregir: {
      action: string;
      title: string;
      subtitle: string;
      fields: {
        numero: string;
        resolucion: string;
        fecha: string;
        fechaVence: string;
        conceptoCorreccion: string;
        seleccionar: string;
      };
      validation: { required: string; vencimientoAnterior: string };
      cancel: string;
      save: string;
      toasts: {
        success: { title: string; desc: string };
        error: { title: string; desc: string };
        sinCambios: { title: string; desc: string };
        loadError: { title: string; desc: string };
      };
    };
  };
  electronicoLog: {
    title: string;
    subtitle: string;
    close: string;
    loadError: { title: string; desc: string };
    envios: {
      title: string;
      envio: string;
      copia: string;
      empty: string;
      sinEventos: string;
      cols: {
        destinatario: string;
        estado: string;
        enviado: string;
        entregado: string;
        abierto: string;
      };
    };
    /** Mapa abierto: un evento que no esté acá se muestra con su clave. */
    eventos: Readonly<Record<string, string>>;
    validaciones: { title: string; empty: string; cols: { fecha: string; detalle: string } };
    vista: { label: string; resumen: string; eventos: string };
    historial: { title: string };
    eventosDian: {
      loading: string;
      empty: string;
      reintentar: string;
      loadError: { title: string; desc: string };
      cols: { codigo: string; evento: string };
      /** Por código DIAN; uno que no esté acá se muestra con la descripción de la DIAN. */
      nombres: Readonly<Record<string, string>>;
    };
    eventosCols: {
      fecha: string;
      destinatario: string;
      evento: string;
      envio: string;
      ip: string;
    };
    acciones: {
      renotificar: string;
      descargarXml: string;
      toasts: {
        renotificarSuccess: { title: string; desc: string };
        renotificarError: { title: string; desc: string };
        xmlError: { title: string; desc: string };
      };
    };
  };
  /** Diálogo «Archivos» de la ficha: adjuntos del documento (o de un registro). */
  archivos: {
    cerrar: string;
    cancelar: string;
    title: string;
    subtitle: string;
    empty: string;
    columns: { fecha: string; nombre: string; tamano: string; acciones: string };
    dropzone: {
      primary: string;
      /** Soporta el placeholder `{max}` (tamaño máximo en MB). */
      hint: string;
      invalidType: string;
      tooLarge: string;
    };
    uploading: string;
    download: string;
    delete: string;
    confirmDelete: {
      header: string;
      /** Soporta el placeholder `{nombre}`. */
      message: string;
    };
    toasts: {
      loadError: { title: string; desc: string };
      uploadSuccess: { title: string; desc: string };
      uploadError: { title: string; desc: string };
      deleteSuccess: { title: string; desc: string };
      deleteError: { title: string; desc: string };
      downloadError: { title: string; desc: string };
    };
  };
  /** Diálogo «Corregir» de la ficha: la corrección contable, sin desaprobar. */
  corregir: {
    action: string;
    cancelar: string;
    guardar: string;
    title: string;
    subtitle: string;
    empty: string;
    /** Por qué base y contacto solo aparecen en las líneas de cuenta. */
    notaCuenta: string;
    fields: {
      sede: string;
      fecha: string;
      seleccionar: string;
      buscar: string;
    };
    cols: {
      id: string;
      descripcion: string;
      cantidad: string;
      precio: string;
      subtotal: string;
      base: string;
      centroCosto: string;
      contacto: string;
    };
    validation: {
      fechaRequerida: string;
      centroCostoExigido: string;
      baseExigida: string;
      contactoExigido: string;
    };
    toasts: {
      success: { title: string; desc: string };
      error: { title: string; desc: string };
      /** Se guardó lo demás, pero no la fecha: `desc` se suma al motivo. */
      fechaError: { title: string; desc: string };
      sinCambios: { title: string; desc: string };
      /** Se suma al `detail` cuando el backend rechaza líneas puntuales. */
      revisaLineas: string;
      exigidos: { title: string; desc: string };
      loadError: { title: string; desc: string };
    };
  };
  /** Diálogo «Contabilidad» de la ficha: el libro contable del documento. */
  contabilidad: {
    sinPermiso: { title: string; desc: string };
    columns: {
      id: string;
      fecha: string;
      comprobante: string;
      contacto: string;
      cuenta: string;
      centroCosto: string;
      debito: string;
      credito: string;
      base: string;
      detalle: string;
    };
    exportExcel: string;
    cerrar: string;
    exportError: { title: string; desc: string };
    title: string;
    subtitle: string;
    contabilizar: string;
    descontabilizar: string;
    /** Alerta cuando débitos y créditos no coinciden. */
    descuadre: string;
    totales: { debitos: string; creditos: string };
    empty: { title: string; desc: string };
    toasts: {
      loadError: { title: string; desc: string };
      contabilizarSuccess: { title: string; desc: string };
      contabilizarError: { title: string; desc: string };
      descontabilizarSuccess: { title: string; desc: string };
      descontabilizarError: { title: string; desc: string };
    };
  };
}

export interface FichaDocumentoTranslationsHost {
  fichaDocumento: FichaDocumentoDict;
}
