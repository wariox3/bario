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

## 2. Observado de paso: fecha inválida en un filtro da 500 (2026-12-13)

Un filtro de fecha con un valor que no es fecha (`{"propiedad": "documento__fecha", "operador": "=",
"valor": "1"}`) responde **500 con una página HTML** en vez de un 400. Pasa en los informes de
cualquier módulo (visto en `venta/informe/venta-item/` y `humano/informe/nomina-detalle/`): es del
motor de filtros del backend. Desde la pantalla no ocurre, porque el datepicker siempre manda una
fecha válida; se anota para que backend lo valide.
