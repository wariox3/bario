import type { ContenedoresTranslationsHost } from '@reddoc/feature-contenedores/i18n';
import type {
  AplicacionesSelectorTranslationsHost,
  AppSwitcherTranslationsHost,
  AuthTranslationsHost,
  PhoneInputTranslationsHost,
  SaludoTranslationsHost,
  SoporteTranslationsHost,
} from '@reddoc/ui/i18n';

/**
 * Los 42 campos de la línea liquidada del aporte a seguridad social.
 *
 * Se declara aparte porque el diccionario lo usa dos veces con las mismas claves:
 * `siglas` (el encabezado corto de la tabla) y `nombres` (qué significa cada uno,
 * para la leyenda). Tenerlo tipado una sola vez impide que una de las dos se
 * quede corta. Las claves las consume `aporte.detalles.ts`.
 */
export interface AporteDetalleCampos {
  id: string;
  identificacion: string;
  empleado: string;
  contrato: string;
  ing: string;
  ret: string;
  vsp: string;
  vst: string;
  sln: string;
  ige: string;
  lma: string;
  vac: string;
  lrm: string;
  dIrp: string;
  si: string;
  salario: string;
  h: string;
  dP: string;
  dS: string;
  dR: string;
  dC: string;
  bcP: string;
  bcS: string;
  bcR: string;
  bcC: string;
  tP: string;
  tS: string;
  tR: string;
  tC: string;
  tSena: string;
  tIcbf: string;
  cP: string;
  fSol: string;
  fSub: string;
  volAfi: string;
  volApo: string;
  cS: string;
  cR: string;
  cC: string;
  cSena: string;
  cIcbf: string;
  total: string;
}

/**
 * Textos de la matriz de acciones de Seguridad (`app-acciones-matriz`). La usan
 * los modelos y los tipos de documento, del grupo y del usuario; cada uno trae
 * su bloque porque hablan de «el grupo» o de «la persona», de modelos o de
 * documentos.
 */
export interface AccionesMatrizDict {
  count: { zero: string; one: string; other: string };
  agregar: string;
  itemHeader: string;
  /** Etiqueta de cada columna, por acción (`leer`, `crear`…, `aprobar`, `anular`). */
  acciones: Readonly<Record<string, string>>;
  darHint: string;
  quitarHint: string;
  fila: { darHint: string; quitarHint: string };
  quitar: string;
  /** `{item}`: el modelo o el tipo de documento, igual que en los demás textos. */
  quitarItem: string;
  hint: string;
  /** Pie en solo lectura (soporte). */
  soloLectura: string;
  empty: { title: string; desc: string };
  dialog: {
    title: string;
    subtitle: string;
    search: string;
    todas: string;
    agregar: string;
    agregado: string;
    noResults: string;
    hint: string;
  };
  toasts: {
    agregado: { title: string; desc: string };
    quitado: { title: string; desc: string };
    error: { title: string; desc: string };
    loadError: { title: string; desc: string };
    catalogoError: { title: string; desc: string };
  };
}

/**
 * Textos de la lista de permisos de Seguridad (`app-permisos-lista`). La usan el
 * grupo y el usuario, cada uno con su bloque.
 */
export interface PermisosListaDict {
  count: { one: string; other: string };
  tipos: { F: string; I: string; T: string; U: string; P: string };
  agregar: string;
  quitarPermiso: string;
  hint: string;
  /** Pie en solo lectura (soporte). */
  soloLectura: string;
  empty: { title: string; desc: string };
  dialog: {
    title: string;
    subtitle: string;
    search: string;
    /** Opción del segmentado de tipo que no filtra. */
    todos: string;
    tipoAria: string;
    todas: string;
    agregar: string;
    agregado: string;
    noResults: string;
    /** El backend aún no sembró el catálogo. */
    sinCatalogo: { title: string; desc: string };
  };
  toasts: {
    agregado: { title: string; desc: string };
    quitado: { title: string; desc: string };
    error: { title: string; desc: string };
    loadError: { title: string; desc: string };
  };
}

