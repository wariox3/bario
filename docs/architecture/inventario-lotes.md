# Inventario por lotes

Análisis del 2026-11-30 sobre el backend (`api.reddoc`, commit `99fdeba`) y plan del front.
El backend no tiene tests de lotes: el contrato sale de leer el código y el schema, y hay que
confirmarlo contra la API antes de cada fase.

## Qué es

Un lote agrupa unidades del mismo ítem con un mismo origen (fabricación, vencimiento, código
impreso). El saldo deja de ser «100 de acetaminofén» y pasa a ser «60 del L01, que vence en
marzo, y 40 del L02, que vence en agosto». Sirve para trazabilidad, vencimientos (FEFO: sale
primero lo que vence antes), retiros de un lote y exigencias regulatorias (farmacia, alimentos,
cosméticos).

## Contrato del backend

- **Ítem**: `maneja_lote` (boolean). Solo un ítem de `inventario` puede manejarlo (400 sobre
  `maneja_lote`). Para cambiarlo, el ítem debe tener los saldos en cero en todos los almacenes;
  cuenta el saldo, no los movimientos. Si se cambia con historial, los documentos aprobados antes
  ya no se pueden desaprobar ni anular.
- **No hay maestro de lotes**: el lote es un código (mayúsculas) que nace al aprobar una entrada.
- **Línea de documento**: sub-lista `lotes: [{ lote, cantidad, fecha_vence, fecha_fabricacion }]`.
  En el read también llega `item_maneja_lote`. En el PATCH, la lista reemplaza los lotes de la
  línea; si no se manda, no se tocan. Mandar lotes con un ítem sin lote, o en un documento que no
  mueve inventario, da 400. Con un solo lote la cantidad puede omitirse.
- **Al aprobar**: un ítem con lote exige lotes, y su suma debe igualar la cantidad de la línea. El
  lote nunca queda negativo, aunque el ítem tenga `negativo`. Una línea con
  `documento_detalle_afectado` solo usa los lotes de la línea afectada, hasta lo pendiente.
- **Documentos con lote**: los que tienen `operacion_inventario` u `operacion_remision`: compra,
  entrada, salida, traslado, factura de venta, cuenta de cobro, POS, remisión, notas crédito y
  nota de ajuste.
- **Fechas**: las fija la entrada aprobada. Recibir un lote con saldo y otra fecha de vencimiento
  da error. No hay vencimiento obligatorio ni bloqueo de lotes vencidos.

| Endpoint                                                                      | Uso                                                                           |
| ----------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `GET /inventario/existencia-lote/seleccionar/?item_id&almacen_id&search`      | Lotes con disponible, FEFO                                                    |
| `GET /general/documento-detalle/<id>/lotes-pendientes/`                       | Lo que queda por devolver o facturar por lote                                 |
| `PATCH /inventario/existencia-lote/corregir-fechas/`                          | `{item_id, lote, fecha_vence?, fecha_fabricacion?}`; solo el grupo Inventario |
| `POST /inventario/informe/lista/` y `excel/` con `informe: 'existencia_lote'` | Saldo por ítem × almacén × lote, incluidos los agotados                       |

## Fases del front

0. **Verificación en staging**: aprobar, desaprobar y anular con lotes, más los cuatro endpoints.
1. **Hecho**:
   - `maneja_lote` en el modelo, el formulario, la ficha, la lista y el filtro del ítem.
   - El POS conserva el flag al editar.
   - Informe «Existencia lote» con Excel y la acción de fila «Corregir fechas».
   - El checkbox del formulario depende de `MANEJA_LOTE_EN_FORMULARIO`
     (`apps/erp/.../masters/item/item.constants.ts`), encendido desde la 0.1.38.
2. **Hecho — entradas**:
   - `libs/core/documento/lote`: tipos (`LoteLinea`, `ModoLotes`) y reglas puras
     (`estadoLotes`, `lotesConCantidad`, `lotesDelPayload`).
   - `DocumentEntityConfig.lotes` declara qué documentos capturan lotes. Hoy son la entrada de
     almacén y la factura de compra, en modo `entrada`. No se deriva de `inventoryEffect`, que
     también lo declaran documentos que el backend no mueve.
   - En `features/documentos/lotes/` están el botón de estado por fila, el diálogo «Lotes de la
     línea» (modo entrada) y el resumen de solo lectura bajo el ítem.
   - La línea lleva `lotes` en el `FormGroup`. Al cambiar de ítem se borran; un lote único sigue
     la cantidad. El payload los manda solo si el documento los captura y el ítem los maneja.
   - Lo que falta de esta fase:
     - El servicio de `seleccionar` y el reparto FEFO pasan a la fase 3.
     - Precargar las fechas de un lote ya existente depende de una duda abierta con backend.
