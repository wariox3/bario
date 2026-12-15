# Aporte a seguridad social — pendientes a coordinar con backend

Contexto: el ERP (`apps/erp/src/app/features/humano/proceso/aporte/`) tiene el aporte a
seguridad social (planilla PILA) en el frontend: cabecera, workspace con ciclo de vida
(cargar contratos → generar → aprobar), pestañas de contratos, líneas liquidadas y
entidades, plano del operador y exportaciones. Lo que sigue es lo que falta del lado del
backend. Según el OpenAPI del **2026-12-13** ya están publicados `aporte/imprimir/`, los
tres `…/excel/` de las pestañas y el empleado en `HumAporteContrato` y `HumAporteDetalle`;
queda lo que el schema no deja verificar.

Convenciones que asume el frontend:

- Las acciones sobre un aporte lo identifican con **`aporte_id`** en el cuerpo (no `id`)
  y responden el aporte actualizado.
- Los tres niveles (`aporte-contrato`, `aporte-detalle`, `aporte-entidad`) se listan por
  **`POST …/lista/`** con `{ filtros, ordenamientos }` en el cuerpo y `?page=` (de a 25) en
  la URL.
- Las FK van **sin `_id`** al escribir y al leer, y **con `_id`** al filtrar en un
  `lista/` (estándar decidido; si un `lista/` rechaza `x_id`, se agrega en el backend).
- Las exportaciones van por `POST …/excel/` con `{ filtros, ordenamientos }` más el
  `serializador`.

## 1. Filtros a confirmar (`campos_filtrables`)

El schema no publica qué campos acepta cada `lista/`. El frontend usa estos:

| Endpoint                 | Filtro                       | Uso                           |
| ------------------------ | ---------------------------- | ----------------------------- |
| `aporte-contrato/lista/` | `aporte_id`                  | Fijo: acota al aporte abierto |
| `aporte-detalle/lista/`  | `aporte_contrato__aporte_id` | Fijo: acota al aporte abierto |
| `aporte-entidad/lista/`  | `aporte_id`                  | Fijo: acota al aporte abierto |

Y estos ordenamientos: `contrato_id` (contratos), `aporte_contrato_id` (detalles), `tipo`
(entidades).

Los filtros fijos son los críticos: si el backend no los acepta, la pestaña muestra
registros de **todos** los aportes.

### Filtros de las tablas de contratos y detalles ❌ PENDIENTE (2026-11-10)

El filtro de cada pestaña ofrece lo mismo que el ERP anterior, más la identificación del
empleado. Hay que confirmar que estén en los `campos_filtrables` (o agregarlos). Un filtro
fuera de la whitelist **no da error**: el `lista/` responde sin filtrar, así que desde el
frontend no hay forma de notar que falta.

| Endpoint                 | `propiedad`                                                  | Operadores           |
| ------------------------ | ------------------------------------------------------------ | -------------------- |
| `aporte-contrato/lista/` | `id`                                                         | `=`, `!=`, `>`, `<`… |
| `aporte-contrato/lista/` | `contrato__contacto__numero_identificacion`                  | `=`, `contiene`, …   |
| `aporte-contrato/lista/` | `contrato__contacto__nombre_corto`                           | `=`, `contiene`, …   |
| `aporte-contrato/lista/` | `contrato_id`                                                | `=`, `!=`, `>`, `<`… |
| `aporte-detalle/lista/`  | `id`                                                         | `=`, `!=`, `>`, `<`… |
| `aporte-detalle/lista/`  | `aporte_contrato__contrato__contacto__numero_identificacion` | `=`, `contiene`, …   |
| `aporte-detalle/lista/`  | `aporte_contrato__contrato__contacto__nombre_corto`          | `=`, `contiene`, …   |
| `aporte-detalle/lista/`  | `aporte_contrato_id`                                         | `=`, `!=`, `>`, `<`… |

Ejemplo (detalles de un empleado dentro del aporte 2):

```json
{
  "filtros": [
    { "propiedad": "aporte_contrato__aporte_id", "operador": "=", "valor": 2 },
    {
      "propiedad": "aporte_contrato__contrato__contacto__nombre_corto",
      "operador": "contiene",
      "valor": "perez"
    }
  ],
  "ordenamientos": ["id"]
}
```

En el ERP anterior el "Contrato" de la pestaña de contratos filtraba por
`contrato__contacto_id` (el id del empleado, no el del contrato); acá va por `contrato_id`,
que es lo que muestra la columna.

### "Ver detalle" de un contrato (nóminas del periodo)

El modal de la pestaña de contratos cruza el contrato contra sus nóminas del periodo con
dos `lista/` en paralelo. Filtros que usa:

| Endpoint                   | Filtro                                          | Uso                      |
| -------------------------- | ----------------------------------------------- | ------------------------ |
| `documento/lista/`         | `documento_tipo__documento_clase_id` (= 701)    | Solo nóminas             |
| `documento/lista/`         | `contrato_id`                                   | Las del contrato         |
| `documento/lista/`         | `fecha` (`>=` desde, `<=` hasta del aporte)     | Dentro del periodo       |
| `documento-detalle/lista/` | `documento__documento_tipo__documento_clase_id` | Solo conceptos de nómina |
| `documento-detalle/lista/` | `documento__contrato_id`                        | Las del contrato         |
| `documento-detalle/lista/` | `documento__fecha` (rango del aporte)           | Dentro del periodo       |

Si `contrato_id` / `documento__contrato_id` no están en los `campos_filtrables`, el modal
muestra nóminas de **todos** los empleados. El ERP anterior además mandaba un
`serializador` (`lista_nomina`, `nomina`) que este backend no declara; ya no se manda.

## 2. Preguntas

1. **`POST humano/aporte/generar-entidad/`**: el schema dice que recalcula lo que se le debe
   a cada entidad desde los detalles. ¿`generar/` ya lo hace, o el frontend tiene que llamarlo
   después? Hoy no lo usa.
2. **Respuesta de `cargar-contrato/`**: el schema la declara como objeto genérico. El
   frontend lee `contratos` para el toast ("N contratos en la planilla"). ¿Responde el
   aporte completo, como las otras acciones?
3. **`presentacion`** (`S` sucursal / `U` única): ¿qué cambia en la liquidación?
