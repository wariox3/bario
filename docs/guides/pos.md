# Guía del POS (`apps/pos`)

> Cómo funciona la caja y dónde está cada pieza. El porqué de cada decisión está en
> `docs/architecture/pos-migracion.md` (análisis) y `pos-migracion-sprints.md`
> (plan y estado). Lo pendiente con backend, en `pos-consultas-backend.md`.

## Recorrido de quien vende

1. **Entrar a la empresa.** Login → `/contenedores` → `/t/<slug>/vender`. Solo entran
   empresas con el módulo de venta (`acceso_venta`); sin él, se vuelve a contenedores
   con un aviso (`core/acceso/venta-access.guard.ts`).
2. **Configurar la caja una vez.** `/t/<slug>/configuracion`, con tres dueños:
   - **Tipo de documento** (factura POS o POS electrónica): es **de la empresa** y vive en el
     backend (`GenConfiguracion.ven_pos_documento_tipo`, por `configuracion/campos/` y
     `actualizar/`). Cambiarlo lo cambia para todas sus cajas.
   - **Almacén, sede y caja:** son **del usuario** y viven en el backend
     (`/general/configuracion-usuario/`, por `ConfiguracionUsuarioStore` de `@reddoc/core`). Lo
     siguen a cualquier equipo y son los mismos que edita y propone el ERP (Configuración →
     Usuario). La caja tiene que ser de la sede: su catálogo se acota por `sede_id`. El almacén
     y la sede que un navegador guardó antes de existir esto quedan **de respaldo**, campo por
     campo, mientras el usuario no tenga los suyos; al guardar la página se suben al usuario y
     el respaldo se borra.
   - **Asesor por defecto:** es **del equipo** y se guarda en el navegador, por empresa. En
     el POS el asesor es quien atiende el mostrador, no el del cliente.

   La cuenta de cada cobro no se configura: sale del tipo de cuenta bancaria (ver Cobrar).
   Sin tipo y almacén, la caja avisa y no deja cobrar. Mientras se leen el tipo y la
   configuración del usuario no avisa nada; si falla el tipo (o la del usuario sin respaldo
   que alcance), avisa con un reintento.

3. **Abrir turno.** `/t/<slug>/turno`. Sin turno abierto la caja **no cobra**: Vender
   avisa con un enlace a Turno y el cobro lo frena (`TurnoActualStore`, que consulta
   `venta/turno/abierto/` al entrar a la empresa; un 404 es "sin turno", no un error). Se abre
   con la caja (`venta/caja/`, el administrador de cajas), la base y la cuenta de efectivo
   donde queda la base (obligatoria si la base es mayor que cero). Toda factura POS lleva el
   `turno` de quien la cobra. El diálogo propone la caja del usuario si sigue activa. El
   header muestra el turno y cuánto lleva desde cualquier pantalla.

   Sobre la lista de turnos va el tablero del turno en curso: lo vendido y lo que debe haber
   en cada cuenta al cerrar (`resumen/`), y el pre-cierre (`imprimir/`, 80 mm). **Cerrar**
   es el arqueo: lo contado por cuenta contra lo esperado, con la diferencia en vivo; el
   contado arranca vacío para que cerrar sin contar no dé "cuadra". El backend no cierra si
   queda alguna venta del turno sin aprobar o anular.

4. **Armar la venta.** Tocar una tarjeta o leer un código suma una unidad. Varias ventas
   abiertas en pestañas, que sobreviven a recargas. Cliente por defecto "Consumidor
   final"; al cambiarlo, las líneas se recotizan con su lista de precios (las editadas a
   mano se respetan). La caja no deja pasar del stock disponible.

   **Imprimir cuenta** (el botón de la impresora, junto a Cobrar) saca una pre-cuenta de
   80 mm con lo que se va a cobrar, para quien se lleva la cuenta y vuelve a pagar. La arma
   la caja (`vender/pre-cuenta/`) con el resumen del carrito y los datos de la empresa de
   `configuracion/campos/`: no crea documento ni consume número, la venta sigue editable y
   el papel dice "Documento no válido como factura". La ciudad de la empresa no sale porque
   la configuración solo trae su id.

