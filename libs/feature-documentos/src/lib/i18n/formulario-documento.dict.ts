/**
 * Textos de las piezas del formulario de un documento que comparten el ERP y el
 * POS: pagos editables, lotes de una línea, el aviso del vencimiento, «Más
 * información» y el aviso de cambios sin guardar. Una sola copia, como
 * `FichaDocumentoDict`.
 */
export interface FormularioDocumentoDict {
  acciones: { cancelar: string; eliminar: string };
  confirmarEliminarTitulo: string;
  cambiosSinGuardar: string;
  masInformacion: { title: string; hint: string };
  documentoPago: {
    hint: string;
    add: string;
    empty: string;
    removePago: string;
    pendingSuffix: string;
    anulado: string;
    confirmDelete: string;
    columns: {
      id: string;
      cuentaBanco: string;
      monto: string;
      acciones: string;
      estado: string;
    };
    cuentaBancoPlaceholder: string;
    totalRecibido: string;
    saldo: string;
    excedenHint: string;
    toasts: {
      sinDetalles: { title: string; desc: string };
      sinSaldo: { title: string; desc: string };
      saveError: { title: string; desc: string };
      noRegistrados: { title: string; desc: string };
    };
  };
  vencimiento: {
    desvio: {
      mas: { one: string; other: string };
      menos: { one: string; other: string };
    };
    usar: string;
    usarTitle: string;
    anteriorAFecha: string;
    contado: string;
  };
  lotesLinea: {
    boton: {
      tooltip: string;
      faltan: string;
      noCuadra: string;
      /** `{n}`: cantidad de lotes. */
      varios: string;
    };
    dialog: {
      title: string;
      hintEntrada: string;
      loteExistente: string;
      loteExistenteHint: string;
      hintSalida: string;
      hintAfectado: string;
      cargando: string;
      errorCarga: string;
      sinDisponibles: string;
      sinPendientes: string;
      sugerir: string;
      sugerirHint: string;
      columns: {
        lote: string;
        cantidad: string;
        fechaVence: string;
        fechaFabricacion: string;
        almacen: string;
        disponible: string;
        pendiente: string;
      };
      lotePlaceholder: string;
      agregar: string;
      quitar: string;
      empty: string;
      suma: string;
      noCuadra: string;
      aplicar: string;
      validation: {
        required: string;
        cantidad: string;
        repetidos: string;
        fechasInvertidas: string;
        maximo: string;
      };
    };
  };
}

/** Lo que cada app suma a su `AppDict` para usar estas piezas. */
export interface FormularioDocumentoTranslationsHost {
  formularioDocumento: FormularioDocumentoDict;
}
