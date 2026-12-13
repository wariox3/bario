# Liquidación — pendientes a coordinar con backend

Contexto: el ERP (`apps/erp/src/app/features/humano/proceso/liquidacion/`) tiene la
liquidación de contratos en el frontend: listado, workspace con ciclo de vida (generar →
aprobar, reliquidar), edición de la cabecera, adiciones y deducciones e impresión. Según el
OpenAPI del **2026-12-13** ya están publicados `PATCH liquidacion-adicional/{id}/`, la
identificación del empleado en `HumLiquidacion` y el filtro `operacion` de
`concepto/seleccionar/`. Queda solo lo que el schema no deja verificar.

## 1. Efecto del `PATCH humano/liquidacion/{id}/`

El frontend edita, en borrador, `fecha_ultimo_pago`, `fecha_ultimo_pago_cesantia`,
`fecha_ultimo_pago_prima`, `fecha_ultimo_pago_vacacion` y `comentario`. Confirmar:

1. Que `reliquidar/` usa estas fechas guardadas (y no las vuelve a leer del contrato). El
   frontend le avisa a la persona que, después de editar, reliquide.
2. Que el backend rechaza el `PATCH` si la liquidación ya está generada o aprobada.

## 2. Filtros a confirmar (`campos_filtrables`)

El schema no publica qué campos acepta cada `lista/`. El frontend usa estos:

| Endpoint                       | Filtro                                      | Uso                                    |
| ------------------------------ | ------------------------------------------- | -------------------------------------- |
| `liquidacion-adicional/lista/` | `liquidacion_id`                            | Fijo: acota a la liquidación abierta   |
| `liquidacion/lista/`           | `id`, `contrato_id`, `fecha_hasta`          | Filtros del listado                    |
| `liquidacion/lista/`           | `estado_generado`, `estado_aprobado`        | Filtros del listado                    |
| `liquidacion/lista/`           | `contrato__contacto__numero_identificacion` | Buscar por identificación del empleado |
| `liquidacion/lista/`           | `contrato__contacto__nombre_corto`          | Buscar por nombre del empleado         |

Y el ordenamiento `id` en `liquidacion-adicional/lista/`.

El filtro fijo `liquidacion_id` es el crítico: si el backend no lo acepta, la tabla de
adicionales muestra los de **todas** las liquidaciones.

## 3. `imprimir/`

El frontend manda solo `{ "liquidacion_id": 1 }`. El ERP anterior le agregaba `filtros`,
`limite`, `desplazar`, `modelo` y `tipo`; confirmar que no hacen falta.