export interface AppDict
  extends
    AuthTranslationsHost,
    AppSwitcherTranslationsHost,
    SoporteTranslationsHost,
    PhoneInputTranslationsHost,
    SaludoTranslationsHost,
    ContenedoresTranslationsHost,
    AplicacionesSelectorTranslationsHost {
  common: {
    comingSoon: string;
    /** Colapsable de los documentos con los campos opcionales que menos se tocan. */
    masInformacion: { title: string; hint: string };
    accessDenied: {
      title: string;
      sub: string;
      subPermission: string;
      subModule: string;
      back: string;
    };
    actions: {
      new: string;
      actions: string;
      view: string;
      edit: string;
      delete: string;
      deleteSelected: string;
      cancel: string;
      back: string;
      close: string;
      save: string;
      menuLabel: string;
      filters: string;
      clearFilters: string;
      clearSearch: string;
      refresh: string;
      exportExcel: string;
      exportPdf: string;
      import: string;
      export: string;
      options: string;
    };
    search: {
      placeholder: string;
    };
    /** Meses del año en orden, índices 0..11. */
    months: string[];
    list: {
      records: string;
      of: string;
      empty: { title: string; sub: string };
    };
    confirms: {
      deleteHeader: string;
      deleteMessage: string;
    };
    toasts: {
      loadError: { title: string; desc: string };
      /** Un formulario en modal (alta inline) no pudo cargar su chunk. */
      formModalError: { title: string; desc: string };
      deleteSuccess: { title: string; desc: string };
      deleteError: { title: string; desc: string };
      exportError: { title: string; desc: string };
    };
    boolean: { true: string; false: string };
    imageUpload: {
      change: string;
      remove: string;
      removeConfirm: string;
      tooLarge: string;
      hint: string;
      dialogTitle: string;
      empty: string;
    };
    filters: {
      title: string;
      subtitle: string;
      addCondition: string;
      removeCondition: string;
      where: string;
      and: string;
      apply: string;
      clear: string;
      cancel: string;
      noValue: string;
      valuePlaceholder: string;
      empty: { title: string; sub: string };
      operators: {
        contiene: string;
        es: string;
        noEs: string;
        comienzaCon: string;
        terminaCon: string;
        vacio: string;
        noVacio: string;
        mayor: string;
        mayorIgual: string;
        menor: string;
        menorIgual: string;
        esVerdadero: string;
        esFalso: string;
      };
    };
    /**
     * Diálogo de **archivos adjuntos** (`ArchivosDialogComponent`), que abre el
     * menú "Opciones → Archivos" de las fichas de detalle.
     */
    archivos: {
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
    /**
     * Galería de **imágenes** de un registro (`ImagenesDialogComponent`), con su
     * imagen principal.
     */
    imagenes: {
      title: string;
      subtitle: string;
      empty: string;
      principal: string;
      marcarPrincipal: string;
      delete: string;
      uploading: string;
      dropzone: {
        primary: string;
        /** Soporta el placeholder `{max}` (tamaño máximo en MB). */
        hint: string;
        invalidType: string;
        tooLarge: string;
      };
      confirmDelete: {
        header: string;
        message: string;
        /** Variante para la principal: avisa que el registro se queda sin ella. */
        messagePrincipal: string;
      };
      toasts: {
        loadError: { title: string; desc: string };
        uploadSuccess: { title: string; desc: string };
        uploadError: { title: string; desc: string };
        principalSuccess: { title: string; desc: string };
        principalError: { title: string; desc: string };
        deleteSuccess: { title: string; desc: string };
        deleteError: { title: string; desc: string };
      };
    };
    import: {
      dropzone: {
        primary: string;
        secondary: string;
        /** Soporta los placeholders `{types}` y `{max}`. */
        hint: string;
        invalidType: string;
        tooLarge: string;
      };
      fileMeta: {
        /** Soporta los placeholders `{size}` y `{time}`. */
        uploadedAt: string;
      };
      removeFile: string;
      tabs: { errors: string; masters: string };
      emptyStates: { errors: string; masters: string };
      /**
       * Tab "Maestros": los archivos de referencia descargables que acompañan a
       * una importación. Las claves de `names` son los `ImportMasterId` de
       * `import-dialog.types.ts`; el diálogo indexa este objeto con el id, así
       * que agregar un maestro sin su nombre acá rompe el build.
       */
      masters: {
        hint: string;
        nameHeader: string;
        download: string;
        names: {
          ciudad: string;
          comprobanteCodigo: string;
          comprobante: string;
          impuesto: string;
          banco: string;
          cuentaBancoClase: string;
          activoGrupo: string;
          metodoDepreciacion: string;
          tipoCotizante: string;
          subtipoCotizante: string;
          entidad: string;
          tipoContrato: string;
          costoTipo: string;
        };
      };
      errors: {
        rowHeader: string;
        messageHeader: string;
        /** Soporta los placeholders `{shown}` y `{total}`. */
        truncated: string;
      };
      example: {
        download: string;
        downloading: string;
        error: { title: string; desc: string };
      };
      submit: string;
      submitting: string;
      cancel: string;
      toasts: {
        success: { title: string; desc: string };
        error: { title: string; desc: string };
      };
    };
  };
  layout: {
    menuLabel: string;
    drawerHeader: string;
    moduleBar: {
      label: string;
      more: string;
    };
    modulePicker: {
      change: string;
      close: string;
      choose: string;
    };
    tenantBadge: {
      ariaLabel: string;
    };
    nav: {
      dashboard: string;
      home: string;
      account: string;
      empty: string;
      sections: {
        master: string;
        document: string;
        process: string;
        utility: string;
        report: string;
        /**
         * Funciones propias del módulo: en Humano el ciclo de nómina (programación,
         * aporte, liquidación); en Contabilidad sus trámites (exógena).
         */
        functions: string;
      };
    };
    userMenu: {
      label: string;
      myContainers: string;
      manageAccount: string;
      myCompany: string;
      security: string;
      settings: string;
      logout: string;
    };
  };
  documentActions: {
    importarExcel: { title: string; subtitle: string };
    emisionElectronica: {
      actions: { emitir: string; descartar: string };
      columns: { estado: string };
      estado: { error: string; pendienteRespuesta: string; pendienteEnvio: string };
    };
    errorElectronico: {
      ver: string;
      title: string;
      subtitle: string;
      loading: string;
      empty: string;
      fase: { validacion: string; emision: string };
      cols: { fase: string; mensaje: string; fecha: string };
      toasts: {
        parcial: { title: string; desc: string };
        fallo: { title: string; desc: string };
        pendiente: { title: string; desc: string };
      };
    };
    generar: {
      buttonLabel: string;
      modalHeader: string;
      modalSubtitle: string;
      periodoLabel: string;
      submit: string;
      cancel: string;
      success: { title: string; desc: string };
      error: { title: string; desc: string };
    };
    imprimirLista: {
      label: string;
      zipLabel: string;
      /** `message` lleva `{n}`, la cantidad de documentos. */
      confirmar: { header: string; message: string; accept: string; reject: string };
      generando: { title: string; desc: string };
      sinCriterio: { title: string; desc: string };
      vacio: { title: string; desc: string };
      error: { title: string; desc: string };
    };
    anularLista: {
      label: string;
      /** `message` lleva `{n}`, la cantidad de documentos; `messageUno`, para uno solo. */
      confirmar: {
        header: string;
        headerUno: string;
        message: string;
        messageUno: string;
        accept: string;
        reject: string;
      };
      sinSeleccion: { title: string; desc: string };
      /** `desc` lleva `{n}`; `descUno`, para uno solo. */
      exito: { title: string; desc: string; descUno: string };
      /** `title` lleva `{n}` (anulados) y `{total}`. */
      parcial: { title: string };
      error: { title: string; desc: string };
      /** Prefijo del id de cada rechazo en el aviso. */
      idLabel: string;
      /** Lleva `{n}`: los rechazos que no se detallan. */
      yMas: string;
    };
    generarRecurrente: {
      seleccionadosLabel: string;
      modalHeader: string;
      modalSubtitle: string;
      todosLabel: string;
      todosModalHeader: string;
      todosModalSubtitle: string;
      todosWarning: string;
      periodoLabel: string;
      validarFechasLabel: string;
      validarFechasHint: string;
      submit: string;
      cancel: string;
      sinDestino: string;
      noSelection: { title: string; desc: string };
      success: { title: string; desc: string };
      /** `desc` habla de la selección; `descTodos`, del período completo. */
      empty: { title: string; desc: string; descTodos: string };
      error: { title: string; desc: string };
    };
    elegirRecurrente: {
      buttonLabel: string;
      modalHeader: string;
      modalSubtitle: string;
      seleccionar: string;
      cancel: string;
      sinOrigen: string;
      columns: {
        id: string;
        identificacion: string;
        subtotal: string;
        impuesto: string;
        total: string;
      };
      contraparte: Record<'proveedor' | 'cliente', { searchPlaceholder: string; column: string }>;
      empty: { title: string; sub: string; desc: string };
      success: { title: string; desc: string };
      loadError: { title: string; desc: string };
      error: { title: string; desc: string };
    };
    detail: {
      aprobar: string;
      desaprobar: string;
      acciones: string;
      imprimir: string;
      opciones: string;
      archivos: string;
      contabilidad: string;
      corregir: string;
      anular: string;
      emitir: string;
      confirmAprobar: { message: string; header: string };
      confirmDesaprobar: { message: string; header: string };
      confirmAnular: { message: string; header: string };
      confirmEmitir: { message: string; header: string };
      toasts: {
        aprobarSuccess: { title: string; desc: string };
        aprobarError: { title: string; desc: string };
        desaprobarSuccess: { title: string; desc: string };
        desaprobarError: { title: string; desc: string };
        anularSuccess: { title: string; desc: string };
        anularError: { title: string; desc: string };
        emitirSuccess: { title: string; desc: string };
        emitirError: { title: string; desc: string };
        imprimirError: { title: string; desc: string };
        editBloqueado: { title: string; desc: string };
      };
    };
    /** Diálogo "Contabilidad" de las fichas: el libro del documento y sus acciones. */
    contabilidad: {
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
        validation: { required: string };
        toasts: {
          success: { title: string; desc: string };
          error: { title: string; desc: string };
          sinCambios: { title: string; desc: string };
          loadError: { title: string; desc: string };
        };
      };
    };
    /** Diálogo "Corregir" del dropdown "Opciones" de la ficha. */
    corregir: {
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
    afectacion: {
      title: string;
      subtitle: string;
      empty: string;
      porDocumento: {
        subtitle: string;
        empty: string;
        cols: { concepto: string; valor: string; numero: string };
        lineas: { title: string };
        referencias: { title: string; empty: string };
      };
      ver: string;
      cols: {
        id: string;
        documento: string;
        item: string;
        cantidad: string;
        precio: string;
        periodo: string;
        puesto: string;
        modalidad: string;
        subtotal: string;
        baseImpuesto: string;
        impuesto: string;
        total: string;
      };
      cards: { documento: string; documentoAfectado: string };
      campos: { detalleId: string; documentoId: string; fecha: string; contacto: string };
      programaciones: {
        title: string;
        empty: string;
        cols: {
          contrato: string;
          horas: string;
          horasDiurnas: string;
          horasNocturnas: string;
        };
      };
      close: string;
      loadError: { title: string; desc: string };
    };
  };
  documentImport: {
    buttonLabel: string;
    disabledHint: string;
    modalHeader: string;
    modalSubtitle: string;
    selected: string;
    submit: string;
    cancel: string;
    columns: {
      tipo: string;
      documento: string;
      fecha: string;
      contacto: string;
      item: string;
      cantidad: string;
      precio: string;
      total: string;
      pendiente: string;
    };
    toasts: {
      loadError: { title: string; desc: string };
      addSuccess: { title: string; desc: string };
      addError: { title: string; desc: string };
    };
  };
  documentAdd: {
    buttonLabel: string;
    needsContacto: string;
    modalHeader: string;
    modalSubtitle: string;
    showAllContacts: string;
    selected: string;
    totalSelected: string;
    submit: string;
    cancel: string;
    columns: {
      tipo: string;
      numero: string;
      fecha: string;
      fechaVence: string;
      contacto: string;
      total: string;
      afectado: string;
      pendiente: string;
    };
    filters: {
      id: string;
      documentoTipoId: string;
      identificacion: string;
    };
    toasts: {
      loadError: { title: string; desc: string };
      addSuccess: { title: string; desc: string };
    };
  };
  modules: {
    general: { name: string };
    compra: { name: string };
    venta: { name: string };
    inventario: { name: string };
    contabilidad: { name: string };
    tesoreria: { name: string };
    cartera: { name: string };
    humano: { name: string };
  };
  entities: {
    almacen: {
      name: string;
      searchPlaceholder: string;
      columns: { id: string; nombre: string };
      form: {
        createTitle: string;
        editTitle: string;
        createSubtitle: string;
        editSubtitle: string;
        fields: { nombre: string };
        validation: { required: string; maxLength: string };
        toasts: {
          createSuccess: { title: string; desc: string };
          createError: { title: string; desc: string };
          editSuccess: { title: string; desc: string };
          editError: { title: string; desc: string };
          loadError: { title: string; desc: string };
        };
      };
      detail: {
        sections: { general: string };
        notFound: { title: string; desc: string };
        toasts: { loadError: { title: string; desc: string } };
      };
    };
    asesor: {
      name: string;
      searchPlaceholder: string;
      columns: { id: string; nombreCorto: string; celular: string; correo: string };
      form: {
        createTitle: string;
        editTitle: string;
        createSubtitle: string;
        editSubtitle: string;
        fields: { nombreCorto: string; celular: string; correo: string };
        validation: {
          required: string;
          email: string;
          celularInvalido: string;
          celularLongitud: string;
        };
        toasts: {
          createSuccess: { title: string; desc: string };
          editSuccess: { title: string; desc: string };
          createError: { title: string; desc: string };
          editError: { title: string; desc: string };
          loadError: { title: string; desc: string };
        };
      };
      detail: {
        sections: { general: string };
        notFound: { title: string; desc: string };
        toasts: { loadError: { title: string; desc: string } };
      };
    };
    cuentaBanco: {
      name: string;
      searchPlaceholder: string;
      columns: { id: string; nombre: string; tipo: string; clase: string; numeroCuenta: string };
      form: {
        createTitle: string;
        editTitle: string;
        createSubtitle: string;
        editSubtitle: string;
        sections: { contabilidad: string };
        sectionsHint: { contabilidad: string };
        fields: {
          nombre: string;
          tipo: string;
          clase: string;
          numeroCuenta: string;
          cuenta: string;
          selectPlaceholder: string;
          cuentaPlaceholder: string;
        };
        validation: { required: string };
        toasts: {
          createSuccess: { title: string; desc: string };
          editSuccess: { title: string; desc: string };
          createError: { title: string; desc: string };
          editError: { title: string; desc: string };
          loadError: { title: string; desc: string };
        };
      };
      detail: {
        sections: { general: string };
        notFound: { title: string; desc: string };
        toasts: { loadError: { title: string; desc: string } };
      };
    };
    precio: {
      name: string;
      searchPlaceholder: string;
      columns: { id: string; nombre: string; venta: string; compra: string; fechaVence: string };
      /** Tabla de ítems de la lista (`PrecioItemsComponent`). */
      items: {
        title: string;
        addLine: string;
        empty: { title: string; desc: string };
        columns: {
          id: string;
          item: string;
          referencia: string;
          precio: string;
          acciones: string;
        };
        itemPlaceholder: string;
        import: {
          title: string;
          subtitle: string;
          /** Solo se muestra si hay filas sin guardar. */
          notice: string;
        };
        confirmDelete: {
          header: string;
          /** Soporta el placeholder `{item}`. */
          message: string;
        };
        toasts: {
          loadError: { title: string; desc: string };
          createSuccess: { title: string; desc: string };
          createError: { title: string; desc: string };
          updateError: { title: string; desc: string };
          deleteSuccess: { title: string; desc: string };
          deleteError: { title: string; desc: string };
        };
      };
      form: {
        createTitle: string;
        editTitle: string;
        createSubtitle: string;
        editSubtitle: string;
        fields: { nombre: string; fechaVence: string };
        validation: { required: string };
        toasts: {
          createSuccess: { title: string; desc: string };
          editSuccess: { title: string; desc: string };
          createError: { title: string; desc: string };
          editError: { title: string; desc: string };
          loadError: { title: string; desc: string };
        };
      };
      detail: {
        sections: { general: string };
        notFound: { title: string; desc: string };
        toasts: { loadError: { title: string; desc: string } };
      };
    };
    resolucion: {
      name: string;
      searchPlaceholder: string;
      columns: {
        id: string;
        prefijo: string;
        numero: string;
        consecutivoDesde: string;
        consecutivoHasta: string;
        fechaDesde: string;
        fechaHasta: string;
        venta: string;
        compra: string;
        estadoValidado: string;
        estadoInactivo: string;
      };
      actions: {
        dian: string;
        validar: string;
        importar: string;
      };
      toasts: {
        validarSuccess: { title: string; desc: string };
        validarError: { title: string; desc: string };
      };
      dian: {
        title: string;
        subtitle: string;
        importar: string;
        columns: {
          prefijo: string;
          numero: string;
          fecha: string;
          rangoDesde: string;
          rangoHasta: string;
          consecutivoActual: string;
          vigenteDesde: string;
          vigenteHasta: string;
          activa: string;
          importada: string;
        };
        empty: { title: string; desc: string };
        toasts: {
          loadError: { title: string; desc: string };
          importSuccess: { title: string; desc: string };
          importError: { title: string; desc: string };
        };
      };
      form: {
        createTitle: string;
        editTitle: string;
        createSubtitle: string;
        editSubtitle: string;
        fields: {
          prefijo: string;
          numero: string;
          consecutivoDesde: string;
          consecutivoHasta: string;
          fechaDesde: string;
          fechaHasta: string;
        };
        validation: {
          required: string;
          prefijoMax: string;
          numeroDigitos: string;
          consecutivoMax: string;
          consecutivoOrden: string;
          fechaOrden: string;
        };
        toasts: {
          createSuccess: { title: string; desc: string };
          editSuccess: { title: string; desc: string };
          createError: { title: string; desc: string };
          editError: { title: string; desc: string };
          loadError: { title: string; desc: string };
        };
      };
      detail: {
        sections: { general: string };
        /** Campo compuesto: a qué documentos aplica la resolución. */
        labels: { aplicaA: string };
        vigencia: string;
        notFound: { title: string; desc: string };
        toasts: { loadError: { title: string; desc: string } };
      };
    };
    contacto: {
      name: string;
      searchPlaceholder: string;
      import: { title: string; subtitle: string };
      columns: {
        id: string;
        nombre: string;
        identificacion: string;
        identificacion_abreviatura: string;
        correo: string;
        telefono: string;
        celular: string;
        sede: string;
        cliente: string;
        proveedor: string;
        empleado: string;
        inactivo: string;
      };
      form: {
        createTitle: string;
        createTercero: string;
        createSubtitle: string;
        editTitle: string;
        editSubtitle: string;
        sections: { principal: string; cliente: string; proveedor: string };
        sectionsHint: { principal: string; cliente: string; proveedor: string };
        clasificacion: string;
        fields: {
          tipoPersona: string;
          responsabilidad: string;
          regimen: string;
          identificacion: string;
          numeroIdentificacion: string;
          digitoVerificacion: string;
          nombreCorto: string;
          nombre1: string;
          nombre2: string;
          apellido1: string;
          apellido2: string;
          telefono: string;
          celular: string;
          ciudad: string;
          ciudadPlaceholder: string;
          direccion: string;
          barrio: string;
          correo: string;
          cliente: string;
          proveedor: string;
          empleado: string;
          inactivo: string;
          plazoPago: string;
          precio: string;
          asesor: string;
          sede: string;
          correoFacturacion: string;
          banco: string;
          bancoPlaceholder: string;
          numeroCuenta: string;
          cuentaBancoClase: string;
          plazoPagoProveedor: string;
        };
        tipoPersonaOptions: { juridica: string; natural: string };
        pendingPlaceholder: string;
        validation: {
          required: string;
          emailInvalid: string;
          celularInvalido: string;
          celularLongitud: string;
          numeroIdentificacionExistente: string;
          soloDigitos: string;
        };
        submitCreate: string;
        submitEdit: string;
        cancel: string;
        toasts: {
          createSuccess: { title: string; desc: string };
          createError: { title: string; desc: string };
          editSuccess: { title: string; desc: string };
          editError: { title: string; desc: string };
          loadError: { title: string; desc: string };
        };
        dian: {
          button: string;
          notFound: { title: string; desc: string };
          error: { title: string; desc: string };
        };
      };
      detail: {
        /** Micro-encabezados de los grupos dentro de la card de la ficha. */
        groups: { identificacion: string; contacto: string; ubicacion: string };
        sections: { general: string; cliente: string; proveedor: string };
        labels: { codigoCiiu: string; documento: string; nombreCompleto: string };
        notFound: { title: string; desc: string };
      };
    };
    item: {
      name: string;
      searchPlaceholder: string;
      import: { title: string; subtitle: string };
      columns: {
        id: string;
        codigo: string;
        nombre: string;
        referencia: string;
        precio: string;
        producto: string;
        servicio: string;
        inventario: string;
        manejaLote: string;
      };
      form: {
        createTitle: string;
        createSubtitle: string;
        editTitle: string;
        editSubtitle: string;
        sections: { principal: string; preciosImpuestos: string; cuentas: string };
        sectionsHint: { principal: string; preciosImpuestos: string; cuentas: string };
        clasificacion: string;
        /** Aviso del ítem ya movido en documentos (bloquea tipo e inventario). */
        enUso: { titulo: string; hint: string };
        /** Por qué «Maneja lote» puede no dejarse cambiar (saldo en cero). */
        manejaLoteHint: string;
        fields: {
          codigo: string;
          nombre: string;
          referencia: string;
          tipo: string;
          precio: string;
          costo: string;
          inventario: string;
          negativo: string;
          manejaLote: string;
          venta: string;
          favorito: string;
          inactivo: string;
          impuestosVenta: string;
          impuestosCompra: string;
          impuestosPlaceholder: string;
          cuentaVenta: string;
          cuentaCompra: string;
          cuentaCostoVenta: string;
          cuentaInventario: string;
          cuentaPlaceholder: string;
        };
        tipoOptions: { producto: string; servicio: string };
        validation: { required: string };
        submitCreate: string;
        submitEdit: string;
        cancel: string;
        toasts: {
          createSuccess: { title: string; desc: string };
          createError: { title: string; desc: string };
          editSuccess: { title: string; desc: string };
          editError: { title: string; desc: string };
          loadError: { title: string; desc: string };
        };
      };
      detail: {
        eyebrow: string;
        sections: {
          general: string;
          preciosImpuestos: string;
          precios: string;
          impuestos: string;
          cuentas: string;
        };
        /** Micro-encabezados de los grupos de la card de información general. */
        groups: { identificacion: string; clasificacion: string };
        /** Entradas del menú "Opciones" del detalle. */
        /** Entrada del menú "Opciones" y su subtítulo en el diálogo. */
        opciones: { imagenes: string };
        opcionesHint: { imagenes: string };
        labels: { impuestosVenta: string; impuestosCompra: string; sinImpuestos: string };
        notFound: { title: string; desc: string };
        toasts: {
          imageUploadSuccess: { title: string; desc: string };
          imageUploadError: { title: string; desc: string };
          imageRemoveSuccess: { title: string; desc: string };
          imageRemoveError: { title: string; desc: string };
        };
      };
    };
    seguridadSocial: {
      name: string;
      columns: {
        id: string;
        numero: string;
        desde: string;
        hasta: string;
        identificacion: string;
        entidad: string;
        salario: string;
        total: string;
        aprobado: string;
        anulado: string;
        contabilizado: string;
      };
      filters: { aprobado: string; anulado: string; contabilizado: string };
      /** Columnas de la tabla de lineas de la ficha. */
      detalle: { id: string; detalle: string; pago: string };
      detail: {
        sections: { general: string; montos: string; aportes: string };
        fields: {
          numero: string;
          desde: string;
          hasta: string;
          empleado: string;
          contrato: string;
          programacionDetalle: string;
          salario: string;
          baseCotizacion: string;
          basePrestacion: string;
          devengado: string;
          deduccion: string;
          total: string;
          cue: string;
        };
        verEnDian: string;
        notFound: { title: string; desc: string };
      };
    };
    sucursal: {
      name: string;
      searchPlaceholder: string;
      columns: { id: string; codigo: string; nombre: string };
      form: {
        createTitle: string;
        editTitle: string;
        createSubtitle: string;
        editSubtitle: string;
        fields: { codigo: string; nombre: string };
        validation: { required: string };
        toasts: {
          createSuccess: { title: string; desc: string };
          editSuccess: { title: string; desc: string };
          createError: { title: string; desc: string };
          editError: { title: string; desc: string };
          loadError: { title: string; desc: string };
        };
      };
      detail: {
        sections: { general: string };
        notFound: { title: string; desc: string };
        toasts: { loadError: { title: string; desc: string } };
      };
    };
    grupo: {
      name: string;
      searchPlaceholder: string;
      columns: { id: string; nombre: string; periodo: string; dias: string };
      periodos: { 1: string; 2: string };
      form: {
        createTitle: string;
        editTitle: string;
        createSubtitle: string;
        editSubtitle: string;
        fields: { nombre: string; periodo: string; periodoPlaceholder: string };
        validation: { required: string };
        toasts: {
          createSuccess: { title: string; desc: string };
          editSuccess: { title: string; desc: string };
          createError: { title: string; desc: string };
          editError: { title: string; desc: string };
          loadError: { title: string; desc: string };
        };
      };
      detail: {
        sections: { general: string };
        notFound: { title: string; desc: string };
        toasts: { loadError: { title: string; desc: string } };
      };
    };
    cargo: {
      name: string;
      searchPlaceholder: string;
      columns: { id: string; codigo: string; nombre: string; estado: string };
      form: {
        createTitle: string;
        editTitle: string;
        createSubtitle: string;
        editSubtitle: string;
        fields: { codigo: string; nombre: string; estadoInactivo: string };
        validation: { required: string };
        toasts: {
          createSuccess: { title: string; desc: string };
          editSuccess: { title: string; desc: string };
          createError: { title: string; desc: string };
          editError: { title: string; desc: string };
          loadError: { title: string; desc: string };
        };
      };
      detail: {
        sections: { general: string };
        activo: string;
        notFound: { title: string; desc: string };
        toasts: { loadError: { title: string; desc: string } };
      };
    };
    centroCosto: {
      name: string;
      searchPlaceholder: string;
      import: { title: string; subtitle: string };
      columns: { id: string; codigo: string; nombre: string; estado: string };
      form: {
        createTitle: string;
        editTitle: string;
        createSubtitle: string;
        editSubtitle: string;
        cancel: string;
        submitCreate: string;
        submitEdit: string;
        sections: { principal: string };
        sectionsHint: { principal: string };
        fields: { codigo: string; nombre: string };
        validation: { required: string };
        toasts: {
          createSuccess: { title: string; desc: string };
          editSuccess: { title: string; desc: string };
          createError: { title: string; desc: string };
          editError: { title: string; desc: string };
          loadError: { title: string; desc: string };
        };
      };
      detail: {
        sections: { general: string };
        activo: string;
        notFound: { title: string; desc: string };
        toasts: { loadError: { title: string; desc: string } };
      };
    };
    formaPago: {
      name: string;
      searchPlaceholder: string;
      columns: { id: string; nombre: string; cuenta: string };
      form: {
        createTitle: string;
        editTitle: string;
        createSubtitle: string;
        editSubtitle: string;
        fields: { nombre: string; cuenta: string; cuentaPlaceholder: string };
        validation: { required: string; maxlength: string };
        toasts: {
          createSuccess: { title: string; desc: string };
          editSuccess: { title: string; desc: string };
          createError: { title: string; desc: string };
          editError: { title: string; desc: string };
          loadError: { title: string; desc: string };
        };
      };
      detail: {
        sections: { general: string };
        notFound: { title: string; desc: string };
        toasts: { loadError: { title: string; desc: string } };
      };
    };
    itemEquivalencia: {
      name: string;
      import: { title: string; subtitle: string };
      columns: {
        id: string;
        nit: string;
        proveedor: string;
        codigo: string;
        descripcion: string;
        itemCodigo: string;
        item: string;
      };
      form: {
        createTitle: string;
        editTitle: string;
        createSubtitle: string;
        editSubtitle: string;
        fields: {
          proveedor: string;
          proveedorPlaceholder: string;
          codigo: string;
          descripcion: string;
          item: string;
          itemPlaceholder: string;
        };
        validation: { required: string; maxlength: string };
        toasts: {
          createSuccess: { title: string; desc: string };
          editSuccess: { title: string; desc: string };
          createError: { title: string; desc: string };
          editError: { title: string; desc: string };
          loadError: { title: string; desc: string };
        };
      };
      detail: {
        sections: { general: string };
        notFound: { title: string; desc: string };
        toasts: { loadError: { title: string; desc: string } };
      };
    };
    sede: {
      name: string;
      searchPlaceholder: string;
      columns: {
        id: string;
        codigo: string;
        nombre: string;
        centroCosto: string;
        cajaPlaca: string;
        cajaUbicacion: string;
        cajaTipo: string;
      };
      form: {
        createTitle: string;
        editTitle: string;
        createSubtitle: string;
        editSubtitle: string;
        fields: {
          nombre: string;
          codigo: string;
          centroCosto: string;
          centroCostoPlaceholder: string;
          cajaPlaca: string;
          cajaUbicacion: string;
          cajaTipo: string;
        };
        sections: { caja: { title: string; subtitle: string } };
        validation: { required: string; maxlength: string };
        toasts: {
          createSuccess: { title: string; desc: string };
          editSuccess: { title: string; desc: string };
          createError: { title: string; desc: string };
          editError: { title: string; desc: string };
          loadError: { title: string; desc: string };
        };
      };
      detail: {
        sections: { general: string; caja: string };
        notFound: { title: string; desc: string };
        toasts: { loadError: { title: string; desc: string } };
      };
    };
    cuenta: {
      name: string;
      searchPlaceholder: string;
      import: { title: string; subtitle: string };
      columns: {
        id: string;
        codigo: string;
        nombre: string;
        movimiento: string;
        exigeBase: string;
        exigeContacto: string;
        exigeCentroCosto: string;
      };
      form: {
        createTitle: string;
        editTitle: string;
        createSubtitle: string;
        editSubtitle: string;
        sections: { clasificacion: string; comportamiento: string };
        sectionsHint: { clasificacion: string; comportamiento: string };
        enUso: { titulo: string; hint: string };
        fields: {
          codigo: string;
          nombre: string;
          cuentaClase: string;
          cuentaGrupo: string;
          cuentaCuenta: string;
          selectPlaceholder: string;
          permiteMovimiento: string;
          exigeBase: string;
          exigeContacto: string;
          exigeCentroCosto: string;
        };
        validation: {
          required: string;
          maxlength: string;
          soloDigitos: string;
          longitudPar: string;
          noIniciaCero: string;
        };
        advertencia: {
          codigoNoCoincide: string;
          niveles: { clase: string; grupo: string; cuenta: string };
        };
        toasts: {
          createSuccess: { title: string; desc: string };
          editSuccess: { title: string; desc: string };
          createError: { title: string; desc: string };
          editError: { title: string; desc: string };
          loadError: { title: string; desc: string };
        };
      };
      detail: {
        sections: { general: string };
        groups: { identificacion: string; jerarquia: string; condiciones: string };
        fields: { codigoClase: string; codigoGrupo: string; codigoCuenta: string };
        acciones: string;
        notFound: { title: string; desc: string };
        toasts: { loadError: { title: string; desc: string } };
        traslado: {
          menuItem: string;
          title: string;
          subtitle: string;
          submit: string;
          destino: string;
          warning: string;
          fields: { cuentaOrigen: string; cuentaOrigenPlaceholder: string };
          validation: { required: string; mismaCuenta: string };
          confirm: { header: string; message: string; accept: string };
          toasts: {
            success: { title: string; desc: string };
            vacio: { title: string; desc: string };
            error: { title: string; desc: string };
          };
        };
      };
    };
    activo: {
      name: string;
      searchPlaceholder: string;
      import: { title: string; subtitle: string };
      columns: {
        id: string;
        codigo: string;
        nombre: string;
        activoGrupo: string;
        centroCosto: string;
        valorCompra: string;
        fechaCompra: string;
        fechaActivacion: string;
        fechaBaja: string;
        duracion: string;
        depreciacionInicial: string;
        depreciacionPeriodo: string;
        depreciacionSaldo: string;
      };
      form: {
        createTitle: string;
        editTitle: string;
        createSubtitle: string;
        editSubtitle: string;
        sections: { depreciacion: string; contabilidad: string };
        sectionsHint: { depreciacion: string; contabilidad: string };
        fields: {
          codigo: string;
          nombre: string;
          marca: string;
          serie: string;
          modelo: string;
          activoGrupo: string;
          centroCosto: string;
          metodoDepreciacion: string;
          duracion: string;
          valorCompra: string;
          depreciacionInicial: string;
          fechaCompra: string;
          fechaActivacion: string;
          fechaBaja: string;
          cuentaGasto: string;
          cuentaDepreciacion: string;
          selectPlaceholder: string;
          cuentaPlaceholder: string;
        };
        validation: { required: string; maxLength: string };
        toasts: {
          createSuccess: { title: string; desc: string };
          editSuccess: { title: string; desc: string };
          createError: { title: string; desc: string };
          editError: { title: string; desc: string };
          loadError: { title: string; desc: string };
        };
      };
      detail: {
        sections: { general: string; contabilizacion: string };
        groups: { identificacion: string; depreciacion: string; vida: string };
        dadoDeBaja: string;
        notFound: { title: string; desc: string };
        toasts: { loadError: { title: string; desc: string } };
      };
    };
    exogena: {
      name: string;
      confirmDelete: string;
      columns: {
        id: string;
        anio: string;
        comentario: string;
        generada: string;
        presentada: string;
      };
      form: {
        createTitle: string;
        editTitle: string;
        createSubtitle: string;
        editSubtitle: string;
        fields: { anio: string; comentario: string };
        validation: { required: string };
        toasts: {
          createSuccess: { title: string; desc: string };
          editSuccess: { title: string; desc: string };
          createError: { title: string };
          editError: { title: string };
        };
      };
      detail: {
        sections: { general: string };
        estados: { pendiente: string; generada: string; presentada: string };
        notFound: { title: string; desc: string };
      };
      formatos: {
        title: string;
        cargar: string;
        empty: string;
        loadError: string;
        columns: {
          formato: string;
          cuantiaMenor: string;
          registros: string;
          total: string;
          fechaGeneracion: string;
          presentado: string;
        };
        toasts: {
          cargados: { title: string; one: string; other: string };
          sinNuevos: { title: string; desc: string };
        };
      };
    };
    periodo: {
      name: string;
      /** 13 entradas: enero..diciembre (índices 0..11) + cierre (12). */
      meses: string[];
      panel: { emptyAnios: string; emptyTitle: string; emptySub: string };
      estados: { abierto: string; bloqueado: string; cerrado: string; inconsistencia: string };
      acciones: {
        nuevoAnio: string;
        verInconsistencias: string;
        bloquear: string;
        desbloquear: string;
        cerrar: string;
      };
      confirms: { cerrar: { header: string; message: string } };
      anioNuevo: {
        title: string;
        subtitle: string;
        field: { anio: string; anioPlaceholder: string };
        validation: { required: string; rango: string };
        submit: string;
      };
      inconsistencias: {
        title: string;
        /** Estado vacío de la tabla: lo guardado del periodo no tiene filas. */
        empty: { title: string; desc: string };
        loadError: { title: string; desc: string };
      };
      toasts: {
        bloquearSuccess: { title: string; desc: string };
        bloquearError: { title: string; desc: string };
        desbloquearSuccess: { title: string; desc: string };
        desbloquearError: { title: string; desc: string };
        cerrarSuccess: { title: string; desc: string };
        cerrarError: { title: string; desc: string };
        crearSuccess: { title: string; desc: string };
        crearError: { title: string; desc: string };
        loadError: { title: string; desc: string };
      };
    };
    empleado: {
      name: string;
      searchPlaceholder: string;
      import: { title: string; subtitle: string };
      columns: {
        id: string;
        identificacion: string;
        identificacion_abreviatura: string;
        nombre: string;
        correo: string;
        celular: string;
      };
      form: {
        createTitle: string;
        editTitle: string;
        createSubtitle: string;
        editSubtitle: string;
        sections: { banca: string };
        sectionsHint: { banca: string };
        fields: {
          identificacion: string;
          numeroIdentificacion: string;
          nombre1: string;
          nombre2: string;
          apellido1: string;
          apellido2: string;
          telefono: string;
          celular: string;
          ciudad: string;
          ciudadPlaceholder: string;
          direccion: string;
          barrio: string;
          correo: string;
          banco: string;
          bancoPlaceholder: string;
          numeroCuenta: string;
          cuentaBancoClase: string;
        };
        validation: {
          required: string;
          emailInvalid: string;
          celularInvalido: string;
          celularLongitud: string;
          numeroIdentificacionExistente: string;
        };
        toasts: {
          createSuccess: { title: string; desc: string };
          editSuccess: { title: string; desc: string };
          createError: { title: string; desc: string };
          editError: { title: string; desc: string };
          loadError: { title: string; desc: string };
        };
      };
      detail: {
        /** Micro-encabezados de los grupos de la card de información general. */
        groups: { identificacion: string; contacto: string; ubicacion: string };
        sections: { general: string; banca: string };
        /** Campos compuestos, que no salen de un solo campo del backend. */
        labels: { documento: string; nombreCompleto: string };
        notFound: { title: string; desc: string };
        toasts: { loadError: { title: string; desc: string } };
      };
    };
    credito: {
      name: string;
      searchPlaceholder: string;
      pagos: {
        title: string;
        empty: string;
        loadError: string;
        total: string;
        columns: { id: string; tipo: string; fecha: string; numero: string; deduccion: string };
      };
      columns: {
        id: string;
        identificacion: string;
        nombre: string;
        validarCuotas: string;
        concepto: string;
        inicio: string;
        total: string;
        cuota: string;
        cantidadCuotas: string;
        abono: string;
        saldo: string;
        cuotaActual: string;
        pagado: string;
        inactivo: string;
      };
      form: {
        createTitle: string;
        editTitle: string;
        createSubtitle: string;
        editSubtitle: string;
        sections: { datos: string; valores: string };
        sectionsHint: { datos: string; valores: string };
        fields: {
          contrato: string;
          contratoPlaceholder: string;
          concepto: string;
          conceptoPlaceholder: string;
          inicio: string;
          total: string;
          cuota: string;
          cantidadCuotas: string;
          cuotaHint: string;
          inactivo: string;
          aplicaPrima: string;
          aplicaCesantia: string;
          comentario: string;
        };
        plan: { exacto: string; conFinal: string };
        validation: {
          required: string;
          mayorQueCero: string;
          cuotaSuperaTotal: string;
        };
        toasts: {
          createSuccess: { title: string; desc: string };
          editSuccess: { title: string; desc: string };
          createError: { title: string; desc: string };
          editError: { title: string; desc: string };
          loadError: { title: string; desc: string };
        };
      };
      detail: {
        sections: { general: string };
        groups: { asignacion: string; saldo: string; cuotas: string };
        notFound: { title: string; desc: string };
        toasts: { loadError: { title: string; desc: string } };
      };
    };
    adicional: {
      name: string;
      searchPlaceholder: string;
      columns: {
        id: string;
        codigo: string;
        identificacion: string;
        nombre: string;
        contratoId: string;
        conceptoId: string;
        concepto: string;
        valor: string;
        detalle: string;
        aplicaDiaLaborado: string;
        inactivo: string;
      };
      form: {
        createTitle: string;
        editTitle: string;
        createSubtitle: string;
        editSubtitle: string;
        sections: { datos: string; valores: string };
        sectionsHint: { datos: string; valores: string };
        fields: {
          contrato: string;
          contratoPlaceholder: string;
          concepto: string;
          conceptoPlaceholder: string;
          valor: string;
          detalle: string;
          aplicaDiaLaborado: string;
          inactivo: string;
        };
        validation: {
          required: string;
          mayorQueCero: string;
          cuotaSuperaTotal: string;
          valorPositivo: string;
        };
        toasts: {
          createSuccess: { title: string; desc: string };
          editSuccess: { title: string; desc: string };
          createError: { title: string; desc: string };
          editError: { title: string; desc: string };
          loadError: { title: string; desc: string };
        };
      };
      detail: {
        sections: { general: string };
        groups: { asignacion: string; valores: string; condiciones: string };
        activo: string;
        notFound: { title: string; desc: string };
        toasts: { loadError: { title: string; desc: string } };
      };
    };
    novedad: {
      name: string;
      searchPlaceholder: string;
      columns: {
        id: string;
        novedadTipo: string;
        codigo: string;
        identificacion: string;
        nombre: string;
        contratoId: string;
        fechaDesde: string;
        fechaHasta: string;
        dias: string;
        total: string;
      };
      form: {
        createTitle: string;
        editTitle: string;
        createSubtitle: string;
        editSubtitle: string;
        sections: { vacaciones: string };
        sectionsHint: { vacaciones: string };
        fields: {
          novedadTipo: string;
          contrato: string;
          contratoPlaceholder: string;
          fechaDesde: string;
          fechaHasta: string;
          detalle: string;
          selectPlaceholder: string;
          novedadReferencia: string;
          fechaDesdePeriodo: string;
          fechaHastaPeriodo: string;
          diasDinero: string;
          diasDisfrutados: string;
          diasDisfrutadosReales: string;
        };
        hints: { dias: string; diasUno: string };
        validation: { required: string; min: string; maxLength: string; rangoFechas: string };
        toasts: {
          createSuccess: { title: string; desc: string };
          editSuccess: { title: string; desc: string };
          createError: { title: string; desc: string };
          editError: { title: string; desc: string };
          loadError: { title: string; desc: string };
          aprobada: { title: string; desc: string };
        };
      };
      detail: {
        sections: { general: string; vacaciones: string; empresaEntidad: string };
        groups: {
          empleado: string;
          fechas: string;
          liquidacion: string;
          dias: string;
          disfrute: string;
          dinero: string;
          empresa: string;
          entidad: string;
        };
        fields: {
          contratoId: string;
          prorroga: string;
          baseCotizacionPropuesto: string;
          baseCotizacion: string;
          diasDisfrutadosReales: string;
          pagoDiaDisfrute: string;
          pagoDisfrute: string;
          pagoDiaDinero: string;
          pagoDinero: string;
          horas: string;
          pago: string;
        };
        notFound: { title: string; desc: string };
        estados: { aprobada: string; pendiente: string };
        confirmaciones: {
          aprobar: { header: string; message: string };
          desaprobar: { header: string; message: string };
        };
        toasts: {
          loadError: { title: string; desc: string };
          aprobarSuccess: { title: string; desc: string };
          desaprobarSuccess: { title: string; desc: string };
          aprobarError: { title: string; desc: string };
          desaprobarError: { title: string; desc: string };
          interrumpirSuccess: { title: string; desc: string };
        };
        utilidades: string;
      };
      interrumpir: {
        action: string;
        title: string;
        desc: string;
        conDinero: string;
        fields: {
          fechaDesde: string;
          fechaHasta: string;
          diasDisfrutados: string;
          diasDisfrutadosReales: string;
        };
        validation: {
          required: string;
          min: string;
          maxDisfrutados: string;
          rangoFechas: string;
          mismasFechas: string;
          realesExcedenRango: string;
        };
        submit: string;
        toasts: { error: { title: string } };
      };
    };
    contrato: {
      name: string;
      searchPlaceholder: string;
      import: { title: string; subtitle: string };
      utilidades: { action: string };
      columns: {
        identificacion: string;
        empleado: string;
        contratoTipo: string;
        fechaDesde: string;
        fechaHasta: string;
        grupo: string;
        salario: string;
        terminado: string;
      };
      form: {
        createTitle: string;
        createSubtitle: string;
        editTitle: string;
        editSubtitle: string;
        cancel: string;
        submitCreate: string;
        submitEdit: string;
        sections: {
          datos: string;
          remuneracion: string;
          seguridadSocial: string;
          terminacion: string;
        };
        sectionsHint: {
          datos: string;
          remuneracion: string;
          seguridadSocial: string;
          terminacion: string;
        };
        fields: {
          contacto: string;
          contactoPlaceholder: string;
          identificacion: string;
          contratoTipo: string;
          cargo: string;
          grupo: string;
          sucursal: string;
          tiempo: string;
          fechaDesde: string;
          fechaHasta: string;
          habilitadoTurno: string;
          salario: string;
          aplicaAuxilioTransporte: string;
          salarioIntegral: string;
          tipoCosto: string;
          centroCosto: string;
          salud: string;
          entidadSalud: string;
          pension: string;
          entidadPension: string;
          entidadCesantias: string;
          entidadCaja: string;
          riesgo: string;
          tipoCotizante: string;
          subtipoCotizante: string;
          ciudadContrato: string;
          ciudadLabora: string;
          ciudadPlaceholder: string;
          motivoTerminacion: string;
          fechaUltimoPago: string;
          fechaUltimoPagoPrima: string;
          fechaUltimoPagoCesantia: string;
          fechaUltimoPagoVacacion: string;
          comentario: string;
        };
        validation: {
          required: string;
          salarioPositivo: string;
          cotizanteAprendizRequerido: string;
          cotizanteAprendizNoAplica: string;
          fechaHastaAnterior: string;
        };
        toasts: {
          createSuccess: { title: string; desc: string };
          editSuccess: { title: string; desc: string };
          createError: { title: string; desc: string };
          editError: { title: string; desc: string };
          loadError: { title: string; desc: string };
        };
      };
      terminar: {
        action: string;
        title: string;
        subtitle: string;
        submit: string;
        fields: { fecha: string; motivo: string; seleccionar: string };
        validation: { required: string; antesDelInicio: string };
        /** Resumen de la liquidación que respondió `terminar/`. */
        resultado: {
          title: string;
          subtitle: string;
          periodo: string;
          total: string;
          adiciones: string;
          deducciones: string;
          nota: string;
          cerrar: string;
        };
        toasts: {
          error: { title: string };
        };
      };
      parametrosIniciales: {
        action: string;
        title: string;
        subtitle: string;
        hint: string;
        fields: { general: string; prima: string; cesantia: string; vacacion: string };
        toasts: {
          success: { title: string; desc: string };
          error: { title: string };
        };
      };
      detail: {
        eyebrow: string;
        sections: { general: string; contabilidad: string; seguridadSocial: string };
        groups: {
          identificacion: string;
          vigencia: string;
          remuneracion: string;
          terminacion: string;
        };
        estado: { activo: string; terminado: string };
        boolean: { si: string; no: string };
        notFound: { title: string; desc: string };
        toasts: { loadError: { title: string; desc: string } };
      };
    };
    pedidoCliente: {
      name: string;
      columns: {
        id: string;
        numero: string;
        fecha: string;
        identificacion: string;
        contacto: string;
        subtotal: string;
        impuesto: string;
        total: string;
        aprobado: string;
        anulado: string;
        contabilizado: string;
      };
      filters: {
        aprobado: string;
        anulado: string;
        contabilizado: string;
      };
      form: {
        createTitle: string;
        editTitle: string;
        sectionHint: string;
        fields: {
          cliente: string;
          clientePlaceholder: string;
          fecha: string;
          sede: string;
          sedePlaceholder: string;
        };
        validation: { required: string };
        toasts: {
          createSuccess: { title: string; desc: string };
          createError: { title: string; desc: string };
          editSuccess: { title: string; desc: string };
          editError: { title: string; desc: string };
          loadError: { title: string; desc: string };
        };
      };
      detail: {
        sections: { general: string; detalles: string };
        labels: {
          numero: string;
          cliente: string;
          identificacion: string;
          fecha: string;
          sede: string;
        };
        notFound: { title: string; desc: string };
      };
    };
    remision: {
      name: string;
      columns: {
        id: string;
        numero: string;
        fecha: string;
        identificacion: string;
        contacto: string;
        subtotal: string;
        impuesto: string;
        total: string;
        aprobado: string;
        anulado: string;
        contabilizado: string;
      };
      filters: {
        aprobado: string;
        anulado: string;
        contabilizado: string;
      };
      form: {
        createTitle: string;
        editTitle: string;
        sectionHint: string;
        fields: {
          cliente: string;
          clientePlaceholder: string;
          fecha: string;
          sede: string;
          sedePlaceholder: string;
          almacen: string;
          almacenPlaceholder: string;
          asesor: string;
          asesorPlaceholder: string;
          comentario: string;
          comentarioPlaceholder: string;
        };
        validation: { required: string; comentarioMax: string };
        toasts: {
          createSuccess: { title: string; desc: string };
          createError: { title: string; desc: string };
          editSuccess: { title: string; desc: string };
          editError: { title: string; desc: string };
          loadError: { title: string; desc: string };
        };
      };
      detail: {
        sections: { general: string; detalles: string };
        labels: {
          numero: string;
          cliente: string;
          identificacion: string;
          fecha: string;
          sede: string;
          almacen: string;
          asesor: string;
          comentario: string;
        };
        notFound: { title: string; desc: string };
      };
    };
    facturaVenta: {
      name: string;
      columns: {
        id: string;
        numero: string;
        fecha: string;
        identificacion: string;
        contacto: string;
        subtotal: string;
        impuesto: string;
        total: string;
        aprobado: string;
        anulado: string;
        contabilizado: string;
        electronico: string;
      };
      filters: {
        aprobado: string;
        anulado: string;
        electronico: string;
        contabilizado: string;
      };
      form: {
        createTitle: string;
        editTitle: string;
        sectionHint: string;
        tabs: { detalles: string; pagos: string };
        fields: {
          cliente: string;
          clientePlaceholder: string;
          fecha: string;
          fechaVence: string;
          plazoPago: string;
          plazoPagoPlaceholder: string;
          sede: string;
          sedePlaceholder: string;
          almacen: string;
          almacenPlaceholder: string;
          metodoPago: string;
          metodoPagoPlaceholder: string;
          ordenCompra: string;
          ordenCompraPlaceholder: string;
          remision: string;
          remisionPlaceholder: string;
          asesor: string;
          asesorPlaceholder: string;
          resolucion: string;
          resolucionPlaceholder: string;
          comentario: string;
          comentarioPlaceholder: string;
        };
        validation: {
          required: string;
          ordenCompraMax: string;
          remisionMax: string;
          comentarioMax: string;
        };
        toasts: {
          createSuccess: { title: string; desc: string };
          createError: { title: string; desc: string };
          editSuccess: { title: string; desc: string };
          editError: { title: string; desc: string };
          loadError: { title: string; desc: string };
        };
      };
      detail: {
        sections: { general: string; detalles: string };
        labels: {
          numero: string;
          cliente: string;
          identificacion: string;
          fecha: string;
          fechaVence: string;
          plazoPago: string;
          sede: string;
          almacen: string;
          metodoPago: string;
          ordenCompra: string;
          remision: string;
          asesor: string;
          resolucion: string;
          cue: string;
          verDian: string;
          comentario: string;
        };
        notFound: { title: string; desc: string };
      };
      utilidades: {
        action: string;
        importarDetalle: string;
      };
      import: {
        title: string;
        subtitle: string;
        notice: string;
      };
    };
    facturaPos: {
      name: string;
      columns: {
        id: string;
        numero: string;
        fecha: string;
        identificacion: string;
        contacto: string;
        subtotal: string;
        impuesto: string;
        total: string;
        aprobado: string;
        anulado: string;
        contabilizado: string;
      };
      filters: {
        aprobado: string;
        anulado: string;
        electronico: string;
        contabilizado: string;
      };
    };
    /**
     * Factura POS electrónica (tipo 24). Mismo listado que la factura POS: las
     * páginas (form y detalle) las comparte la familia y viven en
     * `posDocumento`; acá solo van el nombre visible y las etiquetas del listado.
     */
    facturaPosElectronica: {
      name: string;
      columns: {
        id: string;
        numero: string;
        fecha: string;
        identificacion: string;
        contacto: string;
        subtotal: string;
        impuesto: string;
        total: string;
        aprobado: string;
        anulado: string;
        contabilizado: string;
        electronico: string;
      };
      filters: {
        aprobado: string;
        anulado: string;
        electronico: string;
        contabilizado: string;
      };
    };
    /**
     * Cuenta de cobro (tipo 17). Documento de la familia POS (cabecera + detalles
     * + pagos) pero sin efecto de inventario ni transmisión electrónica; las
     * páginas las comparte la familia y viven en `posDocumento`. Acá solo van el
     * nombre visible y las etiquetas del listado.
     */
    cuentaCobro: {
      name: string;
      columns: {
        id: string;
        numero: string;
        fecha: string;
        identificacion: string;
        contacto: string;
        subtotal: string;
        impuesto: string;
        total: string;
        aprobado: string;
        anulado: string;
        contabilizado: string;
      };
      filters: {
        aprobado: string;
        anulado: string;
        contabilizado: string;
      };
    };
    /**
     * Textos del **form y la ficha compartidos por la familia POS** (factura POS,
     * factura POS electrónica…). El nombre del documento no vive acá: lo resuelve
     * cada página desde el `displayNameKey` de su `DocumentEntityConfig`.
     */
    /** Nota crédito de venta (tipo 2). Listado; form/ficha en `notaVenta`. */
    notaCredito: {
      name: string;
      columns: {
        id: string;
        numero: string;
        fecha: string;
        identificacion: string;
        contacto: string;
        subtotal: string;
        impuesto: string;
        total: string;
        aprobado: string;
        anulado: string;
        contabilizado: string;
        electronico: string;
      };
      filters: { aprobado: string; anulado: string; electronico: string; contabilizado: string };
    };
    /** Nota débito de venta (tipo 3). Listado; form/ficha en `notaVenta`. */
    notaDebito: {
      name: string;
      columns: {
        id: string;
        numero: string;
        fecha: string;
        identificacion: string;
        contacto: string;
        subtotal: string;
        impuesto: string;
        total: string;
        aprobado: string;
        anulado: string;
        contabilizado: string;
        electronico: string;
      };
      filters: { aprobado: string; anulado: string; electronico: string; contabilizado: string };
    };
    /** Nota de ajuste POS (tipo 36). Listado; form/ficha en `notaVenta`. */
    notaAjustePos: {
      name: string;
      columns: {
        id: string;
        numero: string;
        fecha: string;
        identificacion: string;
        contacto: string;
        subtotal: string;
        impuesto: string;
        total: string;
        aprobado: string;
        anulado: string;
        contabilizado: string;
        electronico: string;
      };
      filters: { aprobado: string; anulado: string; electronico: string; contabilizado: string };
    };
    /** Devolución POS (tipo 37). Listado sin «Ele»: no se emite. Form/ficha en `notaVenta`. */
    devolucionPos: {
      name: string;
      columns: {
        id: string;
        numero: string;
        fecha: string;
        identificacion: string;
        contacto: string;
        subtotal: string;
        impuesto: string;
        total: string;
        aprobado: string;
        anulado: string;
        contabilizado: string;
      };
      filters: { aprobado: string; anulado: string; contabilizado: string };
    };
    /**
     * Textos del **form y la ficha compartidos por las notas de venta** (nota
     * crédito, nota débito). El nombre del documento no vive acá: lo resuelve cada
     * página desde el `displayNameKey` de su `DocumentEntityConfig`.
     */
    notaVenta: {
      form: {
        createHint: string;
        editHint: string;
        tabs: { detalles: string; pagos: string };
        fields: {
          cliente: string;
          clientePlaceholder: string;
          fecha: string;
          documentoReferencia: string;
          documentoReferenciaPlaceholder: string;
          documentoReferenciaDisabled: string;
          documentoReferenciaEmpty: string;
          sede: string;
          sedePlaceholder: string;
          almacen: string;
          almacenPlaceholder: string;
          metodoPago: string;
          metodoPagoPlaceholder: string;
          conceptoCorreccion: string;
          conceptoCorreccionPlaceholder: string;
          comentario: string;
          comentarioPlaceholder: string;
        };
        validation: { required: string; comentarioMax: string };
        toasts: {
          createSuccess: { title: string; desc: string };
          createError: { title: string; desc: string };
          editSuccess: { title: string; desc: string };
          editError: { title: string; desc: string };
          loadError: { title: string; desc: string };
        };
      };
      detail: {
        sections: { general: string; detalles: string; pagos: string };
        labels: {
          numero: string;
          cliente: string;
          identificacion: string;
          fecha: string;
          documentoReferencia: string;
          sede: string;
          almacen: string;
          metodoPago: string;
          conceptoCorreccion: string;
          cue: string;
          verDian: string;
          comentario: string;
        };
        notFound: { title: string; desc: string };
      };
    };
    /**
     * Sección de pagos compartida (`<app-documento-pagos>`): factura POS, nota
     * crédito de venta y demás documentos que se cobran en el acto.
     */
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
    posDocumento: {
      form: {
        createHint: string;
        editHint: string;
        /** Ayuda de la sección de pagos, matiz propio del POS (cobro en el acto). */
        pagosHint: string;
        tabs: { detalles: string; pagos: string };
        fields: {
          cliente: string;
          clientePlaceholder: string;
          fecha: string;
          fechaVence: string;
          plazoPago: string;
          plazoPagoPlaceholder: string;
          sede: string;
          sedePlaceholder: string;
          almacen: string;
          almacenPlaceholder: string;
          metodoPago: string;
          metodoPagoPlaceholder: string;
          asesor: string;
          asesorPlaceholder: string;
          ordenCompra: string;
          ordenCompraPlaceholder: string;
          comentario: string;
          comentarioPlaceholder: string;
        };
        validation: { required: string; ordenCompraMax: string; comentarioMax: string };
        toasts: {
          createSuccess: { title: string; desc: string };
          createError: { title: string; desc: string };
          editSuccess: { title: string; desc: string };
          editError: { title: string; desc: string };
          loadError: { title: string; desc: string };
        };
      };
      detail: {
        sections: { general: string; detalles: string; pagos: string };
        labels: {
          numero: string;
          cliente: string;
          identificacion: string;
          fecha: string;
          fechaVence: string;
          plazoPago: string;
          sede: string;
          almacen: string;
          metodoPago: string;
          asesor: string;
          ordenCompra: string;
          cue: string;
          verDian: string;
          comentario: string;
        };
        notFound: { title: string; desc: string };
      };
    };
    facturaVentaRecurrente: {
      name: string;
      columns: {
        id: string;
        fecha: string;
        identificacion: string;
        contacto: string;
        subtotal: string;
        impuesto: string;
        total: string;
      };
      form: {
        createTitle: string;
        editTitle: string;
        sectionHint: string;
        fields: {
          cliente: string;
          clientePlaceholder: string;
          plazoPago: string;
          plazoPagoPlaceholder: string;
          sede: string;
          sedePlaceholder: string;
          almacen: string;
          almacenPlaceholder: string;
          metodoPago: string;
          metodoPagoPlaceholder: string;
          ordenCompra: string;
          remision: string;
          asesor: string;
          asesorPlaceholder: string;
          comentario: string;
        };
        validation: { required: string };
        toasts: {
          createSuccess: { title: string; desc: string };
          createError: { title: string; desc: string };
          editSuccess: { title: string; desc: string };
          editError: { title: string; desc: string };
          loadError: { title: string; desc: string };
        };
      };
      detail: {
        sections: { general: string; detalles: string };
        labels: {
          cliente: string;
          identificacion: string;
          plazoPago: string;
          sede: string;
          almacen: string;
          metodoPago: string;
          asesor: string;
          comentario: string;
          ordenCompra: string;
          remision: string;
        };
        notFound: { title: string; desc: string };
      };
    };
    facturaCompra: {
      name: string;
      columns: {
        id: string;
        numero: string;
        fecha: string;
        identificacion: string;
        proveedor: string;
        subtotal: string;
        impuesto: string;
        total: string;
        aprobado: string;
        anulado: string;
        contabilizado: string;
      };
      filters: {
        aprobado: string;
        anulado: string;
        contabilizado: string;
      };
      form: {
        createTitle: string;
        editTitle: string;
        sectionHint: string;
        fields: {
          proveedor: string;
          proveedorPlaceholder: string;
          fecha: string;
          fechaVence: string;
          plazoPago: string;
          plazoPagoPlaceholder: string;
          sede: string;
          sedePlaceholder: string;
          almacen: string;
          almacenPlaceholder: string;
          centroCosto: string;
          centroCostoPlaceholder: string;
          formaPago: string;
          formaPagoPlaceholder: string;
          ordenCompra: string;
          comentario: string;
        };
        tabs: { detalles: string; cuentas: string };
        validation: { required: string };
        toasts: {
          createSuccess: { title: string; desc: string };
          createError: { title: string; desc: string };
          editSuccess: { title: string; desc: string };
          editError: { title: string; desc: string };
          loadError: { title: string; desc: string };
        };
      };
      detail: {
        sections: { general: string; detalles: string; cuentas: string };
        labels: {
          numero: string;
          proveedor: string;
          identificacion: string;
          fecha: string;
          fechaVence: string;
          plazoPago: string;
          sede: string;
          almacen: string;
          centroCosto: string;
          formaPago: string;
          ordenCompra: string;
          comentario: string;
        };
        notFound: { title: string; desc: string };
      };
      utilidades: {
        action: string;
        importarDetalle: string;
      };
      import: {
        title: string;
        subtitle: string;
        notice: string;
      };
    };
    documentoSoporte: {
      name: string;
      columns: {
        id: string;
        numero: string;
        fecha: string;
        identificacion: string;
        proveedor: string;
        subtotal: string;
        impuesto: string;
        total: string;
        aprobado: string;
        anulado: string;
        contabilizado: string;
        electronico: string;
      };
      filters: {
        aprobado: string;
        anulado: string;
        contabilizado: string;
        electronico: string;
      };
      form: {
        createTitle: string;
        editTitle: string;
        sectionHint: string;
        fields: {
          proveedor: string;
          proveedorPlaceholder: string;
          fecha: string;
          fechaVence: string;
          plazoPago: string;
          plazoPagoPlaceholder: string;
          metodoPago: string;
          metodoPagoPlaceholder: string;
          formaPago: string;
          formaPagoPlaceholder: string;
          resolucion: string;
          resolucionPlaceholder: string;
          sede: string;
          sedePlaceholder: string;
          almacen: string;
          almacenPlaceholder: string;
          centroCosto: string;
          centroCostoPlaceholder: string;
          ordenCompra: string;
          comentario: string;
        };
        validation: { required: string };
        toasts: {
          createSuccess: { title: string; desc: string };
          createError: { title: string; desc: string };
          editSuccess: { title: string; desc: string };
          editError: { title: string; desc: string };
          loadError: { title: string; desc: string };
        };
      };
      detail: {
        sections: { general: string; detalles: string };
        labels: {
          numero: string;
          proveedor: string;
          identificacion: string;
          fecha: string;
          fechaVence: string;
          plazoPago: string;
          sede: string;
          almacen: string;
          centroCosto: string;
          metodoPago: string;
          formaPago: string;
          resolucion: string;
          ordenCompra: string;
          cue: string;
          verDian: string;
          comentario: string;
        };
        notFound: { title: string; desc: string };
      };
    };
    notaCreditoCompra: {
      name: string;
      columns: {
        id: string;
        numero: string;
        fecha: string;
        identificacion: string;
        proveedor: string;
        subtotal: string;
        impuesto: string;
        total: string;
        aprobado: string;
        anulado: string;
        contabilizado: string;
      };
      filters: {
        aprobado: string;
        anulado: string;
        contabilizado: string;
      };
      form: {
        createTitle: string;
        editTitle: string;
        sectionHint: string;
        fields: {
          proveedor: string;
          proveedorPlaceholder: string;
          fecha: string;
          documentoReferencia: string;
          documentoReferenciaPlaceholder: string;
          documentoReferenciaDisabled: string;
          documentoReferenciaEmpty: string;
          centroCosto: string;
          centroCostoPlaceholder: string;
          comentario: string;
        };
        validation: { required: string };
        toasts: {
          createSuccess: { title: string; desc: string };
          createError: { title: string; desc: string };
          editSuccess: { title: string; desc: string };
          editError: { title: string; desc: string };
          loadError: { title: string; desc: string };
        };
      };
      detail: {
        sections: { general: string; detalles: string };
        labels: {
          numero: string;
          proveedor: string;
          identificacion: string;
          fecha: string;
          documentoReferencia: string;
          centroCosto: string;
          comentario: string;
        };
        notFound: { title: string; desc: string };
      };
    };
    notaDebitoCompra: {
      name: string;
      columns: {
        id: string;
        numero: string;
        fecha: string;
        identificacion: string;
        proveedor: string;
        subtotal: string;
        impuesto: string;
        total: string;
        aprobado: string;
        anulado: string;
        contabilizado: string;
      };
      filters: {
        aprobado: string;
        anulado: string;
        contabilizado: string;
      };
      form: {
        createTitle: string;
        editTitle: string;
        sectionHint: string;
        fields: {
          proveedor: string;
          proveedorPlaceholder: string;
          fecha: string;
          documentoReferencia: string;
          documentoReferenciaPlaceholder: string;
          documentoReferenciaDisabled: string;
          documentoReferenciaEmpty: string;
          centroCosto: string;
          centroCostoPlaceholder: string;
          comentario: string;
        };
        validation: { required: string };
        toasts: {
          createSuccess: { title: string; desc: string };
          createError: { title: string; desc: string };
          editSuccess: { title: string; desc: string };
          editError: { title: string; desc: string };
          loadError: { title: string; desc: string };
        };
      };
      detail: {
        sections: { general: string; detalles: string };
        labels: {
          numero: string;
          proveedor: string;
          identificacion: string;
          fecha: string;
          documentoReferencia: string;
          centroCosto: string;
          comentario: string;
        };
        notFound: { title: string; desc: string };
      };
    };
    facturaCompraRecurrente: {
      name: string;
      columns: {
        id: string;
        fecha: string;
        identificacion: string;
        proveedor: string;
        subtotal: string;
        impuesto: string;
        total: string;
      };
      form: {
        createTitle: string;
        editTitle: string;
        sectionHint: string;
        fields: {
          proveedor: string;
          proveedorPlaceholder: string;
          fecha: string;
          plazoPago: string;
          plazoPagoPlaceholder: string;
          formaPago: string;
          formaPagoPlaceholder: string;
          centroCosto: string;
          centroCostoPlaceholder: string;
          sede: string;
          sedePlaceholder: string;
          almacen: string;
          almacenPlaceholder: string;
          ordenCompra: string;
          comentario: string;
        };
        tabs: { detalles: string; cuentas: string };
        validation: { required: string };
        toasts: {
          createSuccess: { title: string; desc: string };
          createError: { title: string; desc: string };
          editSuccess: { title: string; desc: string };
          editError: { title: string; desc: string };
          loadError: { title: string; desc: string };
        };
      };
      detail: {
        sections: { general: string; detalles: string; cuentas: string };
        labels: {
          proveedor: string;
          identificacion: string;
          plazoPago: string;
          formaPago: string;
          centroCosto: string;
          sede: string;
          almacen: string;
          ordenCompra: string;
          comentario: string;
        };
        notFound: { title: string; desc: string };
      };
    };
    notaAjuste: {
      name: string;
      columns: {
        id: string;
        numero: string;
        fecha: string;
        identificacion: string;
        proveedor: string;
        subtotal: string;
        impuesto: string;
        total: string;
        aprobado: string;
        anulado: string;
        contabilizado: string;
        electronico: string;
      };
      filters: {
        aprobado: string;
        anulado: string;
        electronico: string;
        contabilizado: string;
      };
      form: {
        createTitle: string;
        editTitle: string;
        sectionHint: string;
        fields: {
          proveedor: string;
          proveedorPlaceholder: string;
          fecha: string;
          documentoReferencia: string;
          documentoReferenciaPlaceholder: string;
          documentoReferenciaDisabled: string;
          documentoReferenciaEmpty: string;
          plazoPago: string;
          plazoPagoPlaceholder: string;
          metodoPago: string;
          metodoPagoPlaceholder: string;
          conceptoCorreccion: string;
          conceptoCorreccionPlaceholder: string;
          centroCosto: string;
          centroCostoPlaceholder: string;
          ordenCompra: string;
          comentario: string;
        };
        validation: { required: string };
        toasts: {
          createSuccess: { title: string; desc: string };
          createError: { title: string; desc: string };
          editSuccess: { title: string; desc: string };
          editError: { title: string; desc: string };
          loadError: { title: string; desc: string };
        };
      };
      detail: {
        sections: { general: string; detalles: string };
        labels: {
          numero: string;
          proveedor: string;
          identificacion: string;
          fecha: string;
          documentoReferencia: string;
          plazoPago: string;
          metodoPago: string;
          conceptoCorreccion: string;
          centroCosto: string;
          ordenCompra: string;
          cue: string;
          verDian: string;
          comentario: string;
        };
        notFound: { title: string; desc: string };
      };
    };
    pago: {
      name: string;
      columns: {
        id: string;
        numero: string;
        fecha: string;
        identificacion: string;
        cliente: string;
        total: string;
        aprobado: string;
        anulado: string;
        contabilizado: string;
      };
      filters: {
        aprobado: string;
        anulado: string;
        contabilizado: string;
      };
      form: {
        createTitle: string;
        editTitle: string;
        sectionHint: string;
        fields: {
          cliente: string;
          clientePlaceholder: string;
          fecha: string;
          cuentaBanco: string;
          cuentaBancoPlaceholder: string;
          comentario: string;
        };
        validation: { required: string };
        toasts: {
          createSuccess: { title: string; desc: string };
          createError: { title: string; desc: string };
          editSuccess: { title: string; desc: string };
          editError: { title: string; desc: string };
          loadError: { title: string; desc: string };
          negativeTotal: { title: string; desc: string };
        };
      };
      detail: {
        sections: { general: string; detalles: string };
        labels: {
          numero: string;
          cliente: string;
          identificacion: string;
          fecha: string;
          cuentaBanco: string;
          comentario: string;
        };
        notFound: { title: string; desc: string };
      };
    };
    saldoInicial: {
      name: string;
      columns: {
        id: string;
        numero: string;
        fecha: string;
        identificacion: string;
        contacto: string;
        total: string;
        aprobado: string;
        anulado: string;
        contabilizado: string;
      };
      filters: {
        aprobado: string;
        anulado: string;
        contabilizado: string;
      };
    };
    cierre: {
      name: string;
      columns: {
        id: string;
        numero: string;
        fecha: string;
        identificacion: string;
        contacto: string;
        total: string;
        aprobado: string;
        anulado: string;
        contabilizado: string;
      };
      filters: {
        aprobado: string;
        anulado: string;
        contabilizado: string;
      };
      form: {
        createTitle: string;
        editTitle: string;
        sectionHint: string;
        sections: { lineas: string };
        lineasHint: string;
        cargar: string;
        eliminarTodos: string;
        confirmDeleteAll: { header: string; message: string };
        fields: {
          contacto: string;
          contactoPlaceholder: string;
          fecha: string;
          centroCosto: string;
          centroCostoPlaceholder: string;
          comentario: string;
        };
        validation: { required: string; noEs31Diciembre: string };
        toasts: {
          createSuccess: { title: string; desc: string };
          createError: { title: string; desc: string };
          editSuccess: { title: string; desc: string };
          editError: { title: string; desc: string };
          loadError: { title: string; desc: string };
          cargarSuccess: { title: string; desc: string };
          cargarError: { title: string; desc: string };
          deleteAllSuccess: { title: string; desc: string };
          deleteAllError: { title: string; desc: string };
        };
      };
      cargar: {
        modalHeader: string;
        modalSubtitle: string;
        submit: string;
        fields: { cuentaDesde: string; cuentaHasta: string; cuentaCierre: string };
        validation: { required: string };
      };
      detail: {
        sections: { general: string; lineas: string };
        labels: {
          numero: string;
          contacto: string;
          identificacion: string;
          fecha: string;
          centroCosto: string;
          comentario: string;
        };
        notFound: { title: string; desc: string };
      };
    };
    depreciacion: {
      name: string;
      columns: {
        id: string;
        numero: string;
        fecha: string;
        identificacion: string;
        contacto: string;
        total: string;
        aprobado: string;
        anulado: string;
        contabilizado: string;
      };
      filters: {
        aprobado: string;
        anulado: string;
        contabilizado: string;
      };
      form: {
        createTitle: string;
        editTitle: string;
        sectionHint: string;
        sections: { activos: string };
        activosHint: string;
        cargarActivos: string;
        confirmReload: { header: string; message: string };
        fields: {
          contacto: string;
          contactoPlaceholder: string;
          fecha: string;
          centroCosto: string;
          centroCostoPlaceholder: string;
          comentario: string;
        };
        validation: { required: string };
        toasts: {
          createSuccess: { title: string; desc: string };
          createError: { title: string; desc: string };
          editSuccess: { title: string; desc: string };
          editError: { title: string; desc: string };
          loadError: { title: string; desc: string };
          cargarSuccess: { title: string; desc: string };
          cargarVacio: { title: string; desc: string };
          cargarError: { title: string; desc: string };
          limpiarError: { title: string; desc: string };
        };
      };
      detail: {
        sections: { general: string; activos: string };
        labels: {
          numero: string;
          contacto: string;
          identificacion: string;
          fecha: string;
          centroCosto: string;
          comentario: string;
        };
        notFound: { title: string; desc: string };
      };
    };
    depreciacionLinea: {
      empty: string;
      removeLine: string;
      confirmDeleteLine: string;
      total: string;
      columns: {
        linea: string;
        activo: string;
        codigo: string;
        nombre: string;
        dias: string;
        valor: string;
        acciones: string;
      };
    };
    asiento: {
      name: string;
      columns: {
        id: string;
        numero: string;
        fecha: string;
        soporte: string;
        identificacion: string;
        contacto: string;
        total: string;
        aprobado: string;
        anulado: string;
        contabilizado: string;
      };
      filters: {
        aprobado: string;
        anulado: string;
        contabilizado: string;
      };
      form: {
        createTitle: string;
        editTitle: string;
        sectionHint: string;
        fields: {
          contacto: string;
          contactoPlaceholder: string;
          fecha: string;
          soporte: string;
          soportePlaceholder: string;
          comprobante: string;
          comprobantePlaceholder: string;
          centroCosto: string;
          centroCostoPlaceholder: string;
          centroCostoHint: string;
          comentario: string;
        };
        validation: { required: string };
        toasts: {
          createSuccess: { title: string; desc: string };
          createError: { title: string; desc: string };
          editSuccess: { title: string; desc: string };
          editError: { title: string; desc: string };
          loadError: { title: string; desc: string };
          unbalanced: { title: string; desc: string };
        };
      };
      detail: {
        sections: { general: string; detalles: string };
        labels: {
          numero: string;
          contacto: string;
          identificacion: string;
          fecha: string;
          soporte: string;
          comprobante: string;
          centroCosto: string;
          comentario: string;
        };
        notFound: { title: string; desc: string };
      };
      utilidades: {
        action: string;
        importarDetalle: string;
      };
      import: {
        title: string;
        subtitle: string;
        notice: string;
      };
    };
    egreso: {
      name: string;
      columns: {
        id: string;
        numero: string;
        fecha: string;
        identificacion: string;
        proveedor: string;
        total: string;
        aprobado: string;
        anulado: string;
        contabilizado: string;
      };
      filters: {
        aprobado: string;
        anulado: string;
        contabilizado: string;
      };
      form: {
        createTitle: string;
        editTitle: string;
        sectionHint: string;
        fields: {
          proveedor: string;
          proveedorPlaceholder: string;
          fecha: string;
          cuentaBanco: string;
          cuentaBancoPlaceholder: string;
          comentario: string;
        };
        validation: { required: string };
        toasts: {
          createSuccess: { title: string; desc: string };
          createError: { title: string; desc: string };
          editSuccess: { title: string; desc: string };
          editError: { title: string; desc: string };
          loadError: { title: string; desc: string };
          negativeTotal: { title: string; desc: string };
        };
      };
      detail: {
        sections: { general: string; detalles: string };
        labels: {
          numero: string;
          proveedor: string;
          identificacion: string;
          fecha: string;
          cuentaBanco: string;
          comentario: string;
        };
        notFound: { title: string; desc: string };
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
    comercialDetalle: {
      cargarReferencia: {
        button: string;
        confirmHeader: string;
        confirmMessage: string;
        /** Variante cuando también se reemplazan los pagos (documentos POS). */
        confirmMessageConPagos: string;
        confirmAccept: string;
        toasts: {
          success: { title: string; desc: string };
          successConPagos: { title: string; desc: string };
          sinLineas: { title: string; desc: string };
          error: { title: string; desc: string };
        };
      };
      title: string;
      hint: string;
      empty: string;
      cargando: string;
      addLine: string;
      removeLine: string;
      pendingSuffix: string;
      leaveHeader: string;
      leaveMessage: string;
      leaveConfirm: string;
      impuestosTitle: string;
      impuestosAdd: string;
      impuestosRemove: string;
      impuestosBuscar: string;
      itemPlaceholder: string;
      detallePlaceholder: string;
      almacenPlaceholder: string;
      centroCostoPlaceholder: string;
      confirmDeleteLine: string;
      confirmDeleteLines: string;
      removeSelected: string;
      selectLine: string;
      selectAllLines: string;
      createItem: string;
      extraerIva: { title: string; baseLabel: string; apply: string };
      aiu: {
        menuLabel: string;
        title: string;
        subtitle: string;
        configIncompleta: string;
        fields: {
          itemBase: string;
          valorBase: string;
          item: string;
          porcentaje: string;
          valor: string;
        };
        conceptos: { administracion: string; imprevisto: string; utilidad: string };
        total: string;
        submit: string;
        validation: { required: string; valorMin: string; porcentajeRango: string };
        toasts: {
          success: { title: string; desc: string };
          error: { title: string; desc: string };
        };
      };
      scanner: {
        placeholder: string;
        notFound: { title: string; desc: string };
        ambiguous: { title: string; desc: string };
      };
      columns: {
        linea: string;
        ref: string;
        item: string;
        almacen: string;
        centroCosto: string;
        cantidad: string;
        lotes: string;
        precio: string;
        descuento: string;
        subtotal: string;
        impuesto: string;
        neto: string;
        detalle: string;
        acciones: string;
      };
      resumen: {
        subtotal: string;
        descuento: string;
        /** Pie de conteo del resumen («2 líneas · 140 unidades»). */
        conteo: { linea: string; lineas: string; unidad: string; unidades: string };
        totalImpuestos: string;
        total: string;
      };
      toasts: {
        lineSaveError: { title: string; desc: string };
        loadError: { title: string; desc: string };
        incompleteLines: { title: string; desc: string };
      };
    };
    entrada: {
      name: string;
      columns: {
        id: string;
        numero: string;
        fecha: string;
        identificacion: string;
        contacto: string;
        total: string;
        aprobado: string;
        anulado: string;
        contabilizado: string;
      };
      filters: {
        aprobado: string;
        anulado: string;
        contabilizado: string;
      };
    };
    salida: {
      name: string;
      columns: {
        id: string;
        numero: string;
        fecha: string;
        identificacion: string;
        contacto: string;
        total: string;
        aprobado: string;
        anulado: string;
        contabilizado: string;
      };
      filters: {
        aprobado: string;
        anulado: string;
        contabilizado: string;
      };
    };
    traslado: {
      name: string;
      columns: {
        id: string;
        numero: string;
        fecha: string;
        identificacion: string;
        contacto: string;
        total: string;
        aprobado: string;
        anulado: string;
        contabilizado: string;
      };
      filters: {
        aprobado: string;
        anulado: string;
        contabilizado: string;
      };
    };
    movimientoContable: {
      name: string;
      import: { title: string; subtitle: string };
      eliminarSaldoInicial: {
        action: string;
        title: string;
        subtitle: string;
        fields: { comprobante: string; comprobantePlaceholder: string; numero: string };
        validation: { required: string };
        warning: string;
        submit: string;
        toasts: {
          success: { title: string; desc: string };
          vacio: { title: string; desc: string };
          error: { title: string; desc: string };
        };
      };
      columns: {
        id: string;
        numero: string;
        comprobante: string;
        fecha: string;
        contacto: string;
        identificacion: string;
        cuenta: string;
        centroCosto: string;
        debito: string;
        credito: string;
        base: string;
        detalle: string;
      };
    };
    movimientoInventario: {
      form: {
        createHint: string;
        editHint: string;
        fields: {
          contacto: string;
          contactoPlaceholder: string;
          almacen: string;
          almacenPlaceholder: string;
          fecha: string;
          comentario: string;
        };
        validation: { required: string };
        toasts: {
          createSuccess: { title: string; desc: string };
          createError: { title: string; desc: string };
          editSuccess: { title: string; desc: string };
          editError: { title: string; desc: string };
          loadError: { title: string; desc: string };
        };
      };
      detail: {
        sections: { general: string; detalles: string };
        labels: {
          numero: string;
          contacto: string;
          identificacion: string;
          almacen: string;
          fecha: string;
          comentario: string;
        };
        notFound: { title: string; desc: string };
      };
      utilidades: {
        action: string;
        importarDetalle: string;
      };
      import: {
        title: string;
        subtitle: string;
        notice: string;
      };
    };
    /** Lotes de una línea de documento (ítems que manejan lote). */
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
      resumen: {
        vence: string;
        /** `{n}`: lotes que no caben bajo el ítem. */
        verMas: string;
        /** `{n}`: lotes de la línea. */
        titulo: string;
        lote: string;
        cantidad: string;
        venceColumna: string;
      };
    };
    inventarioDetalle: {
      title: string;
      hint: string;
      empty: string;
      addLine: string;
      removeLine: string;
      saveLine: string;
      saveAll: string;
      pendingSuffix: string;
      leaveHeader: string;
      leaveMessage: string;
      leaveConfirm: string;
      itemPlaceholder: string;
      almacenPlaceholder: string;
      confirmDeleteLine: string;
      columns: {
        linea: string;
        item: string;
        almacen: string;
        operacion: string;
        cantidad: string;
        lotes: string;
        costo: string;
        total: string;
        acciones: string;
      };
      /** Sentido del movimiento por línea; solo lo usa el traslado. */
      operaciones: {
        suma: string;
        resta: string;
      };
      resumen: {
        cantidad: string;
        subtotal: string;
        total: string;
      };
      toasts: {
        lineSaveSuccess: { title: string; desc: string };
        lineSaveError: { title: string; desc: string };
        allSaved: { title: string; desc: string };
        incompleteLines: { title: string; desc: string };
      };
    };
    cuentaDetalle: {
      empty: string;
      addLine: string;
      removeLine: string;
      pendingSuffix: string;
      cuentaPlaceholder: string;
      contactoPlaceholder: string;
      centroCostoPlaceholder: string;
      detallePlaceholder: string;
      baseExigida: string;
      contactoExigido: string;
      centroCostoExigido: string;
      confirmDeleteLine: string;
      naturaleza: { debito: string; credito: string };
      columns: {
        id: string;
        numero: string;
        documento: string;
        documentoTipo: string;
        cuenta: string;
        contacto: string;
        naturaleza: string;
        centroCosto: string;
        valor: string;
        base: string;
        subtotal: string;
        neto: string;
        detalle: string;
        acciones: string;
      };
      resumen: { debitos: string; creditos: string; total: string; diferencia: string };
      toasts: {
        lineSaveError: { title: string; desc: string };
      };
    };
    contratoServicio: {
      name: string;
      columns: {
        id: string;
        numero: string;
        fecha: string;
        identificacion: string;
        contacto: string;
        horas: string;
        horasDiurnas: string;
        horasNocturnas: string;
        subtotal: string;
        impuesto: string;
        total: string;
        aprobado: string;
        anulado: string;
        electronico: string;
        contabilizado: string;
      };
      filters: {
        aprobado: string;
        anulado: string;
        electronico: string;
        contabilizado: string;
      };
    };
    pedidoServicio: {
      name: string;
      columns: {
        id: string;
        numero: string;
        fecha: string;
        identificacion: string;
        contacto: string;
        horas: string;
        horasDiurnas: string;
        horasNocturnas: string;
        subtotal: string;
        impuesto: string;
        total: string;
        aprobado: string;
        anulado: string;
        electronico: string;
        contabilizado: string;
      };
      filters: {
        aprobado: string;
        anulado: string;
        electronico: string;
        contabilizado: string;
      };
    };
    pendienteFacturar: {
      name: string;
      columns: {
        id: string;
        numero: string;
        fecha: string;
        cod: string;
        puesto: string;
        item: string;
        modalidad: string;
        cantidad: string;
        horas: string;
        horasDiurnas: string;
        horasNocturnas: string;
        valor: string;
        total: string;
        afectado: string;
        valorPendiente: string;
      };
    };
    programacion: {
      name: string;
      columns: {
        id: string;
        nombre: string;
        pagoTipo: string;
        grupo: string;
        periodo: string;
        fechaDesde: string;
        fechaHasta: string;
        dias: string;
        contratos: string;
        total: string;
        generado: string;
        aprobado: string;
      };
      estados: { borrador: string; generada: string; aprobada: string };
      form: {
        createTitle: string;
        editTitle: string;
        sectionHint: string;
        conceptosHint: string;
        sections: { conceptos: string };
        fields: {
          pagoTipo: string;
          grupo: string;
          grupoHint: string;
          nombre: string;
          nombrePlaceholder: string;
          fechaDesde: string;
          fechaHasta: string;
          comentario: string;
          seleccionar: string;
        };
        validation: {
          required: string;
          rangoInvalido: string;
          /** `{requeridos}` y `{duracion}`: días que debe durar el rango y los que dura. */
          duracionPeriodo: string;
          /** `{fecha}`: la fecha hasta que cierra el periodo. */
          usarFechaSugerida: string;
          usarFechaSugeridaTitle: string;
        };
        toasts: {
          createSuccess: { title: string; desc: string };
          createError: { title: string; desc: string };
          editSuccess: { title: string; desc: string };
          editError: { title: string; desc: string };
          loadError: { title: string; desc: string };
          noEditable: { title: string; desc: string };
        };
      };
      resumen: {
        conceptos: string;
        sinConceptos: string;
        labels: {
          id: string;
          nombre: string;
          fechaDesde: string;
          fechaHasta: string;
          pagoTipo: string;
          grupo: string;
          periodo: string;
          dias: string;
          contratos: string;
          devengado: string;
          deduccion: string;
          total: string;
          comentario: string;
        };
      };
      workspace: {
        tabs: { renglones: string; adicionales: string };
        renglonesHint: string;
        adicionalesHint: string;
        notFound: { title: string; desc: string };
      };
      editarRenglon: {
        title: string;
        subtitle: string;
        diasTransporte: string;
        salario: string;
        salarioPromedio: string;
        cesantiaPropuesta: string;
        interesPropuesto: string;
        primaPropuesta: string;
        banderasHint: string;
        sections: { horas: string; banderas: string };
        horas: {
          diurna: string;
          nocturna: string;
          festiva_diurna: string;
          festiva_nocturna: string;
          extra_diurna: string;
          extra_nocturna: string;
          extra_festiva_diurna: string;
          extra_festiva_nocturna: string;
          recargo_nocturno: string;
          recargo_festivo_diurno: string;
          recargo_festivo_nocturno: string;
        };
        banderas: {
          pago_horas: string;
          pago_auxilio_transporte: string;
          pago_incapacidad: string;
          pago_licencia: string;
          pago_vacacion: string;
          descuento_salud: string;
          descuento_pension: string;
          descuento_fondo_solidaridad: string;
          descuento_retencion_fuente: string;
          descuento_credito: string;
          descuento_embargo: string;
          adicional: string;
        };
        toasts: {
          success: { title: string; desc: string };
          error: { title: string; desc: string };
          loadError: { title: string; desc: string };
        };
      };
      adicionales: {
        createTitle: string;
        editTitle: string;
        subtitle: string;
        import: { title: string; subtitle: string };
        fields: {
          contrato: string;
          contratoPlaceholder: string;
          concepto: string;
          conceptoPlaceholder: string;
          valor: string;
          detalle: string;
          aplicaDiaLaborado: string;
        };
        validation: { required: string; valorMinimo: string };
        columns: {
          id: string;
          identificacion: string;
          empleado: string;
          contrato: string;
          conceptoId: string;
          concepto: string;
          valor: string;
          detalle: string;
          aplicaDiaLaborado: string;
        };
        /** Abreviaturas de la tabla, bajo ella como en la de empleados. */
        leyenda: { titulo: string; contenido: string };
        toasts: {
          createSuccess: { title: string; desc: string };
          createError: { title: string; desc: string };
          editSuccess: { title: string; desc: string };
          editError: { title: string; desc: string };
        };
      };
      importarHoras: {
        title: string;
        subtitle: string;
      };
      acciones: {
        generar: string;
        desgenerar: string;
        aprobar: string;
        desaprobar: string;
        notificar: string;
        importarHoras: string;
        imprimir: string;
        imprimirNominas: string;
        utilidades: string;
        confirmaciones: {
          generar: { header: string; message: string };
          desgenerar: { header: string; message: string };
          aprobar: { header: string; message: string };
          desaprobar: { header: string; message: string };
          notificar: { header: string; message: string };
        };
        toasts: {
          generar: {
            success: { title: string; desc: string };
            error: { title: string; desc: string };
          };
          desgenerar: {
            success: { title: string; desc: string };
            error: { title: string; desc: string };
          };
          aprobar: {
            success: { title: string; desc: string };
            error: { title: string; desc: string };
          };
          desaprobar: {
            success: { title: string; desc: string };
            error: { title: string; desc: string };
          };
          notificar: {
            success: { title: string; desc: string };
            error: { title: string; desc: string };
          };
        };
      };
      renglones: {
        cargarContratos: string;
        verNomina: string;
        /** Modal de solo lectura de la nómina de un renglón. */
        nominaResumen: { title: string };
        confirmEliminar: { header: string; message: string };
        confirmRecargar: { header: string; message: string };
        leyenda: { titulo: string; contenido: string };
        /** Leyenda de los colores de las fechas (`tonoFechaDesde` / `tonoFechaHasta`). */
        marcas: { ingresoRetiro: string; errorTerminacion: string };
        /** Dropdown "Excel" de la tabla de empleados. */
        excel: { action: string; detalle: string; nomina: string; nominaDetalle: string };
        toasts: {
          cargarSuccess: { title: string; desc: string };
          cargarError: { title: string; desc: string };
          sinNomina: { title: string; desc: string };
        };
        columns: {
          id: string;
          identificacion: string;
          empleado: string;
          contrato: string;
          desde: string;
          hasta: string;
          salario: string;
          diasTransporte: string;
          dias: string;
          promedio: string;
          basePrestacion: string;
          total: string;
        };
        horas: {
          diurna: string;
          nocturna: string;
          festivaDiurna: string;
          festivaNocturna: string;
          extraDiurna: string;
          extraNocturna: string;
          extraFestivaDiurna: string;
          extraFestivaNocturna: string;
          recargoNocturno: string;
          recargoFestivoDiurno: string;
          recargoFestivoNocturno: string;
        };
      };
      grupos: { pagos: string; descuentos: string; prestaciones: string; base: string };
      banderas: {
        pagoHoras: string;
        pagoAuxilioTransporte: string;
        pagoIncapacidad: string;
        pagoLicencia: string;
        pagoVacacion: string;
        pagoPrima: string;
        pagoCesantia: string;
        pagoInteres: string;
        descuentoSalud: string;
        descuentoPension: string;
        descuentoFondoSolidaridad: string;
        descuentoRetencionFuente: string;
        descuentoCredito: string;
        descuentoEmbargo: string;
        adicional: string;
        basePrestacionMinimo: string;
        basePrestacionMinimoSalario: string;
      };
    };
    liquidacion: {
      name: string;
      columns: {
        id: string;
        contrato: string;
        identificacion: string;
        empleado: string;
        desde: string;
        hasta: string;
        salario: string;
        dias: string;
        cesantia: string;
        interes: string;
        prima: string;
        vacacion: string;
        adicion: string;
        deduccion: string;
        total: string;
        generado: string;
        aprobado: string;
      };
      estados: { borrador: string; generada: string; aprobada: string };
      prestaciones: { cesantia: string; interes: string; prima: string; vacacion: string };
      resumen: {
        prestacionesTitle: string;
        labels: {
          id: string;
          empleado: string;
          identificacion: string;
          contrato: string;
          fecha: string;
          desde: string;
          hasta: string;
          ultimoPago: string;
          dias: string;
          salario: string;
          prestacion: string;
          valor: string;
          adicion: string;
          deduccion: string;
          total: string;
          comentario: string;
        };
      };
      form: {
        editTitle: string;
        sectionHint: string;
        fields: {
          fechaUltimoPago: string;
          fechaUltimoPagoCesantia: string;
          fechaUltimoPagoPrima: string;
          fechaUltimoPagoVacacion: string;
          comentario: string;
        };
        toasts: {
          editSuccess: { title: string; desc: string };
          editError: { title: string; desc: string };
          loadError: { title: string; desc: string };
          noEditable: { title: string; desc: string };
        };
      };
      workspace: {
        tabs: { adicionales: string };
        adicionalesHint: string;
        notFound: { title: string; desc: string };
      };
      acciones: {
        generar: string;
        reliquidar: string;
        desgenerar: string;
        aprobar: string;
        desaprobar: string;
        confirmaciones: {
          generar: { header: string; message: string };
          reliquidar: { header: string; message: string };
          desgenerar: { header: string; message: string };
          aprobar: { header: string; message: string };
          desaprobar: { header: string; message: string };
        };
        toasts: {
          generar: {
            success: { title: string; desc: string };
            error: { title: string; desc: string };
          };
          reliquidar: {
            success: { title: string; desc: string };
            error: { title: string; desc: string };
          };
          desgenerar: {
            success: { title: string; desc: string };
            error: { title: string; desc: string };
          };
          aprobar: {
            success: { title: string; desc: string };
            error: { title: string; desc: string };
          };
          desaprobar: {
            success: { title: string; desc: string };
            error: { title: string; desc: string };
          };
        };
      };
      adicionales: {
        nuevaAdicion: string;
        nuevaDeduccion: string;
        createAdicionTitle: string;
        createDeduccionTitle: string;
        editTitle: string;
        subtitleAdicion: string;
        subtitleDeduccion: string;
        confirmEliminar: { header: string; message: string };
        fields: {
          concepto: string;
          valor: string;
          detalle: string;
          detallePlaceholder: string;
          seleccionar: string;
        };
        validation: { required: string; valorMinimo: string };
        toasts: {
          createSuccess: { title: string; desc: string };
          createError: { title: string; desc: string };
          editSuccess: { title: string; desc: string };
          editError: { title: string; desc: string };
          loadError: { title: string; desc: string };
        };
        columns: {
          id: string;
          codigo: string;
          concepto: string;
          detalle: string;
          adicional: string;
          deduccion: string;
        };
      };
      toasts: { loadError: { title: string; desc: string } };
    };
    aporte: {
      name: string;
      columns: {
        id: string;
        anio: string;
        mes: string;
        sucursal: string;
        empleados: string;
        contratos: string;
        lineas: string;
        cotizacionTotal: string;
        generado: string;
        aprobado: string;
      };
      estados: { borrador: string; generada: string; aprobada: string };
      presentaciones: { sucursal: string; unica: string };
      cotizaciones: {
        pension: string;
        solidaridad: string;
        subsistencia: string;
        voluntarioAfiliado: string;
        voluntarioAportante: string;
        salud: string;
        riesgos: string;
        caja: string;
        sena: string;
        icbf: string;
      };
      form: {
        createTitle: string;
        editTitle: string;
        sectionHint: string;
        entidadesTitle: string;
        entidadesHint: string;
        fields: {
          anio: string;
          mes: string;
          sucursal: string;
          presentacion: string;
          presentacionHint: string;
          entidadRiesgo: string;
          entidadSena: string;
          entidadIcbf: string;
          seleccionar: string;
        };
        validation: { required: string; anioRango: string };
        toasts: {
          createSuccess: { title: string; desc: string };
          createError: { title: string; desc: string };
          editSuccess: { title: string; desc: string };
          editError: { title: string; desc: string };
          loadError: { title: string; desc: string };
          noEditable: { title: string; desc: string };
        };
      };
      resumen: {
        valoresTitle: string;
        labels: {
          sucursal: string;
          mes: string;
          anio: string;
          presentacion: string;
          entidadRiesgo: string;
          entidadSena: string;
          entidadIcbf: string;
          empleados: string;
          contratos: string;
          lineas: string;
          baseCotizacion: string;
          total: string;
        };
      };
      workspace: {
        tabs: { contratos: string; detalles: string; entidades: string };
        contratosHint: string;
        detallesHint: string;
        entidadesHint: string;
        notFound: { title: string; desc: string };
      };
      acciones: {
        generar: string;
        desgenerar: string;
        aprobar: string;
        desaprobar: string;
        planoOperador: string;
        utilidades: string;
        confirmaciones: {
          generar: { header: string; message: string };
          desgenerar: { header: string; message: string };
          aprobar: { header: string; message: string };
          desaprobar: { header: string; message: string };
        };
        toasts: {
          generar: {
            success: { title: string; desc: string };
            error: { title: string; desc: string };
          };
          desgenerar: {
            success: { title: string; desc: string };
            error: { title: string; desc: string };
          };
          aprobar: {
            success: { title: string; desc: string };
            error: { title: string; desc: string };
          };
          desaprobar: {
            success: { title: string; desc: string };
            error: { title: string; desc: string };
          };
        };
      };
      excel: { action: string; detalle: string };
      contratos: {
        cargarContratos: string;
        leyenda: { titulo: string; contenido: string };
        confirmEliminar: { header: string; message: string };
        confirmRecargar: { header: string; message: string };
        toasts: {
          cargarSuccess: { title: string; desc: string };
          cargarError: { title: string; desc: string };
        };
        columns: {
          id: string;
          identificacion: string;
          empleado: string;
          contrato: string;
          desde: string;
          hasta: string;
          novedad: string;
          baseCotizacion: string;
          dias: string;
          salario: string;
        };
        novedades: {
          ninguna: string;
          ingreso: string;
          retiro: string;
          ingresoRetiro: string;
          error: string;
        };
      };
      trazabilidad: {
        verDetalle: string;
        title: string;
        sinEmpleado: string;
        subtitle: string;
        total: string;
        documentos: {
          title: string;
          empty: string;
          columns: {
            id: string;
            tipo: string;
            numero: string;
            desde: string;
            hasta: string;
            contrato: string;
            salario: string;
            ibc: string;
            ibp: string;
            devengado: string;
            deduccion: string;
            neto: string;
          };
        };
        detalles: {
          title: string;
          empty: string;
          columns: {
            id: string;
            tipo: string;
            numero: string;
            conceptoId: string;
            concepto: string;
            detalle: string;
            porcentaje: string;
            horas: string;
            dias: string;
            valorHora: string;
            devengado: string;
            deduccion: string;
            ibc: string;
            ibp: string;
          };
        };
      };
      entidades: {
        columns: { id: string; tipo: string; entidad: string; cotizacion: string };
        subtotal: string;
        totalGeneral: string;
        empty: { title: string; sub: string };
      };
      detalles: {
        columns: { id: string; identificacion: string; empleado: string; contrato: string };
        leyendaTitulo: string;
        /** Valores de las banderas de novedad en la tabla (`Sí` / `—`). */
        novedad: { true: string; false: string };
        /**
         * Encabezados cortos. Son códigos PILA, iguales en los dos idiomas; su
         * significado va en `nombres`, con las mismas claves.
         */
        siglas: AporteDetalleCampos;
        nombres: AporteDetalleCampos;
      };
    };
    nomina: {
      name: string;
      columns: {
        id: string;
        numero: string;
        tipo: string;
        desde: string;
        hasta: string;
        identificacion: string;
        empleado: string;
        salario: string;
        devengado: string;
        deduccion: string;
        total: string;
        aprobado: string;
        anulado: string;
        contabilizado: string;
      };
      filters: {
        aprobado: string;
        anulado: string;
        contabilizado: string;
      };
      detail: {
        sections: { general: string; liquidacion: string; conceptos: string };
        labels: {
          numero: string;
          empleado: string;
          desde: string;
          hasta: string;
          contrato: string;
          programacionDetalle: string;
          comentario: string;
          cue: string;
          verDian: string;
          salario: string;
          basePrestacion: string;
          baseCotizacion: string;
          devengado: string;
          deduccion: string;
          total: string;
        };
        tooltips: { basePrestacion: string; baseCotizacion: string };
        notFound: { title: string; desc: string };
        toasts: { loadError: { title: string; desc: string } };
      };
    };
    nominaDetalle: {
      empty: string;
      columns: {
        linea: string;
        codigo: string;
        concepto: string;
        detalle: string;
        credito: string;
        porcentaje: string;
        horas: string;
        dias: string;
        valorHora: string;
        operacion: string;
        devengado: string;
        deduccion: string;
        basePrestacion: string;
        baseCotizacion: string;
        baseImpuesto: string;
      };
      tooltips: {
        credito: string;
        horas: string;
        dias: string;
        basePrestacion: string;
        baseCotizacion: string;
      };
      operaciones: { suma: string; resta: string; neutro: string };
    };
    /** Piezas compartidas por los informes contables de saldos por cuenta. */
    informeCuentas: {
      generar: string;
      descuadre: string;
      /** Micro-encabezados de las bandas del panel de parámetros. */
      groups: {
        periodo: string;
        cuentas: string;
        documento: string;
      };
      /** Aviso: los parámetros cambiaron y lo que se ve quedó viejo. */
      paramsStale: string;
      params: {
        fechaDesde: string;
        fechaHasta: string;
        cuentaDesde: string;
        cuentaHasta: string;
        cuentaPlaceholder: string;
        contacto: string;
        contactoPlaceholder: string;
        numero: string;
        numeroPlaceholder: string;
        comprobante: string;
        comprobantePlaceholder: string;
        /** Dimensión del movimiento — no confundir con el `grupo` del plan de cuentas. */
        centroCosto: string;
        centroCostoPlaceholder: string;
        incluirCierre: string;
        soloConMovimiento: string;
        /** Familia nueva: el contrato renombró `cuenta_con_movimiento`. */
        soloConSaldo: string;
      };
      validation: {
        rangoInvertido: string;
        anioDistinto: string;
      };
      columns: {
        cuenta: string;
        nombre: string;
        identificacion: string;
        contacto: string;
        comprobante: string;
        numero: string;
        fecha: string;
        /** Id del asiento — solo el auxiliar de cuenta, que no trae comprobante. */
        movimiento: string;
        /** Texto escrito al contabilizar — solo el informe base. */
        detalle: string;
        /** Base gravable de la línea — solo el informe base. */
        base: string;
        /** Los dos importes del certificado de retención. */
        baseRetenido: string;
        retenido: string;
        /** Ubicación en el plan e importe único — solo los estados financieros. */
        clase: string;
        grupo: string;
        saldo: string;
        saldoAnterior: string;
        debito: string;
        credito: string;
        saldoActual: string;
        /** Solo el balance de prueba: su contrato nuevo lo llama `saldo_final`. */
        saldoFinal: string;
        total: string;
      };
      empty: {
        notGenerated: string;
        noData: string;
      };
    };
    balancePrueba: {
      name: string;
      /**
       * Empty state propio (título + pista), que es la forma canónica del ERP.
       * Los otros 8 informes siguen con las dos líneas sueltas de
       * `informeCuentas.empty`, que su tabla pinta en una sola celda.
       */
      empty: {
        notGenerated: { title: string; sub: string };
        noData: { title: string; sub: string };
      };
    };
    balancePruebaContacto: {
      name: string;
      /** Empty state propio, igual que el resto de la familia nueva. */
      empty: {
        notGenerated: { title: string; sub: string };
        noData: { title: string; sub: string };
      };
    };
    auxiliarCuenta: {
      name: string;
      empty: {
        notGenerated: { title: string; sub: string };
        noData: { title: string; sub: string };
      };
    };
    auxiliarGeneral: {
      name: string;
      /** Empty state propio, igual que el balance de prueba (misma tabla). */
      empty: {
        notGenerated: { title: string; sub: string };
        noData: { title: string; sub: string };
      };
    };
    auxiliarContacto: {
      name: string;
      empty: {
        notGenerated: { title: string; sub: string };
        noData: { title: string; sub: string };
      };
    };
    conciliacion: {
      name: string;
      columns: { id: string; fechaDesde: string; fechaHasta: string; cuentaBanco: string };
      detalleColumns: {
        id: string;
        fecha: string;
        tipo: string;
        numero: string;
        contacto: string;
        debito: string;
        credito: string;
        detalle: string;
        conciliado: string;
      };
      soporteColumns: {
        id: string;
        fecha: string;
        debito: string;
        credito: string;
        detalle: string;
        conciliado: string;
      };
      form: {
        createTitle: string;
        editTitle: string;
        sectionHint: string;
        fields: {
          cuentaBanco: string;
          cuentaBancoPlaceholder: string;
          fechaDesde: string;
          fechaHasta: string;
        };
        validation: { required: string; rangoInvalido: string };
        toasts: {
          createSuccess: { title: string; desc: string };
          createError: { title: string; desc: string };
          editSuccess: { title: string; desc: string };
          editError: { title: string; desc: string };
          loadError: { title: string; desc: string };
        };
      };
      detail: {
        sections: { general: string };
        tabs: { detalles: string; soporte: string };
        labels: {
          id: string;
          cuentaBanco: string;
          fechaDesde: string;
          fechaHasta: string;
        };
        notFound: { title: string; desc: string };
      };
      detalleTab: {
        cargar: string;
        conciliar: string;
        desconciliar: string;
        limpiar: string;
        confirmLimpiar: { header: string; message: string };
        confirmDesconciliar: { header: string; message: string; accept: string };
        /** Tolerancia en días del cruce automático (0 a 31). */
        conciliarDialog: {
          title: string;
          subtitle: string;
          dias: string;
          diasHint: string;
          submit: string;
          validation: { required: string; rango: string };
        };
        toasts: {
          cargar: {
            success: { title: string; desc: string };
            error: { title: string; desc: string };
          };
          conciliar: {
            success: { title: string; desc: string };
            error: { title: string; desc: string };
          };
          /** `desc` lleva `{detalles}` y `{soportes}`. */
          desconciliar: {
            success: { title: string; desc: string };
            error: { title: string; desc: string };
          };
          limpiar: {
            success: { title: string; desc: string };
            error: { title: string; desc: string };
          };
        };
      };
      soporteTab: {
        cargar: string;
        limpiar: string;
        plantilla: string;
        import: { title: string; subtitle: string };
        confirmLimpiar: { header: string; message: string };
        toasts: {
          limpiar: {
            success: { title: string; desc: string };
            error: { title: string; desc: string };
          };
        };
      };
    };
    /** Utilidad de Contabilidad: analiza un periodo abierto sin bloquearlo. */
    inconsistencias: {
      name: string;
      periodo: string;
      periodoPlaceholder: string;
      sinPeriodos: string;
      analizar: string;
      analizando: string;
      inicial: string;
      columns: {
        tipo: string;
        descripcion: string;
        comprobante: string;
        numero: string;
        documento: string;
        cuenta: string;
      };
      /** Corrección automática de las de tipo `resolver_automatico`. */
      resolver: {
        accion: string;
        /** `message` lleva `{tipo}` y `{descripcion}`. */
        confirm: { header: string; message: string; accept: string; cancel: string };
        toast: { title: string; desc: string };
      };
      /** `{n}` inconsistencias en `{periodo}`. */
      encontradas: { one: string; other: string };
      /** `desc` lleva `{periodo}`. */
      sinInconsistencias: { title: string; desc: string };
      error: string;
    };
    contabilizar: {
      name: string;
      actions: { contabilizar: string; descontabilizar: string };
      columns: {
        id: string;
        documentoTipo: string;
        numero: string;
        fecha: string;
        contacto: string;
        subtotal: string;
        impuesto: string;
        total: string;
      };
      descontabilizar: {
        title: string;
        subtitle: string;
        submit: string;
        warning: string;
        fields: {
          fechaDesde: string;
          fechaHasta: string;
          numeroDesde: string;
          numeroHasta: string;
          documentoTipo: string;
          documentoTipoPlaceholder: string;
        };
        validation: { rangoInvertido: string };
        toasts: {
          success: { title: string; desc: string };
          error: { title: string; desc: string };
          empty: { title: string; desc: string };
          parcial: { title: string; desc: string };
        };
      };
      errores: {
        title: string;
        subtitle: string;
        toast: string;
        cols: { mensaje: string };
      };
      toasts: {
        contabilizar: {
          success: { title: string; desc: string };
          error: { title: string; desc: string };
        };
      };
    };
    estadoFinanciero: {
      columns: {
        clase: string;
        grupo: string;
        cuenta: string;
        cuentaNombre: string;
        saldo: string;
      };
    };
    estadoResultados: {
      name: string;
      presentacion: { label: string; base: string; formal: string };
      formal: {
        columns: {
          codigo: string;
          nombre: string;
          actual: string;
          anterior: string;
          variacion: string;
          porcentaje: string;
        };
      };
      empty: {
        notGenerated: { title: string; sub: string };
        noData: { title: string; sub: string };
      };
    };
    estadoSituacionFinanciera: {
      name: string;
      presentacion: { label: string; base: string; formal: string };
      groups: { corte: string; periodo: string; presentacion: string };
      params: { fechaCorte: string; comparar: string; nivel: string };
      comparar: { cierre_anterior: string; anio_anterior: string; ninguno: string };
      nivel: { cuenta: string; grupo: string };
      /** Interruptor de las columnas de variación (solo pantalla). */
      variacion: string;
      formal: {
        columns: {
          codigo: string;
          concepto: string;
          saldo: string;
          variacion: string;
          porcentaje: string;
        };
        resumen: {
          activo: string;
          pasivo: string;
          patrimonio: string;
          razonCorriente: string;
          endeudamiento: string;
          /** `{valor}`: la cifra del corte anterior. */
          antes: string;
          cuadrado: string;
          /** `{valor}`: la diferencia en pesos. */
          descuadrado: string;
          /** `{valor}`: la diferencia del corte anterior. */
          descuadradoAnterior: string;
          descuadreAyuda: string;
        };
        resultadoTag: string;
        resultadoAyuda: string;
        verAuxiliar: string;
        plegar: string;
        desplegar: string;
      };
      empty: {
        notGenerated: { title: string; sub: string };
        noData: { title: string; sub: string };
      };
    };
    certificadoRetencion: {
      name: string;
      empty: {
        notGenerated: { title: string; sub: string };
        noData: { title: string; sub: string };
      };
    };
    informeBase: {
      name: string;
      empty: {
        notGenerated: { title: string; sub: string };
        noData: { title: string; sub: string };
      };
    };
    nominaInforme: {
      name: string;
      columns: {
        id: string;
        numero: string;
        desde: string;
        hasta: string;
        identificacion: string;
        empleado: string;
        salario: string;
        devengado: string;
        deduccion: string;
        total: string;
        aprobado: string;
        anulado: string;
      };
      filters: {
        empleadoIdentificacion: string;
        empleadoNombre: string;
        aprobado: string;
        anulado: string;
      };
    };
    nominaDetalleInforme: {
      name: string;
      columns: {
        id: string;
        documento: string;
        documentoTipo: string;
        numero: string;
        identificacion: string;
        empleado: string;
        concepto: string;
        fecha: string;
        fechaDesde: string;
        fechaHasta: string;
        detalle: string;
        porcentaje: string;
        dias: string;
        valorHora: string;
        devengado: string;
        deduccion: string;
        basePrestacion: string;
        baseCotizacion: string;
      };
      filters: { empleadoIdentificacion: string; empleadoNombre: string };
    };
    nominaElectronica: {
      name: string;
      columns: {
        id: string;
        numero: string;
        fecha: string;
        identificacion: string;
        empleado: string;
        baseCotizacion: string;
        basePrestacion: string;
        devengado: string;
        deduccion: string;
        total: string;
        aprobado: string;
        anulado: string;
        electronico: string;
        contabilizado: string;
      };
      filters: {
        aprobado: string;
        anulado: string;
        electronico: string;
        contabilizado: string;
      };
      /** Columnas de la pestaña con las nóminas que componen el consolidado. */
      origen: {
        id: string;
        numero: string;
        desde: string;
        hasta: string;
        identificacion: string;
        empleado: string;
        salario: string;
        devengado: string;
        deduccion: string;
        total: string;
        aprobado: string;
        anulado: string;
      };
      /** Columnas de la pestaña con los conceptos consolidados. */
      detalle: {
        id: string;
        documento: string;
        tipo: string;
        fecha: string;
        concepto: string;
        identificacion: string;
        tercero: string;
        baseCotizacion: string;
        basePrestacion: string;
        devengado: string;
        deduccion: string;
        total: string;
      };
      detail: {
        sections: { general: string; composicion: string };
        tabs: { origen: string; detalle: string };
        fields: {
          numero: string;
          fecha: string;
          empleado: string;
          identificacion: string;
          baseCotizacion: string;
          basePrestacion: string;
          devengado: string;
          deduccion: string;
          total: string;
          cune: string;
        };
        verEnDian: string;
        sinCune: string;
        emptyOrigen: string;
        emptyDetalle: string;
        notFound: { title: string; desc: string };
      };
      /** Acción "Generar" del toolbar de la lista. */
      generar: {
        buttonLabel: string;
        title: string;
        subtitle: string;
        periodo: string;
        submit: string;
        submitting: string;
        validation: { required: string };
        success: { title: string; desc: string };
        error: { title: string; desc: string };
        emitirAhora: { header: string; message: string; accept: string; reject: string };
      };
    };
    nominaElectronicaInforme: {
      name: string;
      columns: {
        id: string;
        numero: string;
        fecha: string;
        identificacion: string;
        empleado: string;
        contrato: string;
        salario: string;
        baseCotizacion: string;
        basePrestacion: string;
        devengado: string;
        deduccion: string;
        total: string;
        aprobado: string;
        anulado: string;
        electronico: string;
      };
      filters: {
        fechaHasta: string;
        empleadoIdentificacion: string;
        empleadoNombre: string;
        aprobado: string;
        anulado: string;
        electronico: string;
      };
    };
    existencia: {
      name: string;
      columns: {
        id: string;
        codigo: string;
        nombre: string;
        referencia: string;
        existencia: string;
        remision: string;
        disponible: string;
        negativo: string;
        inactivo: string;
      };
    };
    existenciaAlmacen: {
      name: string;
      columns: {
        id: string;
        codigo: string;
        item: string;
        referencia: string;
        almacen: string;
        existencia: string;
        remision: string;
        disponible: string;
        costoPromedio: string;
      };
    };
    existenciaLote: {
      name: string;
      columns: {
        id: string;
        codigo: string;
        item: string;
        referencia: string;
        almacen: string;
        lote: string;
        fechaVence: string;
        fechaFabricacion: string;
        existencia: string;
        remision: string;
        disponible: string;
      };
      /** Diálogo de la acción de fila que corrige las fechas del lote. */
      corregirFechas: {
        action: string;
        title: string;
        lote: string;
        fields: { fechaVence: string; fechaFabricacion: string };
        warning: string;
        /** Bajo una fecha cambiada: la que tenía el lote. */
        antes: string;
        antesSinFecha: string;
        fechasInvertidas: string;
        submit: string;
        toasts: {
          /** `{n}`: almacenes en los que se actualizó el lote. */
          success: { title: string; desc: string };
          error: { title: string; desc: string };
        };
      };
    };
    inventarioValorizado: {
      name: string;
      columns: {
        id: string;
        codigo: string;
        nombre: string;
        referencia: string;
        existencia: string;
        remision: string;
        disponible: string;
        costoPromedio: string;
        costoTotal: string;
      };
    };
    historialMovimiento: {
      name: string;
      columns: {
        id: string;
        numero: string;
        documentoTipo: string;
        fecha: string;
        contacto: string;
        almacen: string;
        itemCodigo: string;
        detalle: string;
        item: string;
        cantidad: string;
        costo: string;
        precio: string;
      };
    };
    ventaItem: {
      name: string;
      columns: {
        id: string;
        documentoTipo: string;
        numero: string;
        fecha: string;
        identificacion: string;
        contacto: string;
        itemId: string;
        item: string;
        cantidad: string;
        precio: string;
        subtotal: string;
        impuesto: string;
        total: string;
      };
    };
    cuentaCobrar: {
      name: string;
      columns: {
        id: string;
        documentoTipo: string;
        numero: string;
        fecha: string;
        fechaVence: string;
        identificacion: string;
        contacto: string;
        contactoId: string;
        documentoTipoId: string;
        subtotal: string;
        impuesto: string;
        total: string;
        pago: string;
        afectado: string;
        pendiente: string;
      };
    };
    cuentaCobrarCorte: {
      name: string;
      fechaCorte: string;
      fechaRequerida: string;
      generar: string;
      empty: { title: string; sub: string };
      columns: {
        id: string;
        documentoTipo: string;
        numero: string;
        fecha: string;
        fechaVence: string;
        identificacion: string;
        contacto: string;
        subtotal: string;
        impuesto: string;
        total: string;
        pago: string;
        saldo: string;
      };
    };
    cuentaPagar: {
      name: string;
      columns: {
        id: string;
        documentoTipo: string;
        numero: string;
        fecha: string;
        fechaVence: string;
        identificacion: string;
        contacto: string;
        contactoId: string;
        documentoTipoId: string;
        subtotal: string;
        impuesto: string;
        total: string;
        afectado: string;
        pendiente: string;
      };
    };
    cuentaPagarCorte: {
      name: string;
      fechaCorte: string;
      fechaRequerida: string;
      generar: string;
      empty: { title: string; sub: string };
      columns: {
        id: string;
        documentoTipo: string;
        numero: string;
        fecha: string;
        fechaVence: string;
        identificacion: string;
        contacto: string;
        subtotal: string;
        impuesto: string;
        total: string;
        pago: string;
        saldo: string;
      };
    };
    /** Recepción (Compra › Utilidad): las pestañas Documentos y Correos. */
    recepcion: {
      name: string;
    };
    /** Bandeja de documentos que los proveedores mandan al buzón de RedEDoc. */
    documentoRecibido: {
      name: string;
      cargar: string;
      verDetalle: string;
      columns: {
        fecha: string;
        numero: string;
        proveedor: string;
        nit: string;
        tipo: string;
        impuestos: string;
        total: string;
        formaPago: string;
        radian: string;
        registroCompra: string;
      };
      tipos: Record<'factura_venta' | 'nota_credito' | 'nota_debito', string>;
      radianEstados: Record<'sin_eventos' | 'acuse' | 'recibo' | 'aceptada' | 'reclamada', string>;
      /** Acciones de `documento-recibido.acciones.ts`; `{numero}` = número del documento. */
      acciones: Record<
        | 'acuse'
        | 'recibo'
        | 'aceptar'
        | 'aceptarContado'
        | 'reclamar'
        | 'descartar'
        | 'restaurar'
        | 'eliminar',
        {
          label: string;
          /** Nombre en el menú ⋮ de la lista, si difiere de `label`. */
          lista?: string;
          /** Solo las acciones directas que piden confirmar. */
          confirmar?: { header: string; message: string };
          /** Solo las acciones directas; los eventos avisan desde `registrarEvento.exito`. */
          exito?: { title: string; desc: string };
          /** Título del aviso si la acción directa falla; sin él, `accionFallo.title`. */
          fallo?: string;
        }
      >;
      /** Una acción directa falló; `desc` solo si el backend no da motivo. */
      accionFallo: { title: string; desc: string };
      /** Quitar la marca de compra de una factura cuya compra se anuló o eliminó. */
      desvincularCompra: {
        label: string;
        confirmar: { header: string; message: string; accept: string };
        exito: { title: string; desc: string };
        fallo: string;
      };
      /** Registrar una factura recibida como compra (modal). */
      registrarCompra: {
        titulo: string;
        /** Botón de la ficha que abre el modal. */
        preparar: string;
        /** Botón dividido de la ficha: clic = automática; menú = con ítem o preparar. */
        automatica: string;
        conItem: string;
        /** Modal de registrar con un ítem para las líneas sin equivalencia. */
        rapida: {
          titulo: string;
          descripcion: string;
          item: string;
          itemAyuda: string;
          revisar: string;
          irAPreparar: string;
        };
        registrada: string;
        descripcion: string;
        nit: string;
        proveedor: {
          existe: string;
          noExiste: string;
          crear: string;
          /** No existe pero el XML alcanza: el backend lo crea al registrar. */
          seCreara: string;
          seCrearaDetalle: string;
          requerido: string;
        };
        soporte: string;
        fecha: string;
        vence: string;
        almacen: string;
        almacenPlaceholder: string;
        /** Estado bajo el título; `{n}` y `{total}`. */
        estado: {
          proveedor: string;
          sinProveedor: string;
          proveedorNuevo: string;
          items: string;
          revisar: string;
          revisarUno: string;
        };
        /** Resumen plegado de los avisos sin lugar propio; `{n}`. */
        otrosAvisos: string;
        columns: {
          producto: string;
          cantidad: string;
          precio: string;
          subtotal: string;
          item: string;
        };
        itemPlaceholder: string;
        crearItem: string;
        /** `{id}` del ítem resuelto por equivalencia, mientras el backend no mande su nombre. */
        itemPorId: string;
        /** `{codigo}` del proveedor. */
        sinEquivalencia: string;
        /** `{lineas}`: los números de las líneas, separados por coma. */
        lineasSinItem: string;
        cuadre: {
          subtotal: string;
          descuento: string;
          impuesto: string;
          total: string;
          factura: string;
          cuadra: string;
          /** `{valor}` de la diferencia. */
          difiere: string;
        };
        registrar: string;
        /** `{numero}` de la factura. */
        exito: { title: string; desc: string };
        fallo: string;
        falloPreparar: string;
      };
      /** Diálogo de registrar evento RADIAN. */
      registrarEvento: {
        /** `{numero}` y `{proveedor}`. */
        subtitulo: string;
        descripciones: Record<'030' | '031' | '032' | '033', string>;
        persona: {
          titulo: string;
          cargando: string;
          sugerida: string;
          sinConfigurar: string;
          irConfiguracion: string;
          actualizarConfigurada: string;
          guardarConfigurada: string;
          guardarHint: string;
          documento: string;
          tipo: string;
          numero: string;
          nombres: string;
          apellidos: string;
          cargo: string;
          area: string;
        };
        concepto: string;
        conceptoPlaceholder: string;
        cierreAviso: string;
        validacion: { requerido: string; maximo: string };
        enviar: string;
        /** Mientras RedEDoc espera la respuesta de la DIAN. */
        esperando: string;
        errorGenerico: string;
        exito: { title: string; desc: string; descConPersona: string };
        /** `desc` solo si la DIAN no mandó motivo. */
        rechazado: { title: string; desc: string };
        sinRespuesta: { title: string; desc: string };
        pendiente: { title: string; desc: string };
        personaNoGuardada: { title: string; desc: string };
        /** Modo «Aceptar factura»: la cadena 030 → 032 → 033 en una sola petición. */
        aceptacion: {
          /**
           * Título del diálogo y nombre de la opción en la lista: los eventos que
           * faltan, según desde dónde arranca (`etapaAceptacion`).
           */
          titulo: Record<'sin_eventos' | 'acuse' | 'recibo', string>;
          descripcion: string;
          /** Etiqueta accesible de la lista de etapas. */
          etapas: string;
          /** Cómo queda cada etapa, antes y después de enviar. */
          pasos: Record<
            | 'previo'
            | 'porEnviar'
            | 'noEnviado'
            | 'pendiente'
            | 'registrado'
            | 'rechazado'
            | 'error',
            string
          >;
          enviar: string;
          esperando: string;
          errorGenerico: string;
          exito: { title: string; desc: string; descConPersona: string };
          /** La cadena se detuvo; `reenviar` si algún evento quedó en error. */
          incompleta: { title: string; desc: string; reenviar: string };
          /** La petición se cortó sin respuesta: los eventos siguen en RedEDoc. */
          sinRespuesta: { title: string; desc: string };
        };
      };
      filtros: {
        busqueda: string;
        buscar: string;
        tipo: string;
        desde: string;
        hasta: string;
        delCorreo: string;
        quitarCorreo: string;
        filtrar: string;
        limpiar: string;
        estadoRecepcion: string;
        registroCompra: string;
        estadosRecepcion: { todos: string; si: string; no: string };
      };
      detalle: {
        title: string;
        general: string;
        emision: string;
        moneda: string;
        verificacion: Record<
          'pendiente' | 'valido' | 'invalido' | 'no_verificable' | 'error',
          string
        >;
        fechaValidacion: string;
        recibido: string;
        cue: string;
        verDian: string;
        idRededoc: string;
        copiar: string;
        copiado: string;
        valorBruto: string;
        notFound: { title: string; desc: string };
        falloCarga: { title: string; desc: string };
        tabs: { adjuntos: string; eventos: string };
      };
      adjuntos: {
        columns: { nombre: string; tamano: string; creado: string };
        descargar: string;
        empty: { title: string; sub: string };
      };
      eventos: {
        columns: {
          numero: string;
          evento: string;
          estado: string;
          personaRecibe: string;
          conceptoReclamo: string;
          respuestaDian: string;
          intentos: string;
          enviado: string;
          cude: string;
        };
        conceptos: Record<'01' | '02' | '03' | '04', string>;
        codigos: Record<'030' | '031' | '032' | '033', string>;
        estados: Record<'pendiente' | 'registrado' | 'rechazado' | 'error', string>;
        acciones: {
          xml: string;
          respuesta: string;
          reenviar: string;
          reenviando: string;
          eliminar: string;
          eliminando: string;
        };
        /** Eliminar un evento rechazado: confirmación y avisos. */
        eliminar: {
          /** `{evento}`, `{codigo}` y `{numero}` del evento. */
          confirmar: { header: string; message: string };
          exito: { title: string; desc: string };
          fallo: { title: string; desc: string };
        };
        /** Avisos de reenviar un evento en error. */
        reenviar: {
          registrado: { title: string; desc: string };
          /** `desc` solo si la DIAN no mandó motivo. */
          rechazado: { title: string; desc: string };
          sigueError: { title: string; desc: string };
          pendiente: { title: string; desc: string };
          fallo: { title: string; desc: string };
        };
        empty: { title: string; sub: string };
        linea: {
          etapas: string;
          sinRegistrar: string;
          verDetalle: string;
          ocultarDetalle: string;
          copiar: string;
          copiado: string;
          intentos: string;
          ambiente: string;
          ambientes: Record<'1' | '2', string>;
          enviado: string;
          sinEnviar: string;
          respuestaDian: string;
        };
      };
      empty: { title: string; sub: string };
      carga: {
        title: string;
        desc: string;
        soltar: string;
        formatos: string;
        listo: string;
        quitar: string;
        cancelar: string;
        cargar: string;
        rechazoTipo: string;
        rechazoTamano: string;
        errorGenerico: string;
        exito: { title: string; desc: string };
      };
    };
    /** Correos (y cargas manuales) que llegaron a la recepción de RedEDoc. */
    correoRecibido: {
      name: string;
      verDocumentos: string;
      columns: {
        recibido: string;
        origen: string;
        remitente: string;
        asunto: string;
        estado: string;
        detalle: string;
        documentos: string;
      };
      estados: Record<
        | 'pendiente'
        | 'procesado'
        | 'sin_documentos'
        | 'error'
        | 'empresa_desconocida'
        | 'confirmacion_reenvio',
        string
      >;
      origenes: Record<'correo' | 'carga', string>;
      filtros: { buscar: string; estado: string; origen: string; desde: string; hasta: string };
      empty: { title: string; sub: string };
    };
    documentoElectronico: {
      name: string;
      columns: {
        id: string;
        documentoTipo: string;
        resolucion: string;
        numero: string;
        fecha: string;
        proveedor: string;
        total: string;
      };
      filters: {
        notificado: string;
        enviado: string;
      };
      descartar: {
        confirm: {
          header: string;
          message: string;
          accept: string;
        };
      };
      toasts: {
        emitir: {
          success: { title: string; desc: string };
          error: { title: string; desc: string };
        };
        descartar: {
          success: { title: string; desc: string };
          error: { title: string; desc: string };
        };
      };
    };
    enviarFacturaElectronica: {
      name: string;
      columns: {
        id: string;
        numero: string;
        documentoTipo: string;
        resolucion: string;
        fecha: string;
        cliente: string;
        total: string;
      };
      filters: {
        notificado: string;
        enviado: string;
      };
      descartar: {
        confirm: {
          header: string;
          message: string;
          accept: string;
        };
      };
      toasts: {
        emitir: {
          success: { title: string; desc: string };
          error: { title: string; desc: string };
        };
        descartar: {
          success: { title: string; desc: string };
          error: { title: string; desc: string };
        };
      };
    };
    enviarNominaElectronica: {
      name: string;
      columns: {
        id: string;
        numero: string;
        documentoTipo: string;
        fecha: string;
        empleado: string;
        total: string;
      };
      filters: {
        notificado: string;
        enviado: string;
      };
      descartar: {
        confirm: {
          header: string;
          message: string;
          accept: string;
        };
      };
      toasts: {
        emitir: {
          success: { title: string; desc: string };
          error: { title: string; desc: string };
        };
        descartar: {
          success: { title: string; desc: string };
          error: { title: string; desc: string };
        };
      };
    };
    validarSaldos: {
      porTipo: Record<
        'cobrar' | 'pagar',
        { description: string; confirmMessage: string; successDesc: string }
      >;
      name: string;
      run: string;
      confirm: { header: string; accept: string; cancel: string };
      toasts: {
        success: { title: string };
        error: { title: string; desc: string };
      };
    };
    validarCreditos: {
      name: string;
      description: string;
      run: string;
      confirm: { header: string; message: string; accept: string; cancel: string };
      toasts: {
        success: {
          title: string;
          desc: { generic: string; zero: string; one: string; other: string };
        };
        error: { title: string; desc: string };
      };
    };
    validarDepreciacion: {
      name: string;
      description: string;
      run: string;
      confirm: { header: string; message: string; accept: string; cancel: string };
      toasts: {
        success: { title: string; desc: string };
        error: { title: string; desc: string };
      };
    };
    regenerarAfectado: {
      name: string;
      run: string;
      /** Textos que cambian según el módulo que monta el proceso. */
      porModulo: Record<'venta' | 'compra', { description: string; confirmMessage: string }>;
      confirm: {
        header: string;
        accept: string;
        cancel: string;
      };
      result: {
        successTitle: string;
        successDesc: string;
        updatedLabel: string;
        viewReport: string;
      };
      toasts: {
        success: { title: string; desc: string };
        error: { title: string; desc: string };
      };
    };
    servicioDocumento: {
      form: {
        createTitle: string;
        createSubtitle: string;
        editTitle: string;
        editSubtitle: string;
        section: string;
        sectionHint: string;
        sectorLockedHint: string;
        contactoLockedHint: string;
        fields: {
          contacto: string;
          contactoPlaceholder: string;
          fecha: string;
          sector: string;
          sectorPlaceholder: string;
          estrato: string;
          estratoPlaceholder: string;
          salario: string;
          sede: string;
          sedePlaceholder: string;
        };
        validation: { required: string };
        submitCreate: string;
        submitEdit: string;
        cancel: string;
        toasts: {
          createSuccess: { title: string; desc: string };
          createError: { title: string; desc: string };
          editSuccess: { title: string; desc: string };
          editError: { title: string; desc: string };
          loadError: { title: string; desc: string };
        };
        detalles: {
          title: string;
          hint: string;
          empty: string;
          addLine: string;
          editLine: string;
          removeLine: string;
          lineLabel: string;
          coverage: string;
          subtotalCol: string;
          documentoAfectadoCol: string;
          contractSummaryTitle: string;
          contractSubtotal: string;
          contractTotal: string;
          yes: string;
          no: string;
          modalCreateTitle: string;
          modalEditTitle: string;
          modalSubtitle: string;
          modalAdd: string;
          modalSave: string;
          confirmDeleteLine: string;
          fields: {
            item: string;
            itemPlaceholder: string;
            puesto: string;
            puestoPlaceholder: string;
            cantidad: string;
            precio: string;
            periodo: string;
            desde: string;
            hasta: string;
            horario: string;
            dias: string;
            diasSemana: string[];
            festivo: string;
            modalidad: string;
            modalidadPlaceholder: string;
            salario: string;
            programar: string;
            programarHint: string;
            cortesia: string;
            cortesiaHint: string;
            compuesto: string;
            horas: string;
            horasFull: string;
            horasDiurnas: string;
            horasDiurnasFull: string;
            horasNocturnas: string;
            horasNocturnasFull: string;
            impuestos: string;
            impuestosPlaceholder: string;
          };
          lockedCobertura: {
            title: string;
            hint: string;
          };
          contactoRequired: string;
          sectorRequired: string;
          estratoRequired: string;
          salarioRequired: string;
          summary: {
            title: string;
            subtotal: string;
            total: string;
          };
          calc: {
            title: string;
            dias: string;
            diurna: string;
            nocturna: string;
            horasDia: string;
            valorHora: string;
            precioMinimo: string;
            definirPrecio: string;
            calculating: string;
            empty: string;
          };
          validation: { required: string };
          toasts: {
            lineSaveSuccess: { title: string; desc: string };
            lineSaveError: { title: string; desc: string };
          };
        };
      };
      detail: {
        sections: { general: string; detalles: string };
        labels: {
          numero: string;
          contacto: string;
          identificacion: string;
          fecha: string;
          sector: string;
          estrato: string;
          salario: string;
          sede: string;
        };
        notFound: { title: string; desc: string };
      };
    };
  };
  asistenteElectronico: {
    rededoc: {
      reintentar: string;
      empresa: { title: string; desc: string; error: string };
      emisor: {
        title: string;
        desc: string;
        error: string;
        registrado: { title: string; desc: string; actualizar: string; desvincular: string };
        noRegistrado: { title: string; desc: string; crear: string; reasignar: string };
      };
      confirmDesvincular: { header: string; message: string; accept: string };
      confirmReasignar: { header: string; message: string; accept: string };
      errorAccion: {
        generico: string;
        emisor: string;
        titulos: { crear: string; actualizar: string; desvincular: string; reasignar: string };
      };
      toasts: {
        creado: { title: string; desc: string };
        actualizado: { title: string; desc: string };
        desvinculado: { title: string; desc: string };
        reasignado: { title: string; desc: string };
      };
    };
    certificado: {
      estado: {
        venceLabel: string;
        vigenteTitle: string;
        vigenteDesc: string;
        porVencerTitle: string;
        porVencerDesc: string;
        vencidoTitle: string;
        vencidoDesc: string;
        /** Cuánto falta / hace cuánto venció; `one` es 1 día, `other` lleva `{dias}`. */
        faltan: { one: string; other: string };
        venceHoy: string;
        vencidoHace: { one: string; other: string };
      };
      upload: {
        title: string;
        hint: string;
        dropzone: { primary: string; secondary: string; hint: string };
      };
      fields: { clave: string; claveHint: string };
      validation: { required: string };
      errors: { tipo: string; tamano: string; requerido: string };
      actions: { cargar: string; quitar: string; eliminar: string };
      confirmEliminar: { header: string; message: string; accept: string };
      consulta: { error: string; reintentar: string };
      /** `{desde}` y `{hasta}`: fechas cortas de la vigencia. */
      detalle: { vigencia: string };
      toasts: {
        eliminado: { title: string; desc: string };
        success: { title: string; desc: string };
      };
      errorAccion: { generico: string; titulos: { cargar: string; eliminar: string } };
      sinEmisor: { title: string; desc: string; accion: string };
    };
    habilitaciones: {
      reintentar: string;
      consulta: { error: string };
      /** Una entrada por `SoftwareTipo`. */
      tipos: Record<
        'facturacion' | 'documento_equivalente' | 'nomina',
        { title: string; desc: string }
      >;
      campos: { id: string; identificador: string; pin: string; testSetId: string };
      enProceso: { title: string; desc: string };
      continuarPendiente: string;
      estado: { habilitado: string; pendiente: string };
      sinSoftware: string;
      actions: { configurar: string; actualizar: string };
      actualizar: { title: string; pinHint: string };
      crear: {
        title: string;
        desc: string;
        pinHint: string;
        uuidInvalido: string;
        guardar: string;
      };
      errorAccion: { generico: string; titulo: string; tituloActualizar: string };
      toasts: {
        creado: { title: string; desc: string };
        actualizado: { title: string; desc: string };
      };
    };
    finalizar: {
      siguiente: string;
      estaciones: Record<
        'enviada' | 'revision' | 'resoluciones' | 'emitir',
        { title: string; desc: string }
      >;
      /** Para lectores de pantalla: el estado de cada estación. */
      estados: Record<'hecho' | 'enCurso' | 'pendiente', string>;
      ayuda: string;
      finalizar: string;
    };
    /** Lo que cambia entre el asistente de venta y el de nómina. */
    variantes: Record<
      'venta' | 'nomina',
      {
        title: string;
        subtitle: string;
        /** Tira del inicio del módulo. */
        invitacion: { title: string; desc: string };
        /** Cabecera del cierre. */
        finalizar: { title: string; desc: string };
      }
    >;
    invitacion: { actions: { completar: string; omitir: string } };
    /** Acceso desde Configuración; el título es el de la variante. */
    acceso: { hint: string; desc: string; abrir: string };
    asistente: {
      eyebrow: string;
      pasos: {
        empresa: { label: string; hint: string };
        rededoc: { label: string; hint: string };
        certificado: { label: string; hint: string };
        habilitaciones: { label: string; hint: string };
        resolucion: { label: string; hint: string };
        finalizar: { label: string; hint: string };
      };
      /** Panel de un paso todavía sin contenido. */
      pendiente: { title: string };
      actions: { guardarYContinuar: string; continuar: string };
    };
  };
  /** Copy de los inicios (landing) de cada módulo. */
  inicio: {
    /** Aviso del inicio cuando el usuario no tiene el permiso de ninguna de sus tarjetas. */
    sinTarjetas: { title: string; desc: string };
    /** Selector del período de las gráficas (mes o año en curso). */
    periodo: { aria: string; mes: string; trimestre: string; anio: string };
    /** Ingresos contra egresos del resumen del negocio (`general/tarjeta/resumen-negocio/`). */
    resultadoResumen: {
      titulo: string;
      desc: string;
      resultado: string;
      ingreso: string;
      egreso: string;
      sinMovimiento: { mes: string; anio: string };
      error: { title: string; desc: string };
    };
    /** Gráfica de ventas o compras (`comercial-resumen/`), por `tipo`. */
    comercialResumen: {
      porTipo: Record<
        'venta' | 'compra',
        {
          titulo: string;
          desc: string;
          sinMovimiento: { mes: string; anio: string };
          error: string;
        }
      >;
      documento: string;
      documentos: string;
      errorDesc: string;
    };
    carteraResumen: {
      porTipo: Record<
        'cobrar' | 'pagar',
        { titulo: string; cifra: string; sinPendiente: string; verInforme: string }
      >;
      saldoAl: string;
      vigente: string;
      vencido: string;
      error: { title: string; desc: string };
    };
    /** Aviso del inicio de Contabilidad (`contabilidad/tarjeta/pendiente-contabilizar/`); `{n}` es la cantidad. */
    pendienteContabilizar: { uno: string; varios: string; verDetalle: string };
    /** Inconsistencias guardadas del mes en curso, bajo la cascada (`inconsistencia/lista/`). */
    inconsistencias: { titulo: string; una: string; varias: string; verUtilidad: string };
    /** Estado de resultados en cascada del inicio de Contabilidad (`contabilidad/tarjeta/estado-resultados/`). */
    estadoResultados: {
      titulo: string;
      desc: string;
      /** Rango pintado bajo el título: `{desde}` y `{hasta}` en fecha corta. */
      rango: string;
      /** Rótulo de un trimestre: `{n}` del 1 al 4 y `{anio}`. */
      trimestre: string;
      /** Texto del segmentado cuando lo elegido no es el período en curso. */
      segmento: { mes: string; trimestre: string };
      selectorMes: {
        elegirMes: string;
        elegirTrimestre: string;
        anioAnterior: string;
        anioSiguiente: string;
      };
      tarjetas: { vendimos: string; gastamos: string; nos_quedo: string };
      /** Tras el margen redondeado: "12 de cada 100 pesos de ventas". */
      deCada100: string;
      /** `sube`/`baja` solo para lectores de pantalla: la flecha es visual. */
      variacion: { sube: string; baja: string; vs: string };
      /** Rótulo de cada fila de la cascada, por su `clave`. */
      cascada: Record<
        | 'ventas'
        | 'costo_ventas'
        | 'utilidad_bruta'
        | 'gastos_operacion'
        | 'utilidad_operacional'
        | 'otros_netos'
        | 'impuestos'
        | 'utilidad_neta',
        string
      >;
      leyenda: {
        entrada: string;
        salida: string;
        subtotal: string;
        ganancia: string;
        perdida: string;
      };
      sinMovimiento: string;
      error: { title: string; desc: string };
    };
    contratoResumen: {
      titulo: string;
      cifra: string;
      terminados: string;
      sinContratos: string;
      deTotal: string;
      corteAl: string;
      movimiento: string;
      ingresos: string;
      retiros: string;
      verContratos: string;
      error: { title: string; desc: string };
    };
    general: {
      /** Encabezado del inicio: el resumen del negocio. */
      titulo: string;
      /** Asistente de datos iniciales: solo en contenedores recién creados. */
      datosIniciales: {
        title: string;
        desc: string;
        actions: { cargar: string; omitir: string };
        /** Acuse de la siembra: qué entró al contenedor. */
        resultado: {
          title: string;
          desc: string;
          /** Etiqueta de la línea de suma, al pie del recibo. */
          totalLabel: string;
          modelos: Readonly<Record<string, string>>;
          actions: { cerrar: string };
        };
      };
    };
  };
  seguridad: {
    title: string;
    menu: { usuarios: string; grupos: string };
    grupos: {
      searchPlaceholder: string;
      columns: { id: string; nombre: string };
      confirms: { delete: string };
      form: {
        createTitle: string;
        editTitle: string;
        createSubtitle: string;
        editSubtitle: string;
        fields: { nombre: string };
        validation: { required: string };
        toasts: {
          createSuccess: { title: string; desc: string };
          editSuccess: { title: string; desc: string };
          createError: { title: string; desc: string };
          editError: { title: string; desc: string };
        };
      };
      detalle: {
        eyebrow: string;
        desc: string;
        notFound: { title: string; desc: string };
        tabs: { documento: string; modelo: string; permiso: string };
        documentos: AccionesMatrizDict;
        modelos: AccionesMatrizDict;
        permisos: PermisosListaDict;
      };
    };
    usuarios: {
      searchPlaceholder: string;
      columns: {
        nombre: string;
        correo: string;
        rol: string;
        propietario: string;
        administrador: string;
      };
      /** Valores de la columna `rol` (`enumKeyPrefix`), derivada de las banderas. */
      roles: { propietario: string; administrador: string; soporte: string; miembro: string };
      actions: { invitar: string };
      empty: { title: string; sub: string };
      invitar: {
        title: string;
        subtitle: string;
        fields: {
          usuario: string;
          usuarioPlaceholder: string;
          usuarioHint: string;
          usuarioInvalid: string;
        };
        submit: string;
        sending: string;
      };
      detalle: {
        eyebrow: string;
        tabs: { documentos: string; modelos: string; permisos: string; grupos: string };
        fields: { usuarioId: string; rol: string };
        accesoHint: string;
        notFound: { title: string; desc: string };
        propietario: { title: string; desc: string };
        /** Marcar o desmarcar administrador desde la ficha. */
        administrador: {
          title: string;
          desc: string;
          hacer: string;
          quitar: string;
          /** Por qué no puede cambiarse a sí mismo. */
          propio: string;
          confirmar: {
            hacerHeader: string;
            hacerMessage: string;
            quitarHeader: string;
            quitarMessage: string;
            cancel: string;
          };
          toasts: {
            hecho: { title: string; desc: string };
            quitado: { title: string; desc: string };
            error: { title: string; desc: string };
          };
        };
        aplicaciones: {
          label: string;
          /** «{n} de {total}», junto a la etiqueta. */
          contador: string;
          darHint: string;
          quitarHint: string;
          empty: string;
          /** Propietario o administrador: ve todas sin importar las marcadas. */
          administra: string;
          soloLectura: string;
          toasts: {
            error: { title: string; desc: string };
            loadError: { title: string; desc: string };
          };
        };
        documentos: AccionesMatrizDict;
        modelos: AccionesMatrizDict;
        permisos: PermisosListaDict;
        grupos: {
          count: { one: string; other: string };
          agregar: string;
          quitar: string;
          /** El nombre de la fila lleva a la ficha del grupo. */
          verGrupo: string;
          empty: { title: string; desc: string };
          hint: string;
          soloLectura: string;
          dialog: {
            title: string;
            subtitle: string;
            search: string;
            agregar: string;
            agregado: string;
            noResults: string;
            /** La empresa no tiene grupos todavía. */
            sinGrupos: { title: string; desc: string; crear: string };
          };
          toasts: {
            error: { title: string; desc: string };
            loadError: { title: string; desc: string };
          };
        };
      };
      confirms: { deleteHeader: string; deleteOne: string; deleteMany: string };
      toasts: {
        loadError: { title: string; desc: string };
        deleteSuccess: { title: string; desc: string };
        deleteError: { title: string; desc: string };
        inviteSuccess: { title: string; desc: string };
        inviteError: { title: string; desc: string };
      };
    };
  };
  configuracion: {
    title: string;
    subtitle: string;
    tabs: { general: string; humano: string; venta: string; compra: string; usuario: string };
    /** Área Usuario: sede, almacén y caja por defecto de quien está autenticado. */
    usuario: {
      predeterminados: { title: string; hint: string };
      fields: { sede: string; almacen: string; caja: string };
    };
    /** Área Compra: la persona que recibe en la recepción de documentos. */
    compra: {
      recibe: { title: string; hint: string };
      fields: {
        documento: string;
        identificacion: string;
        numeroIdentificacion: string;
        nombres: string;
        apellidos: string;
        cargo: string;
        area: string;
      };
      validation: { required: string; maxLength: string };
    };
    unsavedChanges: string;
    actions: { save: string };
    general: {
      parametros: {
        title: string;
        hint: string;
        groups: { fiscal: string; emision: string; contabilidad: string };
      };
      uvt: { hint: string; label: string };
      emitirAutomaticamente: { label: string; hint: string };
      contabilizarAutomaticamente: { label: string; hint: string };
      documentoTipo: {
        title: string;
        hint: string;
        columns: {
          id: string;
          nombre: string;
          consecutivo: string;
          resolucion: string;
          resolucionNumero: string;
          resolucionPrefijo: string;
          venta: string;
          compra: string;
          cuentaCobrar: string;
          cuentaPagar: string;
        };
        fields: {
          consecutivo: string;
          resolucion: string;
          resolucionPlaceholder: string;
          cuentaCobrar: string;
          cuentaPagar: string;
        };
        dialog: { title: string; groups: { numeracion: string; cuentas: string } };
        validation: { required: string; consecutivoMin: string };
        empty: { title: string; sub: string };
        toasts: {
          saveSuccess: { title: string; desc: string };
          saveError: { title: string; desc: string };
          loadError: { title: string; desc: string };
        };
      };
      tabs: { documentos: string; impuestos: string };
      impuesto: {
        hint: string;
        columns: {
          id: string;
          nombre: string;
          nombreExtendido: string;
          tipo: string;
          porcentaje: string;
          porcentajeBase: string;
          venta: string;
          compra: string;
          cuenta: string;
        };
        fields: { cuenta: string; cuentaHint: string };
        dialog: { title: string };
        empty: { title: string; sub: string };
        toasts: {
          saveSuccess: { title: string; desc: string };
          saveError: { title: string; desc: string };
          loadError: { title: string; desc: string };
        };
      };
      validation: { required: string };
    };
    humano: {
      section: { title: string; hint: string };
      fields: { salarioMinimo: string; factor: string; auxilioTransporte: string };
      licenciaNoRemuneradaAfectaPension: { label: string; hint: string };
      aporteParafiscalesNovedad: { label: string; hint: string };
      validation: { required: string };
      tabs: { conceptosNomina: string; conceptos: string; provision: string; aporte: string };
      hints: { conceptosNomina: string; conceptos: string; provision: string; aporte: string };
      /** Nombres legibles de los códigos `tipo` de provisión y aporte (`CESANTIA`, `PENSION`…). */
      tipos: Record<string, string>;
      aporte: {
        columns: { id: string; tipo: string; cuenta: string };
        empty: { title: string; sub: string };
        toasts: {
          saveSuccess: { title: string; desc: string };
          saveError: { title: string; desc: string };
          loadError: { title: string; desc: string };
        };
      };
      provision: {
        columns: {
          id: string;
          tipoCosto: string;
          tipo: string;
          cuentaDebito: string;
          cuentaCredito: string;
        };
        empty: { title: string; sub: string };
        toasts: {
          saveSuccess: { title: string; desc: string };
          saveError: { title: string; desc: string };
          loadError: { title: string; desc: string };
        };
      };
      concepto: {
        columns: { id: string; nombre: string; tipo: string; porcentaje: string };
        actions: { cuentas: string };
        empty: { title: string; sub: string };
        toasts: { loadError: { title: string; desc: string } };
      };
      conceptoCuenta: {
        dialog: { title: string; hint: string };
        columns: { id: string; tipoCosto: string; cuenta: string };
        fields: { tipoCosto: string; cuenta: string };
        actions: { agregar: string };
        validation: { required: string; duplicado: string };
        empty: { title: string; sub: string };
        confirmDelete: string;
        toasts: {
          addSuccess: { title: string; desc: string };
          saveSuccess: { title: string; desc: string };
          saveError: { title: string; desc: string };
          deleteSuccess: { title: string; desc: string };
          deleteError: { title: string; desc: string };
          loadError: { title: string; desc: string };
        };
      };
      conceptoNomina: {
        columns: { id: string; nombre: string; concepto: string };
        dialog: { title: string };
        fields: { concepto: string; conceptoPlaceholder: string };
        validation: { required: string };
        empty: { title: string; sub: string };
        toasts: {
          saveSuccess: { title: string; desc: string };
          saveError: { title: string; desc: string };
          loadError: { title: string; desc: string };
        };
      };
    };
    venta: {
      tabs: { formato: string; aiu: string };
      formato: {
        section: { title: string; hint: string };
        fields: { informacionSuperior: string; informacionInferior: string };
        hints: { informacionSuperior: string; informacionInferior: string };
        validation: { max: string };
        /** Tirilla del POS: reusa las etiquetas de `fields`. */
        pos: {
          section: { title: string; hint: string };
          hints: { informacionSuperior: string; informacionInferior: string };
        };
      };
      aiu: {
        section: { title: string; hint: string };
        fields: {
          administracion: string;
          imprevisto: string;
          utilidad: string;
          placeholder: string;
        };
      };
    };
    empresa: {
      sections: {
        identidad: { title: string; hint: string };
        contacto: { title: string; hint: string };
      };
      fields: {
        razonSocial: string;
        nombreCorto: string;
        tipoPersona: string;
        /** Rótulo del campo compuesto tipo · número · DV. */
        identificacionGroup: string;
        identificacion: string;
        numeroIdentificacion: string;
        digitoVerificacion: string;
        direccion: string;
        ciudad: string;
        ciudadPlaceholder: string;
        telefono: string;
        correo: string;
        correoCopia: string;
      };
      validation: { required: string; emailInvalid: string; onlyDigits: string };
    };
    toasts: {
      saveSuccess: { title: string; desc: string };
      saveError: { title: string; desc: string };
      loadError: { title: string; desc: string };
    };
  };
  /**
   * Página «Mi empresa». Los campos del formulario **no** viven acá: son los de
   * `configuracion.empresa`, porque el componente que los pinta lo comparte con
   * el asistente de facturación electrónica. Acá solo va lo propio de la página.
   */
  empresa: {
    title: string;
    subtitle: string;
    groups: { logotipo: string; identificacion: string; contacto: string };
    dialog: { title: string; subtitle: string };
    logo: {
      formats: string;
      alt: string;
      toasts: {
        uploadSuccess: { title: string; desc: string };
        uploadError: { title: string; desc: string };
        removeSuccess: { title: string; desc: string };
        removeError: { title: string; desc: string };
      };
    };
  };
}