3. **Hecho — salidas**:
   - `lotes: 'salida'` en factura de venta, cuenta de cobro, factura POS y POS electrónica (sus
     formularios del ERP), remisión, salida de almacén, nota crédito de compra, nota de ajuste y
     traslado.
   - En el traslado, cada línea decide por su sentido: la que sale (-1) elige el lote y la que
     entra (+1) lo digita.
   - `LoteService` (`libs/core`) consulta `seleccionar/` (todas las páginas) y
     `lotes-pendientes/`. `repartirFefo` hace el reparto.
   - Al abrir sin lotes, el diálogo propone FEFO. El botón «Sugerir por vencimiento» rehace el
     reparto, y cada cantidad se valida contra lo disponible del lote.
   - **Línea afectada**: si `lotes-pendientes/` de la línea origen trae algo (una remisión), el
     diálogo solo ofrece esos lotes, hasta lo pendiente. Si viene vacío (un pedido), el lote es
     libre y vuelve al modo del documento.
   - Si cambia el almacén de una línea de salida, se descartan sus lotes.
   - Pendiente: avisar antes de aprobar. Hoy lo avisa el botón de la fila en edición y, al
     aprobar, el mensaje del backend. En la ficha, con líneas paginadas, el conteo sería parcial.
4. **Hecho — devoluciones y afectados**:
   - `lotes: 'entrada'` en la nota crédito de venta y la nota de ajuste POS. Las líneas copiadas
     de la factura (`lineaReferenciaToFormValue`) traen sus lotes. La nota crédito de compra,
     en salida, también los trae como punto de partida.
   - Al importar líneas de una remisión en la factura, cada línea con lote llega con el reparto
     FEFO de `lotes-pendientes/` de su línea origen (`lotesSugeridos`).
   - **Decisión abierta**: las notas no enlazan `documento_detalle_afectado` con la línea de la
     factura, así que el backend deja el lote libre. Enlazarlas restringiría la nota a los lotes
     y cantidades pendientes de la factura, pero también activa `_validar_unidades_afectadas`.
     Es una decisión de producto y de backend.
5. **Hecho — POS**:
   - El catálogo sabe si el producto maneja lote (`manejaLote`), y la línea del carrito lo lleva en
     `item.maneja_lote`.
   - Al cobrar, antes de crear la factura, `CobroService` consulta los lotes con disponible de cada
     ítem en el almacén de la caja y los reparte FEFO (`asignarLotesFefo`). Si un ítem aparece en
     varias líneas, cada una toma de lo que dejó la anterior.
   - Si no alcanzan, el cobro se detiene con `LotesInsuficientesError` y su mensaje, sin crear la
     factura ni dejarla a medio cobrar.
   - La caja no ofrece elegir el lote a mano: siempre sale el que vence antes.

**Checkbox liberado:** `MANEJA_LOTE_EN_FORMULARIO` está en `true` desde `8f054f8a` (0.1.38), así
que cualquier usuario puede marcar un ítem con lote. La fase 0 queda como verificación del ciclo
completo (entrada, venta, remisión → factura, traslado, devolución, cobro POS y
desaprobar/anular).

Huecos conocidos con el checkbox ya visible (son del backend): la importación de líneas por
Excel y las facturas recurrentes crean líneas sin lotes, y el documento no aprueba hasta que se
digiten a mano. Se pidió al backend sumar Lote, Fecha vence y Fecha fabricación a la plantilla
de importación (2026-12-02).

## Dudas abiertas con backend

- Las notas crédito no enlazan `documento_detalle_afectado`, así que el lote queda libre.
- En una factura que descarga una remisión, `seleccionar` no trae los lotes remisionados
  (disponible 0): hay que usar `lotes-pendientes`.
- Los errores de aprobación traen ids crudos («item 5 del detalle 123»).
- No hay forma de listar los lotes agotados de un ítem para autocompletar en una entrada.
- Ni la importación de líneas por Excel ni los recurrentes generan lotes: esos documentos no
  aprueban hasta que se digiten.
- El PDF y la factura electrónica no muestran lote ni vencimiento.
