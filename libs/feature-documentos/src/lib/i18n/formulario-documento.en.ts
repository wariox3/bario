import type { FormularioDocumentoDict } from './formulario-documento.dict';

export const formularioDocumentoEn: FormularioDocumentoDict = {
  acciones: { cancelar: 'Cancel', eliminar: 'Delete' },
  confirmarEliminarTitulo: 'Confirm deletion',
  cambiosSinGuardar: 'Unsaved changes',
  masInformacion: { title: 'More information', hint: 'optional' },
  documentoPago: {
    hint: 'Payments received for the document',
    add: 'Add payment',
    empty: 'No payments registered',
    removePago: 'Remove payment',
    pendingSuffix: 'unsaved',
    anulado: 'Voided',
    confirmDelete: 'Remove this payment?',
    columns: {
      id: 'ID',
      cuentaBanco: 'Bank account',
      monto: 'Amount',
      acciones: 'Actions',
      estado: 'Status',
    },
    cuentaBancoPlaceholder: 'Select…',
    totalRecibido: 'Total received',
    saldo: 'Outstanding balance',
    excedenHint: 'Payments exceed the total: the document cannot be approved',
    toasts: {
      sinDetalles: {
        title: 'Nothing to collect',
        desc: 'Add details with a value before registering payments',
      },
      sinSaldo: {
        title: 'Nothing left to collect',
        desc: 'Payments already cover the document total',
      },
      saveError: { title: 'Save failed', desc: 'The payment could not be saved' },
      noRegistrados: {
        title: 'Payments not registered',
        desc: 'The document was saved, but some payments were not registered. Edit it to add them',
      },
    },
  },
  vencimiento: {
    desvio: {
      mas: {
        one: '1 day later than the term ({dias} d)',
        other: '{n} days later than the term ({dias} d)',
      },
      menos: {
        one: '1 day earlier than the term ({dias} d)',
        other: '{n} days earlier than the term ({dias} d)',
      },
    },
    usar: 'Use {fecha}',
    usarTitle: 'Go back to the due date set by the payment term',
    anteriorAFecha: 'The due date cannot be earlier than the date.',
    contado: 'Cash payment: due on the same date.',
  },
  lotesLinea: {
    boton: {
      tooltip: 'Line lots',
      faltan: 'No lots',
      noCuadra: 'Mismatch',
      varios: '{n} lots',
    },
    dialog: {
      title: 'Line lots',
      hintEntrada:
        'Enter each lot as printed on the package and split the line quantity among them. If the lot is already in stock, its dates fill in on their own.',
      loteExistente: 'In stock: uses its dates',
      loteExistenteHint:
        'This lot already has stock and its dates are fixed. To change them, use “Fix dates” in the lot stock report.',
      hintSalida:
        'Choose which lots the quantity comes from. The earliest to expire is suggested first; you can change the split.',
      hintAfectado:
        'This line affects an approved line: it can only take from its lots, up to what is still pending.',
      cargando: 'Loading lots…',
      errorCarga: 'Could not load the lots. Close the dialog and try again.',
      sinDisponibles: 'The item has no lots with available stock in this warehouse.',
      sinPendientes: 'The affected line has no pending lots.',
      sugerir: 'Suggest by expiration',
      sugerirHint: 'Split the quantity starting with the lot that expires first',
      columns: {
        lote: 'Lot',
        cantidad: 'Quantity',
        fechaVence: 'Expiration',
        fechaFabricacion: 'Manufactured',
        almacen: 'Warehouse',
        disponible: 'Available',
        pendiente: 'Pending',
      },
      lotePlaceholder: 'Lot code',
      agregar: 'Add lot',
      quitar: 'Remove lot',
      empty: 'No lots. Add the first one',
      suma: 'Lots total',
      noCuadra: 'The lots must add up to the line quantity before the document can be approved.',
      aplicar: 'Apply',
      validation: {
        required: 'Required',
        cantidad: 'Must be greater than zero',
        repetidos: 'Some lots are repeated: each code goes once per line.',
        fechasInvertidas: 'Later than expiration',
        maximo: 'Exceeds what the lot has',
      },
    },
  },
};
