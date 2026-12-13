# Programación de nómina — pendientes a coordinar con backend

Contexto: el ERP (`apps/erp/src/app/features/humano/proceso/programacion/`) tiene la
programación de nómina completa en el frontend. Todos sus endpoints están publicados
(OpenAPI del **2026-12-13**), `notificar/` incluido: encola un correo por empleado, responde
202 y reenvía a todos en cada llamada. Queda lo que el schema no deja verificar.

## 1. Filtros para `campos_filtrables`

Sin estos, el `lista/` / `excel/` responde _"Propiedad … no permitida"_.

| Recurso                     | Campo                                              | Lo usa                                                | Estado                   |
| --------------------------- | -------------------------------------------------- | ----------------------------------------------------- | ------------------------ |
| `programacion-detalle`      | `programacion_id`                                  | Tabla de empleados del workspace                      | ❌                       |
| `adicional`                 | `programacion_id`                                  | Pestaña de adicionales                                | ❌                       |
| `documento`                 | `programacion_detalle_id`                          | "Ver nómina" de un empleado (`POST documento/lista/`) | ❌                       |
| `documento-informe`         | `programacion_detalle__programacion_id`            | Excel de nóminas                                      | ✅ (ejemplo del backend) |
| `documento-detalle-informe` | `documento__programacion_detalle__programacion_id` | Excel de conceptos                                    | ❓ por confirmar         |
| `movimiento`                | `documento_id`                                     | Movimientos contables de un documento                 | ❌                       |
| `grupo`                     | `periodo_id`                                       | Filtro del listado de grupos                          | ❌                       |

## 2. Para confirmar

- **`documento_tipo__documento_clase__grupo`** (filtros base de facturación electrónica de
  venta y compra): ¿`grupo` es una FK? Si lo es, por el estándar sería `…__grupo_id`.
- **Nombre de la identificación del empleado**: en `programacion-detalle` llega como
  `contacto_numero_identificacion`; en adicional, novedad y crédito como
  `contrato_contacto_numero_identificacion`. ¿Se unifica? El cambio en el frontend es de
  una línea.
