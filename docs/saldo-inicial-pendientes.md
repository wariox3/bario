# Saldo inicial — pendientes con backend

Contexto: el saldo inicial es la cartera con la que una empresa arranca en el sistema. Existe en Cartera (cuentas por cobrar, `documento_tipo_id` 18) y en Tesorería (cuentas por pagar, `documento_tipo_id` 19). En el ERP anterior era un listado con importación por Excel: cada fila creaba un documento sin líneas, sin formulario ni ficha.

El listado de ambos módulos ya está en `apps/erp/src/app/features/documentos/saldo-inicial/`. `POST /general/documento/importar/` y `GET /general/documento/importar-ejemplo/` ya aceptan `documento_tipo_id` (OpenAPI del 2026-12-13), y el front lo envía en los dos.

## Qué confirmar con el backend ❌ PENDIENTE

### 1. Importar el valor del saldo y la cuenta

La plantilla del ERP anterior trae `NUMERO`, `FECHA`, `FECHA_VENCE`, `CONTACTO`, `TOTAL` y `CUENTA`, una fila por documento. `total` es `readOnly` en `GenDocumento`, igual que `pendiente`.

**Pedido:** que la importación de estos tipos tome `TOTAL` y `CUENTA` del Excel y deje `total` y `pendiente` con ese valor, para que el saldo aparezca en los pendientes del pago y en los informes de cartera. Confirmar si crea una línea interna o guarda directamente la cabecera, y que la plantilla con `?documento_tipo_id=18|19` traiga esas columnas.

### 2. Llaves del Excel

En el ERP anterior `CONTACTO` era el ID interno del contacto. Confirmar si sigue siendo el ID o pasa a ser la identificación, y si `CUENTA` es el ID o el código contable.

### 3. Estado al importar

El ERP anterior no tenía pantalla para aprobar estos documentos. Confirmar si quedan aprobados al importar, y si generan contabilidad. Si no quedan aprobados, hace falta definir dónde se aprueban: es lo que decide si se construye una ficha.

## Qué hacer en el front cuando llegue

1. Probar con un archivo por cada tipo, un archivo con errores, y verificar que el saldo aparezca en los pendientes del pago o del egreso.
2. Si el punto 3 lo exige, sumar la ficha: `canView: true` y la ruta `detalle/:id` en `saldo-inicial.routes.ts`.
