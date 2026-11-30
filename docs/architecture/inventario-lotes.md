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
   - El checkbox del formulario está oculto tras `MANEJA_LOTE_EN_FORMULARIO`
     (`apps/erp/.../masters/item/item.constants.ts`) hasta que existan las fases 2, 3 y 5.
2. **Entradas**:
   - Bloque `libs/core/documento/lote` con tipos, servicio y reparto FEFO.
   - Diálogo de lotes por línea en la compra y la entrada de almacén.
   - Lotes en las fichas de solo lectura.
3. **Salidas**:
   - Selector con `seleccionar` y sugerencia FEFO.
   - Factura, cuenta de cobro, salida, remisión, traslado, nota crédito de compra y nota de ajuste.
4. **Afectados**: `lotes-pendientes` al importar una remisión a la factura, y las devoluciones.
5. **POS**:
   - Mientras no exista el reparto automático, bloquear la venta de ítems con lote.
   - Después, reparto FEFO al cobrar.

## Dudas abiertas con backend

- Las notas crédito no enlazan `documento_detalle_afectado`, así que el lote queda libre.
- En una factura que descarga una remisión, `seleccionar` no trae los lotes remisionados
  (disponible 0): hay que usar `lotes-pendientes`.
- Los errores de aprobación traen ids crudos («item 5 del detalle 123»).
- No hay forma de listar los lotes agotados de un ítem para autocompletar en una entrada.
- Ni la importación de líneas por Excel ni los recurrentes generan lotes: esos documentos no
  aprueban hasta que se digiten.
- El PDF y la factura electrónica no muestran lote ni vencimiento.