5. **Cobrar.** Efectivo: lo recibido (con billetes sugeridos) y el cambio. Transferencia:
   el monto que entra a la cuenta, y la referencia del comprobante (opcional) va al comentario
   del documento, porque el pago no tiene dónde guardarla. El asesor sale de la caja y se puede cambiar.

   **Pago combinado.** No es un modo que se elija antes: si lo escrito no cubre el total, la
   banda «Falta por recibir» ofrece completarlo con otro medio (`F6`) y cada pago pasa a ser
   una fila con su monto y su cuenta. Admite un solo efectivo y hasta tres transferencias. El
   efectivo cubre lo que no se transfirió y solo de él sale cambio; lo transferido no puede
   pasar del total. Editar una fila no mueve las demás. No se cobra por menos del total: el
   backend lo aprobaría dejando el resto en cartera. Las cuentas están en `cobro/reparto.ts`.

   **La cuenta sale del medio.** El selector solo ofrece las cuentas bancarias de su tipo:
   el efectivo, las de tipo caja (`CUENTA_BANCO_TIPO_CAJA`, el 3); el resto, cualquier otro
   tipo (1 "Banco nacional", 2…). Si hay una sola, va puesta; si hay varias, se propone la
   última que usó esta caja con ese medio (en el navegador, `pos:cuentas:<slug>`) y si no,
   la elige quien cobra. Las cuentas se piden enteras cada vez que se abre el cobro y se
   filtran en el front, porque `cuenta-banco/seleccionar/` no declara filtro por tipo.

   Crédito y débito se ven deshabilitados y no se pueden elegir. El cobro crea el documento
   con sus líneas, registra el pago y lo aprueba. Al terminar se puede imprimir el PDF del
   backend.

6. **Documentos.** Sección Documentos del sidebar, `/t/<slug>/documentos/<documento>`: factura
   POS electrónica, factura POS, nota de ajuste POS y devolución POS. Viven solo en el POS: el
   ERP ya no los tiene en Venta. Cada uno se declara en `documentos.config.ts` con el mismo
   `DocumentEntityConfig` del ERP y todo va por `ENTITY_DATA_GATEWAY`.
   - **Listado** (`DocumentosListComponent`, uno para los cuatro), igual al del ERP: filtros,
     «Nuevo», ver y editar (los no aprobados) en la fila, eliminar en el menú «⋮» o lo marcado,
     y en «Acciones» imprimir lo que se ve (PDF o ZIP) y Excel. Las dos facturas suman imprimir
     en la fila, que abre el diálogo de impresión.
   - **Ficha** (`…/detalle/:id`, `DocumentoFichaComponent`): cabecera, líneas y pagos con las
     piezas de `@reddoc/feature-documentos`; aprobar, desaprobar, anular (facturas), editar e
     imprimir según `capacidadesDocumento`. Las electrónicas suman el menú Electrónico: emitir,
     corregir la cabecera electrónica e información de envíos. «Opciones» abre los archivos
     adjuntos, la contabilidad del documento (su libro, contabilizar y descontabilizar) y, en
     las notas, la corrección contable (sede, centro de costo, base y contacto sin desaprobar),
     con los mismos diálogos del ERP.
   - **Formularios** (`…/nuevo` y `…/editar/:id`): son los del ERP, copiados con la navegación
     del POS. `FacturaFormComponent` para las facturas y `NotaFormComponent` para las notas
     (factura de referencia con «Cargar líneas» y concepto de corrección en la de ajuste). Las
     líneas van en `LineasDocumentoComponent`, la tabla del ERP sin importar, AIU, lector ni
     centro de costo. «Crear tercero» y «Crear ítem» abren los diálogos rápidos de la caja.
     Editar un documento aprobado, incluso por URL, avisa y lleva a la ficha
     (`documentoEditableResolver`). Guardar termina en la ficha.
   - **Devolver:** la ficha de una factura aprobada y no anulada ofrece «Devolver», que abre
     la nota que le corresponde (la de ajuste para la electrónica, la devolución para la otra)
     con `…/nuevo?factura=<id>`: cliente, sede, almacén, método de pago, factura, líneas y pagos
     ya cargados. Desde ahí se ajusta como cualquier nota.
   - **En lote, desde el ERP:** contabilizar y descontabilizar muchos documentos a la vez
     (Contabilidad → Utilidades → Contabilizar).
   - **Enlaces viejos del ERP:** `/t/:slug/venta/<documento>/…` de estos cuatro documentos
     lleva al mismo documento y pantalla en el POS (`documentos-en-pos.ts`, en Venta del ERP,
     con la `posUrl` del entorno). Sin `posUrl` cae al inicio de Venta.

### Atajos

| Tecla      | Acción                                                |
| ---------- | ----------------------------------------------------- |
| `F2`       | Cobrar (en tablet, abre la venta)                     |
| `F3` o `/` | Ir al buscador                                        |
| `F4`       | Nueva venta                                           |
| `Enter`    | En modo código, buscar y agregar                      |
| `F1`–`F4`  | En el cobro: efectivo, transferencia, crédito, débito |
| `F6`       | En el cobro, completar lo que falta con otro medio    |
| `Enter`    | En el cobro, cobrar                                   |

Si se teclea sin ningún campo con foco (lo que hace el lector de barras), el foco salta al
buscador antes de que llegue la tecla. Con un modal abierto no se intercepta nada.

### Pantalla angosta (tablet)

Por debajo de 1024px el catálogo ocupa todo y la venta pasa a un drawer lateral, que se
abre desde la barra inferior (cantidad y total).

## Qué hacer con un cobro que quedó a medias

Si el cobro falla **después** de crear el documento (al registrar el pago o al aprobar),
la venta queda **bloqueada** con el número de ese documento: no se edita ni se cierra.

