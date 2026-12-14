import type { FormularioDocumentoDict } from './formulario-documento.dict';

export const formularioDocumentoEs: FormularioDocumentoDict = {
  acciones: { cancelar: 'Cancelar', eliminar: 'Eliminar' },
  confirmarEliminarTitulo: 'Confirmar eliminación',
  cambiosSinGuardar: 'Cambios sin guardar',
  masInformacion: { title: 'Más información', hint: 'opcional' },
  documentoPago: {
    hint: 'Pagos recibidos del documento',
    add: 'Agregar pago',
    empty: 'No hay pagos registrados',
    removePago: 'Eliminar pago',
    pendingSuffix: 'sin guardar',
    anulado: 'Anulado',
    confirmDelete: '¿Eliminar este pago?',
    columns: {
      id: 'ID',
      cuentaBanco: 'Cuenta de banco',
      monto: 'Monto',
      acciones: 'Acciones',
      estado: 'Estado',
    },
    cuentaBancoPlaceholder: 'Selecciona…',
    totalRecibido: 'Total recibido',
    saldo: 'Saldo pendiente',
    excedenHint: 'Los pagos superan el total: el documento no se podrá aprobar',
    toasts: {
      sinDetalles: {
        title: 'Sin valor por cobrar',
        desc: 'Agrega detalles con valor antes de registrar pagos',
      },
      sinSaldo: {
        title: 'Sin saldo por cobrar',
        desc: 'Los pagos ya cubren el total del documento',
      },
      saveError: { title: 'Error al guardar', desc: 'No se pudo guardar el pago' },
      noRegistrados: {
        title: 'Pagos sin registrar',
        desc: 'El documento se guardó, pero algunos pagos no se registraron. Edítalo para agregarlos',
      },
    },
  },
  vencimiento: {
    desvio: {
      mas: {
        one: '1 día más que el plazo ({dias} d)',
        other: '{n} días más que el plazo ({dias} d)',
      },
      menos: {
        one: '1 día menos que el plazo ({dias} d)',
        other: '{n} días menos que el plazo ({dias} d)',
      },
    },
    usar: 'Usar {fecha}',
    usarTitle: 'Volver al vencimiento que dicta el plazo de pago',
    anteriorAFecha: 'El vencimiento no puede ser anterior a la fecha.',
    contado: 'De contado: vence el mismo día de la fecha.',
  },
  lotesLinea: {
    boton: {
      tooltip: 'Lotes de la línea',
      faltan: 'Sin lotes',
      noCuadra: 'No cuadra',
      varios: '{n} lotes',
    },
    dialog: {
      title: 'Lotes de la línea',
      hintEntrada:
        'Digita cada lote como viene en el empaque y reparte en ellos la cantidad de la línea. Si el lote ya está en inventario, sus fechas se llenan solas.',
      loteExistente: 'En inventario: usa sus fechas',
      loteExistenteHint:
        'Este lote ya tiene saldo y sus fechas están fijadas. Para cambiarlas, usa «Corregir fechas» en el informe de existencia por lote.',
      hintSalida:
        'Elige de qué lotes sale la cantidad. Se propone primero el que vence antes; puedes cambiar el reparto.',
      hintAfectado:
        'La línea afecta a otra ya aprobada: solo puede tomar de sus lotes, hasta lo que le queda pendiente.',
      cargando: 'Cargando lotes…',
      errorCarga: 'No se pudieron cargar los lotes. Cierra el diálogo e intenta de nuevo.',
      sinDisponibles: 'El ítem no tiene lotes con disponible en este almacén.',
      sinPendientes: 'La línea afectada no tiene lotes pendientes.',
      sugerir: 'Sugerir por vencimiento',
      sugerirHint: 'Reparte la cantidad empezando por el lote que vence antes',
      columns: {
        lote: 'Lote',
        cantidad: 'Cantidad',
        fechaVence: 'Vencimiento',
        fechaFabricacion: 'Fabricación',
        almacen: 'Almacén',
        disponible: 'Disponible',
        pendiente: 'Pendiente',
      },
      lotePlaceholder: 'Código del lote',
      agregar: 'Agregar lote',
      quitar: 'Quitar lote',
      empty: 'Sin lotes. Agrega el primero',
      suma: 'Suma de los lotes',
      noCuadra:
        'La suma de los lotes debe ser igual a la cantidad de la línea para poder aprobar el documento.',
      aplicar: 'Aplicar',
      validation: {
        required: 'Obligatorio',
        cantidad: 'Debe ser mayor que cero',
        repetidos: 'Hay lotes repetidos: cada código va una sola vez por línea.',
        fechasInvertidas: 'Es posterior al vencimiento',
        maximo: 'Supera lo que tiene el lote',
      },
    },
  },
};
