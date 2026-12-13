# Venta — pendientes por revisar

Bitácora de lo que quedó **por confirmar con backend** en Venta. Cada pendiente vive además como
`TODO(backend)` en su archivo; acá está el índice. Al resolver uno, **bórralo de esta lista** y quita
el `TODO(backend)` del código.

---

## 1. Verificación contra el backend de la migración de endpoints (2026-12-13)

Probado contra `reddocapi.uk` (tenant `demo`, solo lecturas) con lo que declara el front: la lista,
cada campo que pinta la tabla, cada filtro con el operador que manda la pantalla, cada orden y el
Excel.

| Endpoint                                   | Lista | Columnas               | Filtros | Excel |
| ------------------------------------------ | ----- | ---------------------- | ------- | ----- |
| `POST /venta/informe/venta-item/`          | ok    | ok                     | 7/7 ok  | ok    |
| `POST /venta/informe/pendiente-facturar/`  | ok    | sin filas para validar | 4/7     | ok    |
| `POST /venta/utilidad/emitir-electronico/` | ok    | ok                     | 4/4 ok  | n/a   |

Resuelto: `venta-item` ya trae `subtotal`, `impuesto` y `contacto_numero_identificacion`, que en
la primera verificación (contra `lumber`) faltaban.

No se probaron, porque escriben: `…/emitir-electronico/emitir/` y `/venta/proceso/regenerar-afectado/`.
Los dos están en el schema.

### 1.1 Filtros que `pendiente-facturar` rechaza

`puesto__nombre`, `modalidad__nombre` y `cantidad` responden **400** («Propiedad … no permitida»).
El front los ofrece en el modal de filtros (`PENDIENTE_FACTURAR_FILTER_FIELDS`), así que elegirlos
deja la tabla vacía con el toast de error de carga. Pendiente: que backend los sume a los campos
filtrables o quitarlos del front.

Las columnas de este informe tampoco se pudieron contrastar: `demo` no tiene pendientes por facturar.

Sigue igual el 2026-12-13 (segunda pasada, `semantica` y `demo`). La whitelist está en
`general/serializers/documento_detalle_informe.py`: del puesto y la modalidad solo acepta el id
(`puesto_id`, `modalidad_id`), y de las cantidades de la línea solo `afectado` y `pendiente`. Contra
el serializer, las columnas y el modelo del informe sí coinciden.

## 2. Observado de paso: fecha inválida en un filtro da 500 (2026-12-13)

Un filtro de fecha con un valor que no es fecha (`{"propiedad": "documento__fecha", "operador": "=",
"valor": "1"}`) responde **500 con una página HTML** en vez de un 400. Pasa en los informes de
cualquier módulo (visto en `venta/informe/venta-item/` y `humano/informe/nomina-detalle/`): es del
motor de filtros del backend. Desde la pantalla no ocurre, porque el datepicker siempre manda una
fecha válida; se anota para que backend lo valide.

Sigue igual el 2026-12-13 (segunda pasada). **Y desde la pantalla sí ocurre con el número:** los
filtros `documento__numero` de `venta-item` y `pendiente-facturar` (y `numero` en las tres utilidades
de emisión, cuentas por cobrar, cuentas por pagar y movimientos) están declarados `type: 'string'`
sobre un entero. Con «es» y un texto no numérico (`abc`) el backend responde **500**; «contiene»
funciona.

**Corregido en el front el 2026-12-13:** todo filtro `numero` / `documento__numero` sobre un
documento o movimiento pasó a `type: 'number'` (32 listados, informes y utilidades). Con eso la
pantalla solo deja escribir números y ya no puede provocar el 500. Se exceptúa la resolución, cuyo
`numero` sí es texto. El 500 del backend con un valor inválido sigue abierto.

## 3. Generar recurrentes sigue en la ruta anterior (2026-12-13)

`core/module-config/actions/generar-recurrente/generar-recurrente.service.ts` pega a
`POST /general/documento/generar-recurrente/`. El backend la conserva («ruta anterior», mismo
permiso), pero las vigentes son `POST /venta/proceso/generar-recurrente/` y
`POST /compra/proceso/generar-recurrente/`, que además rechazan un destino de otro módulo. Mismo
body y misma respuesta (`{ generados }`). Pendiente del front: elegir la ruta por el módulo del
documento. No se probó, porque escribe.

Lo mismo pasa en la app de turnos: `/general/documento-detalle/regenerar-horas/` y
`/general/documento/analitica-horas/` tienen sus vigentes en `/turno/proceso/regenerar-horas/` y
`/turno/tarjeta/analitica-horas/` (la segunda respondió 200 en `semantica`).

**Corregido el 2026-12-13.** `GenerarRecurrenteService.generar(modulo, payload)` arma
`/<modulo>/proceso/generar-recurrente/`; el módulo sale del mismo mapa que ya decide el tipo
(16 → venta, 32 → compra; en «Recurrente» del listado: factura de venta y cuenta de cobro → venta,
compra → compra). Turnos pasó a `/turno/proceso/regenerar-horas/` y
`/turno/tarjeta/analitica-horas/`. Las cuatro rutas están en el OpenAPI desplegado; no se probaron en
vivo (las de proceso escriben).

## 4. Descartar en emisión electrónica no existe en el backend (2026-12-13)

Confirmado en el código del backend; el detalle está en `humano/PENDIENTES.md` §1.5. Afecta por
igual a `utilidades/enviar-factura-electronica`.