- **Reintentar** retoma desde donde falló, con los mismos pagos con que se empezó (se guardan
  con la venta y sobreviven a una recarga): no crea otra factura, registra solo los pagos que
  faltan y no aprueba un documento ya aprobado. Si el documento tiene pagos que no son los del
  cobro y no cubren el total, se detiene y lo dice en vez de aprobarlo a medio pagar.
- **Descartar** borra el documento sin aprobar y desbloquea la venta.

El cobro termina aunque se cierre el diálogo o se cambie de sección: sus efectos quedan en
el store de carritos.

## Mapa del código

```
apps/pos/src/app/
├── core/
│   ├── acceso/venta-access.guard.ts       acceso_venta
│   ├── documento/venta-pos.service.ts     crear, aprobar, eliminar, imprimir
│   ├── storage/pos-storage.service.ts     localStorage tolerante a fallos
│   └── utils/generar-id.ts                id local (sirve sin HTTPS)
├── features/
│   ├── vender/
│   │   ├── catalogo/      store, mapper, tarjeta, buscador
│   │   ├── carrito/       modelo, operaciones puras, store, panel, pestañas
│   │   ├── cobro/         medios de pago, pipeline reanudable, diálogo
│   │   ├── cliente/       alta rápida de cliente
│   │   ├── item-rapido/   alta rápida de ítem
│   │   └── pages/vender/  la pantalla de venta
│   ├── documentos/        factura POS (las dos), nota de ajuste y devolución POS:
│   │                      listado, ficha, formularios, tabla de líneas
│   ├── configuracion/     store de la caja + página
│   ├── caja/              administrador de cajas (lista, form, ficha)
│   └── turno/             turnos: lista, tablero, abrir/cerrar, TurnoActualStore
└── layouts/               shell (contenedores) y workspace (sidebar)
```

Lo que el POS comparte con el ERP vive en `@reddoc/core`: ítem, lista de precios, línea
comercial, pagos, cabecera POS, utilidades de contacto y permisos por modelo. La lógica de los
formularios de documentos (filas de líneas y pagos, líneas diferidas, salir sin guardar,
modelo de las notas) va en `@reddoc/core/formulario`, y los widgets de la ficha y del
formulario (pagos, lotes, impuestos, ítem, referencia, más información…) en
`@reddoc/feature-documentos`. Las pantallas sí están copiadas en cada app.

## Reglas al tocarlo

- **Las páginas de auth y los diccionarios se importan de `@reddoc/ui/auth` y
  `@reddoc/ui/i18n`**, no del barrel. Desde el barrel arrastran al bundle inicial todo lo
  que también usan las pantallas lazy (pasó de 1.14 a 1.45 MB). El budget del POS está a
  1.3 MB para que esa regresión rompa el build.
- **Nada de ids fijos del tenant**, con una excepción decidida por producto: el método de
  pago del documento va siempre con id `1` (`METODO_PAGO_POS_ID`, en `cobro.mapper.ts`),
  sea cual sea el medio, sin consultar el catálogo. El plazo sí se busca: el de 0 días.
- **Un medio de pago nuevo** se habilita en `cobro/medios-pago.ts` (con si entra a una
  cuenta de caja o de banco) y su formulario en el diálogo. El pipeline no cambia.
- **Una sola pestaña por empresa.** Las ventas se guardan como un solo bloque en
  `localStorage`; dos pestañas se las pisarían. `core/pestana/pestana-unica.service.ts` reserva
  la caja con Web Locks y el workspace muestra un aviso en la segunda pestaña, que toma la caja
  sola cuando la otra se cierra. Nada que escriba ventas debe montarse fuera del workspace.
- **Un diálogo dentro del panel de la venta va con `appendTo="body"`.** En tablet el panel vive
  en un `p-drawer` con `transform`, que encierra todo lo `position: fixed`: sin eso el modal se
  centra en el drawer y su máscara no cubre la pantalla.
- **Lo que guarda el navegador lleva versión o validación** (`esEstadoCarritos`,
  `esConfiguracionCaja`): un cambio de forma descarta lo viejo en vez de romper la caja.
- **Editar un ítem desde la caja** usa `PATCH item/{id}/` con solo los campos del modal
  (`itemRapidoToPatch`). `impuestos_ids` reemplaza la lista entera: el mapper suma los
  impuestos de compra que el ítem ya tenía. Con movimientos (`validar-uso`), tipo e
  inventario quedan bloqueados, como en el ERP.
- **Permisos:** `ModelPermissionsService` decide si se ofrecen el ítem rápido, la estrella
  de favorito, el lápiz de editar y el cliente rápido. Es UX: el backend responde 403 igual.

## Despliegue

El workflow `deploy.yml` despliega cualquier app afectada.

- **Staging:** `https://pos.reddoc.uk`, con secrets de deploy y clave de Turnstile
  configurados. El ERP y turnos lo ofrecen en el app-switcher (`posUrl`).
- **Producción:** `https://pos.reddoc.co`, también ofrecido por el ERP y turnos
  (`posUrl` en sus `environment.prod.ts`).
