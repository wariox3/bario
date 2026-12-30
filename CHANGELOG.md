# Changelog

All notable changes to this project will be documented in this file. See [commit-and-tag-version](https://github.com/absolute-version/commit-and-tag-version) for commit guidelines.

## [0.1.58](https://github.com/wariox3/bario/compare/v0.1.57...v0.1.58) (2026-12-30)

### Bug Fixes

- **humano:** mostrar la fecha hasta al editar un contrato indefinido terminado ([4abd56b](https://github.com/wariox3/bario/commit/4abd56bcfb8afac22d4faf69f1a35fd74fd72368))

## [0.1.57](https://github.com/wariox3/bario/compare/v0.1.56...v0.1.57) (2026-12-30)

### Features

- **humano:** corregir las fechas de último pago también en contratos terminados ([d39d641](https://github.com/wariox3/bario/commit/d39d6414bd65fa88d5aa4dd780ecbaa88b1475d9))

## [0.1.56](https://github.com/wariox3/bario/compare/v0.1.55...v0.1.56) (2026-12-29)

### Bug Fixes

- **observabilidad:** quitar de Sentry el ruido de HTTP y de chunks sin cargar ([d91f75d](https://github.com/wariox3/bario/commit/d91f75d38120b9ccc4481aa6128fa0671f22a401))
- **recepcion:** la columna REC muestra el estado de recepción ([6427373](https://github.com/wariox3/bario/commit/64273737063bae1576b5101a295b44759d82b0c9))

## [0.1.55](https://github.com/wariox3/bario/compare/v0.1.54...v0.1.55) (2026-12-28)

### Features

- **compra:** cargar documentos recibidos por su CUFE ([417d309](https://github.com/wariox3/bario/commit/417d3098e520e4872b951865f6d03b4d50c34a6b))
- **compra:** mostrar de dónde llegó el documento recibido ([2c7c54e](https://github.com/wariox3/bario/commit/2c7c54ea74a1d73ebd33b1e220e70408f2bda6c6))

## [0.1.54](https://github.com/wariox3/bario/compare/v0.1.53...v0.1.54) (2026-12-22)

### Bug Fixes

- **contacto:** el número de identificación no admite espacios ni símbolos ([23e36d7](https://github.com/wariox3/bario/commit/23e36d75dbb98a11cc6b0b9292bf57516e002651))

## [0.1.53](https://github.com/wariox3/bario/compare/v0.1.52...v0.1.53) (2026-12-22)

### Features

- **humano:** proceso para actualizar el salario mínimo ([a1dfde8](https://github.com/wariox3/bario/commit/a1dfde8669eae3721a73ac7ffcea9b1ae8c706c8))
- **pos:** cobro combinado en efectivo y transferencia ([d6353bc](https://github.com/wariox3/bario/commit/d6353bc4efa739d71059e178cfa572db58957140))
- **venta:** columna contacto en el informe pendiente por facturar ([c5fc000](https://github.com/wariox3/bario/commit/c5fc000362fbc4e76bb49f34c7b217560c8d378e))
- **venta:** importar pedidos de cliente en la factura de venta ([1b809ce](https://github.com/wariox3/bario/commit/1b809cecc28b226a1d1557da17f3c6301bbe57d8))
- **venta:** la remisión importa solo pedidos de cliente ([3b2c8cd](https://github.com/wariox3/bario/commit/3b2c8cd41684c69432c976c7556022565cda533c))
- **venta:** pendiente por facturar por unidades e importarlo en la factura ([2ac67f1](https://github.com/wariox3/bario/commit/2ac67f190b4b6ae65aa3c168312facbf12ca3f2d))
- **venta:** quitar la columna afectada del informe pendiente por facturar ([77cb5ca](https://github.com/wariox3/bario/commit/77cb5ca279c1f7ac7387102c6cddbc0949b1adab))

### Performance

- **contenedor:** trae las aplicaciones de configuracion/ en una sola petición ([d0a6573](https://github.com/wariox3/bario/commit/d0a6573d5a0a4cab624258b232fbd38f2b8cccca))

## [0.1.52](https://github.com/wariox3/bario/compare/v0.1.51...v0.1.52) (2026-12-17)

### Bug Fixes

- **pos:** imprimir en la fila de las facturas POS ([d43f824](https://github.com/wariox3/bario/commit/d43f824f540fbc45f3716a314c16356897273f11))

## [0.1.51](https://github.com/wariox3/bario/compare/v0.1.50...v0.1.51) (2026-12-16)

### Features

- **humano:** permite elegir contratos terminados en novedades ([d0a3c5a](https://github.com/wariox3/bario/commit/d0a3c5a2092cfaa37fbe6ca45b61141724ad0792))

## [0.1.50](https://github.com/wariox3/bario/compare/v0.1.49...v0.1.50) (2026-12-15)

### Features

- **auth:** habilita el ingreso con Google en producción ([50ca7ed](https://github.com/wariox3/bario/commit/50ca7ed73ab19ec136b74f362f99ff0dff70f158))

## [0.1.49](https://github.com/wariox3/bario/compare/v0.1.48...v0.1.49) (2026-12-15)

### Features

- **auth:** botón de Google con el estándar de botones de la casa ([5fe2110](https://github.com/wariox3/bario/commit/5fe2110ab6c55b0943d5f9e11fa40fee7acf005c))
- **auth:** iniciar sesión y registrarse con Google ([1ba5758](https://github.com/wariox3/bario/commit/1ba575844c656f7dd270ded4819b5279e0a6c0db))
- **compra:** emisión electrónica y regenerar afectado con endpoints propios ([1ebaddf](https://github.com/wariox3/bario/commit/1ebaddff91fd96882f406be63982c1961515c909))
- **compra:** página de recepción en utilidades con pestañas de documentos y correos ([5243dba](https://github.com/wariox3/bario/commit/5243dbab6288e6d08b234b8e351c51413a959d3d))
- **corregir-documento:** add date correction functionality and validation ([f830aee](https://github.com/wariox3/bario/commit/f830aeecd25592d40f56f4b6d67f3c31503df4db))
- **cuenta:** crear contraseña en las cuentas que entran con Google ([5d8b251](https://github.com/wariox3/bario/commit/5d8b25161863e4636cd49943f92ff1908f81a5c1))
- **documentos:** eventos de la DIAN en la información electrónica de la factura ([7c327d1](https://github.com/wariox3/bario/commit/7c327d1579c5b14a4dfdb612815a8589993059db))
- **erp:** acordeón «Funciones» en Humano y Contabilidad ([0fe52ca](https://github.com/wariox3/bario/commit/0fe52ca44d06e2a2b857a3330032627461355a4c))
- **erp:** bloquear las pantallas de procesos sin permiso ([0b2f4d7](https://github.com/wariox3/bario/commit/0b2f4d746614ffc8a93051b49bff485c7ea74e32))
- **erp:** bloquear los informes sin permiso que no consultan al entrar ([68c107a](https://github.com/wariox3/bario/commit/68c107ac62bf0a28c0192feb9d40027bced68ca1))
- **erp:** llevar al POS los enlaces viejos de sus documentos ([4f39cf0](https://github.com/wariox3/bario/commit/4f39cf0d80a23c8063b1b3eae3f377970587a244))
- **general:** el menú del módulo General deja solo Inicio ([68be23b](https://github.com/wariox3/bario/commit/68be23bc6c2f606462f87f76e16d097298038803))
- **pos:** archivos y corrección contable en la ficha de un documento ([c1ec220](https://github.com/wariox3/bario/commit/c1ec2201e6fdacb65674e58e1fcd4ea650cb6f36))
- **pos:** contabilidad de un documento desde su ficha ([c0d933b](https://github.com/wariox3/bario/commit/c0d933bee999ad80d12fd99846a19cc9c7701413))
- **pos:** crear y editar una factura POS con su formulario ([25f78dc](https://github.com/wariox3/bario/commit/25f78dcd158a2cd9420f2507d30a3c403ba8e0fd))
- **pos:** devolver una factura desde su ficha con nota de ajuste o devolución ([f1fe532](https://github.com/wariox3/bario/commit/f1fe53285487968895c3e8adb946f19e8d6c9783))
- **pos:** editar una nota de ajuste o devolución sin aprobar ([67659fb](https://github.com/wariox3/bario/commit/67659fbbd3a26980c824766b0b7b68da337f613f))
- **pos:** ficha de los documentos con aprobar, desaprobar, anular e imprimir ([27af160](https://github.com/wariox3/bario/commit/27af1609b39a78ec4b21dedc9911c603c091ca48))
- **pos:** mover a documentos los listados de factura POS, nota de ajuste y devolución ([b262821](https://github.com/wariox3/bario/commit/b2628214e5b5866ea5c8e82ea2dc574fa107d578))
- **pos:** nota de ajuste y devolución POS con el formulario de notas ([721ac58](https://github.com/wariox3/bario/commit/721ac58576e5a3fe8a71739e7de4c7edf398dcbd))
- **pos:** organizar el sidebar en acordeones de documentos y administración ([b7811f8](https://github.com/wariox3/bario/commit/b7811f86a5f0ed303373b2f0d481920b0216c974))
- **pos:** pantalla de acceso denegado cuando falta el permiso ([74962c4](https://github.com/wariox3/bario/commit/74962c43683b84202c1f0c8aa412edcef40887ad))
- **pos:** turno pasa a una sección Funciones en el menú ([fbbd820](https://github.com/wariox3/bario/commit/fbbd82027612d3a5cecb882be702c694b93587bb))
- **recepcion:** registrar compra automática, con ítem y desvincular ([7ebd822](https://github.com/wariox3/bario/commit/7ebd822c20e8a0359d01279bf7316f9d632f9489))
- **seguridad:** pagina la ficha de usuario, la de grupo y sus modales ([f03919b](https://github.com/wariox3/bario/commit/f03919bfdd5ab56322fa2d060738c941df154dab))
- **seguridad:** pestaña de documentos en la ficha del usuario y del grupo ([f991dcd](https://github.com/wariox3/bario/commit/f991dcdab976d551e4c90a0bf3b4afd4bbad2f45))
- **venta:** muestra el documento tipo en pendiente por facturar ([9344fd9](https://github.com/wariox3/bario/commit/9344fd974a98ddc3fd63117a785a30d9310ad874))

### Bug Fixes

- **auth:** el error del ingreso con Google se avisa una sola vez ([f13eff4](https://github.com/wariox3/bario/commit/f13eff4280d316f06343d26c74458775979f8f53))
- avisar el motivo cuando falla el catálogo del POS o el libro contable ([ae28e35](https://github.com/wariox3/bario/commit/ae28e358e2e4f5dcb9ebab2a09996f619013704e))
- **cartera:** usa los endpoints propios del módulo en informes y validar saldos ([ed5f57b](https://github.com/wariox3/bario/commit/ed5f57b8ee848402d43ab27b221d11b7bbef178e))
- **compra:** quita el informe de cuentas por pagar del módulo ([9657fc9](https://github.com/wariox3/bario/commit/9657fc9969bf65a1e02fa384119a4759eb5daab0))
- **contabilidad:** bloquea inconsistencias sin permiso sobre periodo ([c5eb573](https://github.com/wariox3/bario/commit/c5eb5737840e6651c57361c995d546b4307ffa13))
- **contabilidad:** un endpoint por informe y validar depreciación en su ruta del módulo ([5ff7c1d](https://github.com/wariox3/bario/commit/5ff7c1d1bfeb2c843e2b4aef925f34ba582715d9))
- **core:** un 403 en un informe muestra el acceso denegado, no dos avisos ([019ea47](https://github.com/wariox3/bario/commit/019ea475b738d7e96d3ba86dbebf003af65a5340))
- **erp,turnos:** los procesos usan las rutas de su módulo ([4050379](https://github.com/wariox3/bario/commit/40503798e52e507a95057995011dbb21f2c92caf))
- **erp:** completar la cuenta al agregar seguridad social a un egreso ([a8b862d](https://github.com/wariox3/bario/commit/a8b862dc1140f6141f906de071a3375124417039))
- **erp:** configuración rápida solo para el propietario ([720b7e1](https://github.com/wariox3/bario/commit/720b7e110af6f6ab735ca1debaa96a4f8d17fa14))
- **erp:** deja en cero los errores del typecheck de specs ([93e713e](https://github.com/wariox3/bario/commit/93e713ec86e81b8e5bdbf3cd87a304f873f40919))
- **erp:** el filtro de número de documentos y movimientos es numérico ([3dce58e](https://github.com/wariox3/bario/commit/3dce58e488f47f50bc4c494879a10fc6658df807))
- **erp:** invitaciones electrónicas solo para el propietario ([249aa9a](https://github.com/wariox3/bario/commit/249aa9a2b86365b09b9226a3272426f739b27105))
- **erp:** la pestaña Modelos del usuario pasa a Administradores ([4d71da4](https://github.com/wariox3/bario/commit/4d71da428bb73ea37e95d7f9e471776c598981a2))
- **erp:** la pestaña Permisos del usuario pasa a Herramientas ([970049d](https://github.com/wariox3/bario/commit/970049d54796730add9effc37d2d2a3900099416))
- **erp:** pestañas Administradores y Herramientas en la ficha del grupo ([e9f4e8b](https://github.com/wariox3/bario/commit/e9f4e8bd2a845579c830578fbb98dcbed208c101))
- **humano:** abrir la programación sin permiso de adicionales ([11a504b](https://github.com/wariox3/bario/commit/11a504be4f616564c7de9144c5e22063e4beba11))
- **humano:** usa los endpoints propios del módulo en informes y emisión electrónica ([4f51131](https://github.com/wariox3/bario/commit/4f511311d056f129c11603950a5a767d21b8ea36))
- **inventario:** un endpoint por informe y Excel en historial de movimientos ([40412da](https://github.com/wariox3/bario/commit/40412da391c1fa286ebea6eec29e825440b7f645))
- no bloquear la ficha sin permiso para ver los movimientos ([84e6e56](https://github.com/wariox3/bario/commit/84e6e566ab22a5f2984886f9c1f33c165755cdfb))
- **novedad:** la ficha deja vacíos los campos sin valor, sin guion ([bf7d8a5](https://github.com/wariox3/bario/commit/bf7d8a55fcc1defbab33e654e92888d574b0f2cd))
- **pos:** listado de documentos igual al del ERP ([3d5ef3c](https://github.com/wariox3/bario/commit/3d5ef3cad8370397862415dc05bdc18923e65f7b))
- **pos:** mostrar el motivo del backend al fallar la consulta del turno ([c33777f](https://github.com/wariox3/bario/commit/c33777f23a4990fa810a00c7964041ac44d7df10))
- **pos:** turno al crear una factura y un solo aviso al fallar la carga ([5b09d90](https://github.com/wariox3/bario/commit/5b09d907337526028ef8b758c0f49165f1cb4c37))
- **seguridad:** las funciones salen en la pestaña de permisos ([6c411a4](https://github.com/wariox3/bario/commit/6c411a45e5576458b04ba20017cfb1f27280114d))
- **tesoreria:** cuentas por pagar con su endpoint y nuevo informe al corte ([edce20a](https://github.com/wariox3/bario/commit/edce20a118abcf1ccd814eb0c1f2a614ada30d8f))
- **venta:** quita el informe de cuentas por cobrar del módulo ([8938c9d](https://github.com/wariox3/bario/commit/8938c9d7b65c059daecebbc79152afdffd9ab227))
- **venta:** usa los endpoints propios del módulo en informes y utilidades ([63ecada](https://github.com/wariox3/bario/commit/63ecadab4cadc46754f5c116e2cee8c2b8bd9e78))

### Performance

- **seguridad:** trae lo asignado en una petición en las fichas de usuario y grupo ([46cb968](https://github.com/wariox3/bario/commit/46cb968cd921f401f329a9bc625cec8543d646d8))

### Refactoring

- **core:** quitar de ContenedorService los métodos contra rutas retiradas ([3826bbc](https://github.com/wariox3/bario/commit/3826bbc5d1493a17fd094b252b05ae9ddd0cf780))
- **document-detail-actions:** streamline menu item construction for document actions ([007eab2](https://github.com/wariox3/bario/commit/007eab293582ec5564871cedd932e44df1638e43))
- **documentos:** lógica de los formularios de documentos al core ([296e872](https://github.com/wariox3/bario/commit/296e872a39fac16329409d3e7a279630d1280e67))
- **documentos:** menú electrónico compartido y en la ficha del POS ([03e9f64](https://github.com/wariox3/bario/commit/03e9f648232e8583709263f477d2a3eae3d963ac))
- **documentos:** piezas del formulario de un documento a feature-documentos ([6d66e6e](https://github.com/wariox3/bario/commit/6d66e6e6675fda11e759120bf9b94cdc444c0ad3))
- **documentos:** sacar a libs las piezas de solo lectura de la ficha ([90c6a8b](https://github.com/wariox3/bario/commit/90c6a8bb72f566a3bea2316130e64aa391bb1697))
- **erp:** quitar los documentos POS de Venta ([286bee6](https://github.com/wariox3/bario/commit/286bee65039703e66ee8fdc2d4489f90e657b580))

### Documentation

- depurar los pendientes con lo que el backend ya publicó ([70cc91d](https://github.com/wariox3/bario/commit/70cc91dadf06e589d07117e1431a2a0a498b2361))
- documentos del POS y piezas compartidas del formulario ([2611f60](https://github.com/wariox3/bario/commit/2611f60483716f5c90f3bf1a502148ff844a673e))
- **erp:** resultado de verificar contra el backend la migración de endpoints ([bd78a88](https://github.com/wariox3/bario/commit/bd78a8873d7e5f4a8b9b6bef19d3cd15edf8d8fb))
- **erp:** segunda revisión de la migración de endpoints y de seguridad ([7bfeda5](https://github.com/wariox3/bario/commit/7bfeda5e4627398562aff200c9aafc6231988a2f))
- **humano:** las columnas de nómina electrónica ya llegan del backend ([472f781](https://github.com/wariox3/bario/commit/472f7819bf76b9563473bb7183082afbe8b76836))
- **seguridad:** exportar usuarios a Excel ya existe en el backend ([5a67174](https://github.com/wariox3/bario/commit/5a67174dd99f133d304f6d074373a331c1ecfd31))

## [0.1.48](https://github.com/wariox3/bario/compare/v0.1.47...v0.1.48) (2026-12-10)

### Features

- **recepcion:** preparar compra y grabarla solo con la factura y el almacén ([737d382](https://github.com/wariox3/bario/commit/737d3824ee642f7c4c85474599fd97d4a29d8e53))
- **recepcion:** registrar como compra una factura recibida ([ab51861](https://github.com/wariox3/bario/commit/ab518616cb440c408e787b326ee87a71e92ab9bd))
- **venta:** master de equivalencias de ítems ([4ce6bdb](https://github.com/wariox3/bario/commit/4ce6bdb0bd49870049d27c8f19d7c351912bf483))

### Bug Fixes

- **documentos:** evitar que la columna de lotes aplaste precio y cantidad ([4b837b5](https://github.com/wariox3/bario/commit/4b837b5d34ebcb23ade36619b82fc227fe2568d3))

## [0.1.47](https://github.com/wariox3/bario/compare/v0.1.46...v0.1.47) (2026-12-09)

### Features

- **recepcion:** columna REC en documentos recibidos ([d25f036](https://github.com/wariox3/bario/commit/d25f03665625fe0ea1c1d48c30e9ad5a3c314adf))
- **recepcion:** eliminar un evento RADIAN rechazado desde la ficha ([9e7f98a](https://github.com/wariox3/bario/commit/9e7f98ab6478dd6c4437407993d8754446256572))
- **recepcion:** filtro Registrado en documentos recibidos ([9222ecc](https://github.com/wariox3/bario/commit/9222eccb1bbf5f764b0a7c1e3531775ad4d95df0))
- **recepcion:** la ficha del documento recibido carga todo en una petición ([58b6c45](https://github.com/wariox3/bario/commit/58b6c45a349c2b157124dd8169568f26059913ee))

## [0.1.46](https://github.com/wariox3/bario/compare/v0.1.45...v0.1.46) (2026-12-09)

### Bug Fixes

- **humano:** el listado de adicionales trae solo los permanentes ([aac573f](https://github.com/wariox3/bario/commit/aac573f8c0d569ebbc91c7a38c48990c06e9ac3f))

## [0.1.45](https://github.com/wariox3/bario/compare/v0.1.44...v0.1.45) (2026-12-09)

### Features

- **recepcion:** el menú de la línea nombra lo que falta de la aceptación ([2b921c6](https://github.com/wariox3/bario/commit/2b921c6cb44dc8cd85e10bc2179d2500cee8b262))

## [0.1.44](https://github.com/wariox3/bario/compare/v0.1.43...v0.1.44) (2026-12-09)

### Features

- **recepcion:** aceptar una factura recibida en un solo paso ([f179f22](https://github.com/wariox3/bario/commit/f179f2207dde975c25b09e4ecc97293de324067a))

## [0.1.43](https://github.com/wariox3/bario/compare/v0.1.42...v0.1.43) (2026-12-07)

### Bug Fixes

- **pos:** la caja calcula con el precio a centavos y paga el total guardado ([3d138be](https://github.com/wariox3/bario/commit/3d138bede84a6cfe0718993cbe0843c6a5d1d5c5))

## [0.1.42](https://github.com/wariox3/bario/compare/v0.1.41...v0.1.42) (2026-12-07)

### Features

- **contrato:** el listado muestra la identificación y deja filtrar por ella ([6310586](https://github.com/wariox3/bario/commit/6310586d61505368c997d117b87502f04e9e3891))
- **recepcion:** los eventos RADIAN avisan cómo quedaron y los en error se reenvían ([f0b29a3](https://github.com/wariox3/bario/commit/f0b29a32d5fcfe10090e570f25f2cef9c71309b2))

### Bug Fixes

- **documentos:** el error de una línea dice cuál es y el detalle se limita a 150 ([68289ac](https://github.com/wariox3/bario/commit/68289ac639ed732d486d79d898cc3ccc0b77f2f2))

## [0.1.41](https://github.com/wariox3/bario/compare/v0.1.40...v0.1.41) (2026-12-04)

### Features

- **recepcion:** la ficha del documento recibido muestra su id ([217f681](https://github.com/wariox3/bario/commit/217f68174b47865119d622a1ae5da89bb4a6d56b))
- **recepcion:** los eventos RADIAN se leen como línea de tiempo ([6c3f816](https://github.com/wariox3/bario/commit/6c3f816153f7df6246ff21c6765e625392ae6b14))

### Bug Fixes

- **observabilidad:** una caída del backend abre un solo issue por status ([310f3b6](https://github.com/wariox3/bario/commit/310f3b62388441b67f6fd68417e21eb06077125d))

### Documentation

- **lotes:** el checkbox «Maneja lote» ya está liberado ([bce3b11](https://github.com/wariox3/bario/commit/bce3b111f8a2d2ff47d2ebea43261a7ea169ff30))

## [0.1.40](https://github.com/wariox3/bario/compare/v0.1.39...v0.1.40) (2026-12-02)

### Features

- **documentos:** el resumen muestra el total de cantidad ([c3d0009](https://github.com/wariox3/bario/commit/c3d0009b06e3cb4f7e1fb2f3c4de846f64d722ea))
- **documentos:** líneas y unidades van en un pie del resumen ([b1a9420](https://github.com/wariox3/bario/commit/b1a942048172935fd4c51eb0cfc87f3d451788a6))
- **inicio:** las tarjetas sin permiso no se muestran ([0bf626a](https://github.com/wariox3/bario/commit/0bf626adda42931131326996cf2aeda4e8e19f22))
- **seguridad:** la pestaña de permisos agrega desde un modal ([47fcd1e](https://github.com/wariox3/bario/commit/47fcd1e9224167b3eee6de88f6ee97bc7e1059f8))

### Bug Fixes

- **inicio:** el aviso de pendientes por contabilizar no manda periodo_id ([dbe9a7c](https://github.com/wariox3/bario/commit/dbe9a7c4b984c4ade488f55a810c0711e4d124f1))
- **inicio:** las tarjetas usan los endpoints `tarjeta` del backend ([2c3360a](https://github.com/wariox3/bario/commit/2c3360a30e6aa8f32d372fdac68676f39309c085))

## [0.1.39](https://github.com/wariox3/bario/compare/v0.1.38...v0.1.39) (2026-12-02)

### Features

- **contenedores:** invitar con aplicaciones en lugar de grupos ([447bec5](https://github.com/wariox3/bario/commit/447bec5a4b3e46e909580625a3fca9d8422d1c55))
- **documentos:** «Cargando líneas…» mientras llegan las líneas del documento ([7d2598a](https://github.com/wariox3/bario/commit/7d2598a3116e533540ac47e339ea7806baf83c2f))
- **permisos:** los módulos del menú salen de las aplicaciones ([83054c1](https://github.com/wariox3/bario/commit/83054c16aa093f60c8dc3e793d81328d4fea64e9))
- **seguridad:** aplicaciones y grupos del usuario en su ficha ([e1966a6](https://github.com/wariox3/bario/commit/e1966a6bd8227c04d3bb375dd30e571b5b9fbda5))
- **seguridad:** grupos de seguridad con sus modelos y permisos ([78ff92f](https://github.com/wariox3/bario/commit/78ff92ff02e7907c992902cb0a10b2c87a46b118))
- **seguridad:** modelos propios del usuario con la matriz compartida ([583e585](https://github.com/wariox3/bario/commit/583e58525637b3e518325e0b3d1fb51d0cf3f469))
- **seguridad:** permisos propios del usuario con la lista compartida ([d1c36b4](https://github.com/wariox3/bario/commit/d1c36b4cfaebd63ce8d8451975ba029decf9e0c6))

### Bug Fixes

- **documentos:** «Total líneas» en lugar de «Total cantidad» en venta, notas y POS ([04037f9](https://github.com/wariox3/bario/commit/04037f92efcf8781fca1210c95e14f7b9fb6a301))

## [0.1.38](https://github.com/wariox3/bario/compare/v0.1.37...v0.1.38) (2026-12-01)

### Features

- **contacto:** sede del contacto y sugerida en los documentos de venta ([2765f27](https://github.com/wariox3/bario/commit/2765f275006e686f1a75263b10b1be9637efaf1f))
- **documentos:** lotes en las líneas de entrada y salida ([8f054f8](https://github.com/wariox3/bario/commit/8f054f8aaf6fd91c416ddddf60ece6106aba0e64))
- **inventario:** maneja lote en el ítem e informe de existencia por lote ([564fce2](https://github.com/wariox3/bario/commit/564fce22c3be164b48674161efa88b5958caf87a))
- **inventario:** rediseño del diálogo de corregir fechas del lote ([fadb38a](https://github.com/wariox3/bario/commit/fadb38a81f8c5cc0b622ff474bd6bf6ddcee4b9e))
- **lotes:** devoluciones, líneas importadas y cobro del POS con lotes ([ce7659b](https://github.com/wariox3/bario/commit/ce7659bb696ea983c1d46ebe8cf1e74634e00f02))
- **lotes:** scroll propio en el diálogo y fechas fijas de lotes con saldo ([1aa717d](https://github.com/wariox3/bario/commit/1aa717d85cee4fa276571cb0b33f0efcd2c92fec))
- **venta:** cargar líneas trae los pagos en los documentos POS ([7d08c9e](https://github.com/wariox3/bario/commit/7d08c9e1fb70e1d2770b554e4e8b5bfc16af8654))
- **venta:** devolución POS para la factura POS sin envío ([4bd2fbd](https://github.com/wariox3/bario/commit/4bd2fbdca9b8cdf22e78d2eee6267dbe97f65328))

### Bug Fixes

- **venta:** solo facturas de tipo electrónico en enviar factura electrónica ([a11c0ec](https://github.com/wariox3/bario/commit/a11c0ec8c7678b4239bb092d5e98c194fe530921))

## [0.1.37](https://github.com/wariox3/bario/compare/v0.1.36...v0.1.37) (2026-11-27)

### Features

- **erp:** tipo de documento tras el número al emitir documento electrónico ([77b5b9a](https://github.com/wariox3/bario/commit/77b5b9a1940b992bbd0411c60d8013932ff138d8))
- **venta:** nota de ajuste POS y columna Ele en las notas electrónicas ([262bcbf](https://github.com/wariox3/bario/commit/262bcbf9e92f4efb9da1bca9d94959261a8a6a8c))

## [0.1.36](https://github.com/wariox3/bario/compare/v0.1.35...v0.1.36) (2026-11-27)

### Features

- **contabilidad:** conciliación bancaria contra los endpoints del backend ([8085d7a](https://github.com/wariox3/bario/commit/8085d7ad8105c6bd96d86610a4ce86bef1d5b1c8))
- **contabilidad:** permisos de la conciliación como el resto de masters ([ad78234](https://github.com/wariox3/bario/commit/ad78234361e2e695cc8c797f9934899c7063da87))
- **contabilidad:** tipo y número de documento en el detalle de la conciliación ([80dac7f](https://github.com/wariox3/bario/commit/80dac7f9f84b60119400046650a22982ef977fc1))
- **ui:** estándar de botonera de tabla en lib-data-toolbar ([7011280](https://github.com/wariox3/bario/commit/7011280e6ffbc8b82544f1ddfc1cfcbf5a3b42a3))

### Refactoring

- **erp:** botoneras de tabla con el estándar de lib-data-toolbar ([ec0063d](https://github.com/wariox3/bario/commit/ec0063d3a441232058c77a2f667f95e0d171a8c4))

## [0.1.35](https://github.com/wariox3/bario/compare/v0.1.34...v0.1.35) (2026-11-26)

### Bug Fixes

- **humano:** marcar y reemitir nóminas pendientes de respuesta ([e46e9e6](https://github.com/wariox3/bario/commit/e46e9e69ee8d864a6cb2e7ab83fe575b5157cc49))
- **pos:** sugerir la caja del usuario al abrir turno y filtrar por su sede ([55731bf](https://github.com/wariox3/bario/commit/55731bf52df578f26edde573951911fb28f367b6))
- **ui:** abrir soporte y app-switcher solo con clic ([96d3989](https://github.com/wariox3/bario/commit/96d39894802352775aab97a65eccb5da1a1ccc2f))

## [0.1.34](https://github.com/wariox3/bario/compare/v0.1.33...v0.1.34) (2026-11-26)

### Features

- **cuenta:** elegir el plan según la clase de la suscripción ([17d678d](https://github.com/wariox3/bario/commit/17d678dec25a06fa0d4edae54906a80175e7a871))
- **ui:** contacto con soporte en el header de las apps ([012c6f5](https://github.com/wariox3/bario/commit/012c6f51b78b0ab84891bfb5425bc2a2f692312f))

## [0.1.33](https://github.com/wariox3/bario/compare/v0.1.32...v0.1.33) (2026-11-25)

### Features

- **erp:** advertir si el código de la cuenta no coincide con su clasificación ([0d553a3](https://github.com/wariox3/bario/commit/0d553a31d08368eda0f1fd6f4f66bdc6e8750bc1))

### Bug Fixes

- **cuenta:** leer la fecha con hora de los movimientos de facturación ([9f1818f](https://github.com/wariox3/bario/commit/9f1818fc03696066d3b5f3f348d02a6095ad54d2))
- **cuenta:** precargar tipo y número de documento en el checkout de Wompi ([ab07c6b](https://github.com/wariox3/bario/commit/ab07c6be37409fcec950ef8659dc954d4568ceb1))
- **erp:** filtrar pendiente por facturar con las rutas ORM del backend ([6cf9c89](https://github.com/wariox3/bario/commit/6cf9c892d1af23fcab7fb7d006ed17534a110140))
- **erp:** filtrar ventas por ítem con las rutas ORM del backend ([eff1f33](https://github.com/wariox3/bario/commit/eff1f33a678e5f410834e35bc9dbc6cbcec4b2e5))

## [0.1.32](https://github.com/wariox3/bario/compare/v0.1.31...v0.1.32) (2026-11-24)

### Features

- **erp:** configurar si la PILA cotiza caja en incapacidades ([02d9e93](https://github.com/wariox3/bario/commit/02d9e93f6d4c77f7d40bad2f736a48c2e766fafd))

### Bug Fixes

- **erp:** mostrar editar en el listado de aportes en borrador ([e3a874c](https://github.com/wariox3/bario/commit/e3a874c357bc393f792c991c9e0813fa2e07d586))

## [0.1.31](https://github.com/wariox3/bario/compare/v0.1.30...v0.1.31) (2026-11-22)

## [0.1.30](https://github.com/wariox3/bario/compare/v0.1.29...v0.1.30) (2026-11-22)

## [0.1.29](https://github.com/wariox3/bario/compare/v0.1.28...v0.1.29) (2026-11-20)

### Features

- **novedad:** aprobar, desaprobar e imprimir vacaciones desde la ficha ([8f36712](https://github.com/wariox3/bario/commit/8f3671254bb132cbb7caf80e4a3261541f7dfa2f))
- **novedad:** interrumpir vacaciones desde Utilidades en la ficha ([f9df1c4](https://github.com/wariox3/bario/commit/f9df1c4fd4796ad24eae3a061a84f1f4741bb91c))

### Bug Fixes

- **novedad:** botonera de la ficha con el patrón de los documentos ([adefdc3](https://github.com/wariox3/bario/commit/adefdc361015e060e932d2ef355cd645d649a6fd))

### Documentation

- aclarar quién avisa cada error HTTP para no dejarlos callados ([02ed926](https://github.com/wariox3/bario/commit/02ed9263ea470872a0782a96546a10b7ca18b9e5))

## [0.1.28](https://github.com/wariox3/bario/compare/v0.1.27...v0.1.28) (2026-11-19)

### Features

- **configuracion:** pestaña usuario con sede, almacén y caja por defecto ([47b419a](https://github.com/wariox3/bario/commit/47b419a4fad5b9d6a76a43ff75b095c686efb2db))
- **documentos:** corregir contacto y base en las líneas de nómina ([ec57df6](https://github.com/wariox3/bario/commit/ec57df6023ba5922e7e0c64524240424867850a0))
- **documentos:** sugerir sede y almacén por defecto del usuario ([1d06a80](https://github.com/wariox3/bario/commit/1d06a802681719b86b892408e4028f39994d9ff6))
- **humano:** anular nóminas electrónicas desde el listado ([7e3d452](https://github.com/wariox3/bario/commit/7e3d45213e3519ca2255a67da44aea48e3f05c40))
- **nomina:** corregir la contabilidad desde la ficha ([ac06102](https://github.com/wariox3/bario/commit/ac0610271a5eb00e883fc36cf75e56ad703e68b6))
- **pos:** almacén, sede y caja desde la configuración del usuario ([067a051](https://github.com/wariox3/bario/commit/067a05139f75cb79f7f820a58eb6b4903a797cfd))
- **programacion:** filtrar empleados por nombre e identificación ([3b860d9](https://github.com/wariox3/bario/commit/3b860d9a18141ff40383a5e6e7c2c8c4458580eb))
- **venta:** sugerir el asesor del cliente al elegirlo ([565dfd1](https://github.com/wariox3/bario/commit/565dfd1561f8b2eea9135444acb30a8106df2867))

### Bug Fixes

- **core:** avisar y redirigir al login cuando vence la sesión ([be782a5](https://github.com/wariox3/bario/commit/be782a5aa87837b423c027886bdef0aacbda9e7d))
- **documentos:** corregir trata las líneas de nómina sin cuenta ([f6b4fd1](https://github.com/wariox3/bario/commit/f6b4fd1eba69a2ca26d356d4817d495b290c8ba4))
- **humano:** filtrar adicionales, créditos y novedades con campos permitidos ([9635b5e](https://github.com/wariox3/bario/commit/9635b5e1479a9d472e4ddceb024102a556c7e7b2))
- **landing:** actualizar el teléfono de contacto y centralizarlo ([9f6e019](https://github.com/wariox3/bario/commit/9f6e019f0756863517b704005ccc7a7e6e9c2fa6))
- **pos:** aclarar que almacén, sede y caja son de cada usuario ([af5c9d1](https://github.com/wariox3/bario/commit/af5c9d15d6ec52df8f4a8000244d5fb0106193a9))
- **seguridad-social:** mostrar el precio de la línea en la columna pago ([4dcd93c](https://github.com/wariox3/bario/commit/4dcd93cdbdb0fb4e4a0850e3e70837b7cf7a5e1d))
- **seguridad-social:** rotular entidad y quitar devengado y deducción del listado ([b5f91cc](https://github.com/wariox3/bario/commit/b5f91cc235365a4b03060515c6634136363f2780))

### Refactoring

- **erp:** una sola card para las tabs con tablas ([6bef1f2](https://github.com/wariox3/bario/commit/6bef1f25d89c5ea84bcde40f85bd7bc91d9172c9))
- **humano:** tabla como cuerpo de la card en nómina y seguridad social ([aac915e](https://github.com/wariox3/bario/commit/aac915e92d678b39425673ba325ea564261f3032))

## [0.1.27](https://github.com/wariox3/bario/compare/v0.1.26...v0.1.27) (2026-11-13)

### Features

- **compra:** el id de factura de compra y documento soporte abre su afectación ([519ca3e](https://github.com/wariox3/bario/commit/519ca3e71302986d42c02609f3589b592bed3625))
- **compra:** solo centro de costo en la cabecera, sugerido al crear ([7bc08a6](https://github.com/wariox3/bario/commit/7bc08a654b337555a03cb6c48be0b50cf6ea36b0))
- **contabilidad:** estado de situación financiera formal ([5a48ff9](https://github.com/wariox3/bario/commit/5a48ff9b77a323e634944c0d76b387ce3f00088e))
- **venta:** sede sugerida al crear en todos los documentos ([bbc58bf](https://github.com/wariox3/bario/commit/bbc58bf3bd1a579c3aea94b25b6824bb9b1391c3))

## [0.1.26](https://github.com/wariox3/bario/compare/v0.1.25...v0.1.26) (2026-11-11)

### Features

- **contenedores:** rol administrador y transferir la propiedad ([71d13f7](https://github.com/wariox3/bario/commit/71d13f7fc946b4a8e3857a3e98dc9875a2c4bc40))
- **contenedores:** rol de cada miembro en el diálogo de invitar ([87deb55](https://github.com/wariox3/bario/commit/87deb55f40a5d6a4ebd08aa527f688f8d86be592))
- **seguridad:** rol y administrador en los usuarios del contenedor ([efcb298](https://github.com/wariox3/bario/commit/efcb298813e198ae87d35a9a13b663a7e59516b3))

## [0.1.25](https://github.com/wariox3/bario/compare/v0.1.24...v0.1.25) (2026-11-10)

### Features

- **contabilidad:** eliminar saldo inicial por comprobante y número ([56b4c92](https://github.com/wariox3/bario/commit/56b4c9227dbedcfe6f8925892ad4506739ee97d0))
- **contabilidad:** quitar la importación del informe de movimientos ([59608ca](https://github.com/wariox3/bario/commit/59608cab1ebe5385d936c093d0da54670cc7b3e3))
- **contabilidad:** utilidad de movimientos de saldo inicial ([4cec30f](https://github.com/wariox3/bario/commit/4cec30ff1655a1c45cb14a55acc4b1d0b1e1279a))
- **pos:** elegir el tipo de documento en cada venta ([a80537e](https://github.com/wariox3/bario/commit/a80537eb7ca0058d976068be5b2c19b893a22d38))

### Bug Fixes

- **contabilidad:** no avisar descuadre al guardar un asiento sin líneas ([8ec995f](https://github.com/wariox3/bario/commit/8ec995f56c8941f45017a3e8f75ddb45360b1110))

## [0.1.24](https://github.com/wariox3/bario/compare/v0.1.23...v0.1.24) (2026-11-10)

### Features

- **contabilidad:** elegir el mes o trimestre de cómo nos fue ([105358c](https://github.com/wariox3/bario/commit/105358cfa560e8eb6bb436c548420ef6f2a440ca))
- **contabilidad:** elegir la presentación del estado de resultados ([17d87f4](https://github.com/wariox3/bario/commit/17d87f412d66f34712dddeea7097b524459bb88d))
- **contabilidad:** exportar el estado de resultados en excel y excel base ([4b547f0](https://github.com/wariox3/bario/commit/4b547f02dbe21c72cf57a30a1768405bb81fc28f))
- **contabilidad:** gestionar la exógena por año ([5364f01](https://github.com/wariox3/bario/commit/5364f01ca12ba54965bfd165252229eb7c625de0))
- **erp:** eliminar aportes en borrador desde el listado ([30ebb14](https://github.com/wariox3/bario/commit/30ebb148bdb1042cb9e2432105255ce71b2f5c1b))
- **erp:** filtrar contratos y detalles del aporte por empleado y contrato ([56cfd15](https://github.com/wariox3/bario/commit/56cfd15b8849b0f9f7bde8838a76f2dc3a877785))
- **erp:** listar e importar el saldo inicial de cartera y tesorería ([3834c0e](https://github.com/wariox3/bario/commit/3834c0e63f722992bed8b80da846a2a8aa6594d1))
- **feature-base:** copiar la ruta sin tenant desde el breadcrumb ([27747d8](https://github.com/wariox3/bario/commit/27747d8fa1828614b1f450eef5e8ccb409b2913c))

### Bug Fixes

- **compra:** heredar el centro de costo de la cabecera en las líneas de ítem ([6271f50](https://github.com/wariox3/bario/commit/6271f502787a5b092af16aab48471f630db77f1a))
- **erp:** dejar teclear las fechas de los informes contables ([dbce0fa](https://github.com/wariox3/bario/commit/dbce0fab299d39e431b053bdeecc01b7de68a400))
- **erp:** generar desde recurrente sin validar fechas ([a6b9ea2](https://github.com/wariox3/bario/commit/a6b9ea2e0f3a6b7bb5a81d23e27b5fbfb096bd28))
- **venta:** llamar cliente al contacto en el listado de factura de venta ([5d71727](https://github.com/wariox3/bario/commit/5d717276cead6059f01cf21c255ae995f6892f23))

## [0.1.23](https://github.com/wariox3/bario/compare/v0.1.22...v0.1.23) (2026-11-05)

### Bug Fixes

- **pos:** agrandar la letra de la pre-cuenta impresa ([6898a3f](https://github.com/wariox3/bario/commit/6898a3f1e51e7f110eb933873d824d7dab74f3ef))

## [0.1.22](https://github.com/wariox3/bario/compare/v0.1.21...v0.1.22) (2026-11-05)

### Features

- **compra:** recordar y limpiar los filtros de documentos recibidos ([d64645d](https://github.com/wariox3/bario/commit/d64645db1f416c7e56adc2683e2fbb3751537f33))
- **documento:** avisar en corregir que base y contacto son de las líneas de cuenta ([cac3724](https://github.com/wariox3/bario/commit/cac37246dfa54893afd365b64c2de764a058426e))
- **documento:** corregir base y contacto de las líneas de cuenta ([339b573](https://github.com/wariox3/bario/commit/339b573703b5928f0f2be61c918b2c97265addfa))
- **documentos:** ofrecer anular en la ficha de los documentos del legacy ([661633e](https://github.com/wariox3/bario/commit/661633e4a3c6eee2f41fe3fb6ef0c07f33fae231))
- **empresa:** sumar el correo copia de la empresa ([3585553](https://github.com/wariox3/bario/commit/35855539b6fb47b36e05c852a33632a9d54bde64))
- **pos:** administrador de cajas con lista, formulario y ficha ([922e55f](https://github.com/wariox3/bario/commit/922e55f176a47e5f03eb13109ac081955764d370))
- **pos:** exigir turno abierto para cobrar y sumar la ficha del turno ([2d107d4](https://github.com/wariox3/bario/commit/2d107d49752c2a162a1bb6af89406e368cc90947))
- **pos:** pedir el Excel de ventas POS en el historial ([515a271](https://github.com/wariox3/bario/commit/515a271bf980092f9f5f8b1d25d03f1bebf2bb8f))
- **pos:** separar vender de caja y sumar turno al sidebar ([2ce1831](https://github.com/wariox3/bario/commit/2ce1831c3653aa910717766c03c9829d6bfdba16))
- **pos:** turnos de caja con lista, apertura, resumen y cierre ([5c7d1ad](https://github.com/wariox3/bario/commit/5c7d1ad17f22a423294db2b7736561e7e0d0f888))

### Bug Fixes

- **contacto:** ofrecer solo contactos activos en los selectores ([43a7f1b](https://github.com/wariox3/bario/commit/43a7f1bbf5f028b713f84ebc18e10b2f04f22781))
- **documento:** corregir base y contacto solo si la cuenta los exige ([ba6a2c0](https://github.com/wariox3/bario/commit/ba6a2c0467b7c84dbc30487438e1506793b7f962))
- **documento:** respetar las exigencias de la cuenta al corregir y en las líneas contables ([d8e8460](https://github.com/wariox3/bario/commit/d8e8460abc287be474728dcaf8f882569775a52d))
- **humano:** mostrar identificación y empleado en los detalles del aporte ([1d8a6f2](https://github.com/wariox3/bario/commit/1d8a6f25c2fb4f190f4a8d23c9b50c91866e7267))
- **humano:** ordenar por id los contratos y detalles del aporte ([2e4f672](https://github.com/wariox3/bario/commit/2e4f67274b5fcefbfce82fe84ec69c9df34fd997))
- **pos:** separar la cuenta de la base en el turno en curso ([4819d64](https://github.com/wariox3/bario/commit/4819d6430b1eaf72b5232a8db0aa20cd17cccfa2))
- **sede:** quitar los campos de caja de la lista de sedes ([3e61ab6](https://github.com/wariox3/bario/commit/3e61ab6b632525f2d5660993a09e6010e8a25d42))

## [0.1.21](https://github.com/wariox3/bario/compare/v0.1.20...v0.1.21) (2026-11-03)

### Bug Fixes

- **compra:** fechas en blanco por defecto en documentos recibidos ([7a9076f](https://github.com/wariox3/bario/commit/7a9076f7fdd930a69b38558af45c040894af3655))

## [0.1.20](https://github.com/wariox3/bario/compare/v0.1.19...v0.1.20) (2026-11-03)

### Features

- **compra:** botón filtrar y mes actual por defecto en documentos recibidos ([79a9f0c](https://github.com/wariox3/bario/commit/79a9f0c6c293e7f75aac7c7943b6cada324fe54c))
- **compra:** pestaña de cuentas en la factura de compra recurrente ([772c2a8](https://github.com/wariox3/bario/commit/772c2a81a7902c39f531b13c28a4e8c098bceef5))
- **compra:** sugerir forma de pago y sede en el alta del documento soporte ([9573721](https://github.com/wariox3/bario/commit/95737216edf9c3fc3c51ef6fdaac2db1b7976442))
- **humano:** agregar observaciones al crédito ([ec0d57d](https://github.com/wariox3/bario/commit/ec0d57d673a1c23b5409d75eaa3b252b5043db06))
- **venta:** generar la cuenta de cobro desde una factura recurrente ([923b856](https://github.com/wariox3/bario/commit/923b8566b5e5eec0fd61938a24f50f9c8aae39a4))
- **venta:** sugerir método de pago y sede en el alta de los documentos POS ([8ae19c0](https://github.com/wariox3/bario/commit/8ae19c0f945af29ad1906d624ca34455e8abb76a))

### Bug Fixes

- **compra:** filtrar documentos recibidos solo con el botón ([297b74c](https://github.com/wariox3/bario/commit/297b74c390717c01bef2ba088da3756ff4b6aff9))
- **contenedores:** ejemplo de idea sobre cartera en vez de vigilantes ([4492e0b](https://github.com/wariox3/bario/commit/4492e0bb9be5384260cef637babe79b762901bbe))
- **core:** separar los filtros guardados por contenedor ([f282996](https://github.com/wariox3/bario/commit/f2829969d01bb4d78182e10c41236d5cca8bdb66))
- **humano:** filtrar la novedad de referencia con contrato_id y novedad_tipo_id ([1aae193](https://github.com/wariox3/bario/commit/1aae19329a86c9091b0ce1052a06c8fd3c623490))
- **turnos:** cargar las páginas de auth desde @reddoc/ui/auth ([9811bd8](https://github.com/wariox3/bario/commit/9811bd8cbfdefb984c92d3ac258ff3ca383334ef))

## [0.1.19](https://github.com/wariox3/bario/compare/v0.1.18...v0.1.19) (2026-11-03)

### Features

- **contenedores:** enviar ideas de mejora a la mesa de ayuda desde el inicio ([b25527d](https://github.com/wariox3/bario/commit/b25527d5d606119c00c15a0f68218c274ef567ca))
- **contenedores:** invitar con grupos en grilla y sin accesos por módulo ([5e9dc5d](https://github.com/wariox3/bario/commit/5e9dc5db5402f578e3a09988339177b4db42ec41))
- **contenedores:** responder invitaciones recibidas desde el listado ([bcb1072](https://github.com/wariox3/bario/commit/bcb107244b7324d35992a6173c11a20a91bbd11e))
- **seguridad:** grupos y permisos del usuario por membresía con nivel de acceso ([33a8e56](https://github.com/wariox3/bario/commit/33a8e56f9b34cb0dccca2465b9f62229a0025f3b))
- **tenant:** validar la membresía y decidir módulos por grupos ([e6769d5](https://github.com/wariox3/bario/commit/e6769d579fe0bf4e73d04aff1ea662c46aff5c75))
- **ui:** saludo con frases que varían según la hora y el día ([a378ae2](https://github.com/wariox3/bario/commit/a378ae276e7a7624a39ff168eef1987ed302bad9))

### Bug Fixes

- **core:** avisar una sola vez el error al eliminar ([7a73abe](https://github.com/wariox3/bario/commit/7a73abe8995b731e1fdd90435a1ee706d5816890))

### Refactoring

- **tenant:** grupos obligatorios, acceso tipado y mapper de membresía ([063b28e](https://github.com/wariox3/bario/commit/063b28e33a683e84bb053168a1d45804c8c2bea0))
- **tenant:** separar guards, contenedor y acceso en carpetas ([112dd9e](https://github.com/wariox3/bario/commit/112dd9effdd0d96c477a29a37954ee36bf12e7c2))

## [0.1.18](https://github.com/wariox3/bario/compare/v0.1.17...v0.1.18) (2026-10-30)

### Features

- **contenedores:** saludar con la fecha y la hora del día ([908ea03](https://github.com/wariox3/bario/commit/908ea03a21ac480de000dd82754d003381cfb811))
- **pos:** imprimir la pre-cuenta de la venta antes de cobrarla ([7fef9f4](https://github.com/wariox3/bario/commit/7fef9f48221b77ee1e51c66f6e8bab3640e6da0a))
- **pos:** tomar la cuenta del cobro por su tipo y fijar el método de pago ([a663735](https://github.com/wariox3/bario/commit/a663735a43efc428d5633862ccb27bd38e0505a3))

## [0.1.17](https://github.com/wariox3/bario/compare/v0.1.16...v0.1.17) (2026-10-30)

### Features

- consultar DIAN y validar el número de identificación según su tipo ([35a6305](https://github.com/wariox3/bario/commit/35a6305db8c5caff4ccf57c47d3d0283294400ee))
- **erp:** mostrar si la factura POS electrónica ya se emitió en el listado ([ba89247](https://github.com/wariox3/bario/commit/ba8924750db7ddd2d190fbf19ffd0571e77309d0))

### Bug Fixes

- **pos:** nombrar el medio de pago que falta al cobrar ([43273c4](https://github.com/wariox3/bario/commit/43273c4fb5c9527c1de3d3754bb73996a145bc30))

## [0.1.16](https://github.com/wariox3/bario/compare/v0.1.15...v0.1.16) (2026-10-29)

### Features

- mostrar la imagen del contenedor en el header de erp, turnos y pos ([3002c59](https://github.com/wariox3/bario/commit/3002c5988528e464cef08ba4b59af0e29f730925))

### Bug Fixes

- **erp:** apuntar los informes de contabilidad a sus endpoints nuevos ([fc9c18e](https://github.com/wariox3/bario/commit/fc9c18e7572e7b318e2dd9856f4e92fa9459b65a))
- **erp:** heredar el descuento de la línea al importar desde documento ([dcefa83](https://github.com/wariox3/bario/commit/dcefa83f3aa97b3e3a90b437046ace80ac5ec63a))
- **erp:** llevar los informes de nómina a los endpoints de informes ([da5bf11](https://github.com/wariox3/bario/commit/da5bf11bf251f6722e1724867b549fbd63b6d9bc))
- **pos:** permitir centavos en lo recibido al cobrar en efectivo ([7769794](https://github.com/wariox3/bario/commit/7769794c9c27d234227020f3d0b97ff13a001c36))

## [0.1.15](https://github.com/wariox3/bario/compare/v0.1.14...v0.1.15) (2026-10-29)

### Features

- **erp:** avisar en el inicio de contabilidad los documentos pendientes por contabilizar ([63d9b1f](https://github.com/wariox3/bario/commit/63d9b1f468217d12bcf05b3de9ff6b55bccb95d3))
- **erp:** estado de resultados en cascada en el inicio de contabilidad ([75432f9](https://github.com/wariox3/bario/commit/75432f9389dd59ba593d8280dbc86a04029d36db))
- **erp:** exportar a excel las inconsistencias del periodo ([51362a1](https://github.com/wariox3/bario/commit/51362a19b22e258bfffa5d5d71be812c435019aa))
- **erp:** modal de inconsistencias del periodo con el chrome estándar y excel ([8c9e03d](https://github.com/wariox3/bario/commit/8c9e03d4d93b0b46a1c7145bdaad3d1e41597171))
- **erp:** mostrar en el inicio de contabilidad las inconsistencias del periodo ([6b4a869](https://github.com/wariox3/bario/commit/6b4a869f39cefb7754fbab209ee754578585fe5c))
- **erp:** resolver inconsistencias desde el modal del master de periodos ([a351507](https://github.com/wariox3/bario/commit/a351507e15349f70efc169633223eec1db0af194))
- **erp:** utilidad de inconsistencias en contabilidad ([64c8a2f](https://github.com/wariox3/bario/commit/64c8a2f2fe75b21a0396434f41644e23cdc0cf17))

### Bug Fixes

- **erp:** alinear el selector de periodo con los botones en inconsistencias ([2b9ef68](https://github.com/wariox3/bario/commit/2b9ef68e05f6346eac6e8d459a5a8809366dc1f8))
- **erp:** cascada legible en anchos angostos del inicio de contabilidad ([2188e65](https://github.com/wariox3/bario/commit/2188e658fe31dfc1777da2f9fb7cc130f562cf86))
- **erp:** estado de resultados hasta el último día del período ([4d0d6f6](https://github.com/wariox3/bario/commit/4d0d6f6d2d17817170bb772161f1ec4d50fd29be))
- **erp:** reconciliar el periodo tras una acción fallida y traer todas las páginas ([a28db65](https://github.com/wariox3/bario/commit/a28db65aecd664bd8695613df18e6b92dd5dd97d))

## [0.1.14](https://github.com/wariox3/bario/compare/v0.1.13...v0.1.14) (2026-10-28)

### Features

- **erp:** agregar el proceso validar créditos en humano ([35be59c](https://github.com/wariox3/bario/commit/35be59c1f67a6018130587b95369b05544776f13))
- **erp:** agrupar el ciclo de nómina en su propio acordeón en humano ([b73f15e](https://github.com/wariox3/bario/commit/b73f15e5b557f91558ac15ea5fbc0654a92c3c2f))
- **erp:** paginar los pagos del crédito y mostrar su documento y deducción ([19c89ec](https://github.com/wariox3/bario/commit/19c89ec9dfca8f9c4fee0565c03380d42c21570e))

### Bug Fixes

- **erp:** ocultar la columna operación en el resumen de nómina de la programación ([ef72353](https://github.com/wariox3/bario/commit/ef72353bd854a38b5bf3c3d07e57acd0e1a1d4ac))
- **ui:** no reabrir el calendario al volver a la pestaña ([a27992a](https://github.com/wariox3/bario/commit/a27992a6fb86517ccf4081447a391ac93cb0279b))
- **ui:** no reabrir los autocompletes al volver a la pestaña ([2b6d38f](https://github.com/wariox3/bario/commit/2b6d38f31ed60f39f6705c108908b07e529721ef))

## [0.1.13](https://github.com/wariox3/bario/compare/v0.1.12...v0.1.13) (2026-10-28)

### Features

- **erp:** bloquear el comportamiento de una cuenta con movimientos ([289bd0a](https://github.com/wariox3/bario/commit/289bd0a290c07eb7b374721a587cb9c97ada9778))
- **erp:** crear la factura de venta desde una factura recurrente ([b645ae0](https://github.com/wariox3/bario/commit/b645ae088dca70412eb662dc873daa64d00e9e3b))
- **erp:** editar los textos de la tirilla POS en el formato de venta ([68df034](https://github.com/wariox3/bario/commit/68df034e55739daa56fc663fa5d038e8245a8ba2))
- **erp:** llamar «Nuevo contacto» al alta de tercero desde un documento ([1759972](https://github.com/wariox3/bario/commit/1759972840f533437aa2e5812fb2ff5378df3fe1))
- **erp:** navegar entre módulos desde móvil y agrupar los que no caben en «Más» ([e67db0c](https://github.com/wariox3/bario/commit/e67db0c7a439d9708715a0f21627e1c07bca3310))
- **pos:** abrir el diálogo de impresión de la venta sin pasar por otra pestaña ([d7562e5](https://github.com/wariox3/bario/commit/d7562e5ed934c2e0fc49e140eb632018ca61a583))
- **pos:** agregar soporte y comentario de la venta al cobrar ([28de5da](https://github.com/wariox3/bario/commit/28de5da3be64653d6745326323bd96e86e0005a5))
- **pos:** configurar los textos de arriba y abajo de la tirilla ([a105bfa](https://github.com/wariox3/bario/commit/a105bfa5bfa59f6da66cc6bab4560ea7622dcc3c))
- **pos:** descargar el PDF de la venta desde la pantalla de éxito del cobro ([fb09270](https://github.com/wariox3/bario/commit/fb0927008c392e6fc6270643d9dd467516558774))

### Bug Fixes

- **core:** no cerrar la sesión cuando falla el reintento tras el refresh ([7bc8aa5](https://github.com/wariox3/bario/commit/7bc8aa576f31cb0b7c9d6379735210c9a78e12bd))
- **erp:** mostrar el documento afectado en la ficha del pago ([618b49e](https://github.com/wariox3/bario/commit/618b49ea0bd540a5cac371ba7a4af94ea17078d2))

### Refactoring

- **erp:** apuntar los resúmenes de los inicios a los endpoints de tablero ([345ec77](https://github.com/wariox3/bario/commit/345ec7717ef9ee5eb87af396d6e88ebb086ef447))

### Documentation

- sumar la guía de release y hotfix ([d8097e2](https://github.com/wariox3/bario/commit/d8097e2d11764b035027df84150c39b2bdaf9fda))

## [0.1.12](https://github.com/wariox3/bario/compare/v0.1.11...v0.1.12) (2026-10-27)

### Features

- **erp:** mostrar los motivos al fallar contabilizar desde la ficha ([348ba8d](https://github.com/wariox3/bario/commit/348ba8da02e3b9570147c6fe54ad892938be753e))

## [0.1.11](https://github.com/wariox3/bario/compare/v0.1.10...v0.1.11) (2026-10-27)

### Features

- **erp:** filtrar los contactos por cliente en venta y proveedor en compra ([70cbe05](https://github.com/wariox3/bario/commit/70cbe05605a2f34fd2e90230c0f900b806b87c37))
- **erp:** mostrar el detail y los motivos al fallar contabilizar ([4ee363f](https://github.com/wariox3/bario/commit/4ee363f6eef5de9e604f0e720c955e05ef1ac30f))
- **erp:** mostrar por documento los errores al contabilizar ([0e25efd](https://github.com/wariox3/bario/commit/0e25efdc11ac30efec40c56cd0faa6a00bf6058e))
- **erp:** sumar el check contabilizar automaticamente a la configuracion general ([b0ea683](https://github.com/wariox3/bario/commit/b0ea683f8521b504c43c483e2b0c49338e24bc50))
- **erp:** sumar el check validar fechas al generar facturas recurrentes ([3625f91](https://github.com/wariox3/bario/commit/3625f91b6cbd3765a3be4aed3009e558aedf5e07))
- **erp:** sumar los datos de caja a la sede ([2af6cf5](https://github.com/wariox3/bario/commit/2af6cf5fbff810a3b8ba2f50b40d8d50fd258c15))

### Bug Fixes

- mostrar el mensaje del backend al fallar un borrado ([62d89e1](https://github.com/wariox3/bario/commit/62d89e1d44996e7d7e7a61d322e2584f1e0c8fb8))
- pasar los textos de la interfaz de voseo a tuteo ([fa9402d](https://github.com/wariox3/bario/commit/fa9402d4d418c9a13b7260494def3c0cc15521b7))

## [0.1.10](https://github.com/wariox3/bario/compare/v0.1.9...v0.1.10) (2026-10-26)

### Features

- **core:** compartir y cachear los catalogos de los selects ([5610282](https://github.com/wariox3/bario/commit/56102822cf79f8f33908d786f2553ae89e9297b6))
- **erp:** aprobar con Enter en la confirmacion de los documentos ([d56d427](https://github.com/wariox3/bario/commit/d56d42771d04a8b32fe02f24fe3885525a0a8321))
- **erp:** buscar clase, grupo y cuenta del PUC por prefijo de codigo ([a6badec](https://github.com/wariox3/bario/commit/a6badec3c21d0869f5b7044e3a657fe7ef18dfe4))
- **erp:** consultar la DIAN por POST y mockearla fuera de produccion ([f2453d7](https://github.com/wariox3/bario/commit/f2453d758f0bbb608de2ae8f0c1d67de5db8ab03))
- **erp:** crear tercero desde los documentos de venta y compra ([ef7542c](https://github.com/wariox3/bario/commit/ef7542ca640d08617f2eca005d9040edd3f3de8e))
- **erp:** crear tercero en cartera, tesoreria, inventario y contabilidad ([538e208](https://github.com/wariox3/bario/commit/538e2089e49d356b3f448a171d88c544ca4ddeaa))
- **erp:** cuentas separadas y en el total de la factura de compra ([471aeb7](https://github.com/wariox3/bario/commit/471aeb71c1c362f108eaa0e7d8d452ca13ed80b2))
- **erp:** desplegar la lista de cuentas al agregar una cuenta ([348a1e6](https://github.com/wariox3/bario/commit/348a1e6b82e1ed294cae0bb19151a4de54d30857))
- **erp:** eliminar varias lineas a la vez en los documentos comerciales ([58ca0a3](https://github.com/wariox3/bario/commit/58ca0a352a06fadb5b1f280812ddbbb927356fb7))
- **erp:** exigir base en la linea cuando la cuenta la exige ([a3cd746](https://github.com/wariox3/bario/commit/a3cd74677153eb42c735bb9fe0919498ce8b2970))
- **erp:** forma de pago en la factura de compra ([b4435e8](https://github.com/wariox3/bario/commit/b4435e86ee8e031b303c4c5a415dd186593b1d71))
- **erp:** marcar un contacto como inactivo ([9aa4d2c](https://github.com/wariox3/bario/commit/9aa4d2c1ce3fc0df403b6db3fa4d93c1ff9892aa))
- **erp:** mostrar el id de la linea en las tablas de detalle contable ([2eeade1](https://github.com/wariox3/bario/commit/2eeade1965d90e7a1eee4de3a90e8b55004d3260))
- **erp:** ordenar del mas antiguo al mas reciente al agregar documento ([5100914](https://github.com/wariox3/bario/commit/5100914dcf5076a4d608120c48518d282fe8e40c))
- **erp:** paginar las lineas de la factura de compra en edicion ([0a7b4ef](https://github.com/wariox3/bario/commit/0a7b4efa8777cd2bdf5348bbf59e09f17bcbc23a))
- **erp:** paginar las lineas en los demas documentos comerciales ([9b457f4](https://github.com/wariox3/bario/commit/9b457f4d728b2a8bd782b6ad9057631874e0b8cb))
- **erp:** rol explicito y accesibilidad del modal de crear tercero ([9663bdf](https://github.com/wariox3/bario/commit/9663bdf8841af52e15dc7cecb7a0afd8d8624368))
- **erp:** sugerir metodo de pago y sede en alta de factura de compra ([f7fd1bb](https://github.com/wariox3/bario/commit/f7fd1bb0375a17da9d14073af3d6086b48a753a8))
- **erp:** sumar los filtros del informe anterior a cuentas por cobrar y pagar ([11ddf9d](https://github.com/wariox3/bario/commit/11ddf9dcf6a997ba29e6b94609ca3132176f2219))
- **erp:** un solo "Guardar" confirma las cuentas de los documentos ([f64faf3](https://github.com/wariox3/bario/commit/f64faf3ce1b6c3ceaebdc05c9c3f0e73547ed8d3))
- **erp:** varios correos de facturacion electronica en el contacto ([fdca24a](https://github.com/wariox3/bario/commit/fdca24ad7cb6a26cee38554918d0ebbd035ad929))
- **feature-base:** enfocar el valor de la condicion al tocar su pildora ([a61d93d](https://github.com/wariox3/bario/commit/a61d93d7621264783a63929ccd131bb1d9dd2a16))
- **feature-base:** mostrar los filtros activos como pildoras bajo la botonera ([d067e14](https://github.com/wariox3/bario/commit/d067e14d157a8f92cce4882b5fb213765f8ec5da))
- **feature-base:** pasar el foco al valor al elegir campo u operador ([7f0f3db](https://github.com/wariox3/bario/commit/7f0f3dbc43dc330e7d28764f9e2128e54b592a94))
- mostrar los filtros activos como pildoras en todos los listados ([5abcb47](https://github.com/wariox3/bario/commit/5abcb47f63eb6f23350c63699c0e0919513770cf))

### Bug Fixes

- **erp:** conservar el contacto de las lineas de documento en pago y egreso ([15ffacc](https://github.com/wariox3/bario/commit/15ffacc5e46939029b2451a1252e5a9dc0cc2ad5))
- **erp:** iniciar en credito las cuentas nuevas del egreso ([6b3f655](https://github.com/wariox3/bario/commit/6b3f655da82013fe54fd311e3526f2dd08e812b3))
- **erp:** listar primero las facturas de compra pendientes de aprobar ([a07ac11](https://github.com/wariox3/bario/commit/a07ac115e41a1ced694e99f602d26bda2b516eab))
- **erp:** listar primero los documentos pendientes de aprobar ([f0fb4ac](https://github.com/wariox3/bario/commit/f0fb4ac8a8ed6ada6888020b67ae13b942a95644))
- **erp:** no sumar dos veces las cuentas al resumen de la cabecera ([15ded4b](https://github.com/wariox3/bario/commit/15ded4b172e2589f436b1df5949bd0607f398fe1))
- **erp:** ocultar la columna ref de la factura de venta sin lineas importadas ([6a083eb](https://github.com/wariox3/bario/commit/6a083ebf9abecbe9f5073d3d69ceac9aed5ac262))
- **erp:** ocultar la columna ref en las fichas donde queda vacia ([02a5dcb](https://github.com/wariox3/bario/commit/02a5dcbdde42eeb589b330aaa2e40e7fe1978c55))
- paginar siempre de a 25 como el backend ([e6b214f](https://github.com/wariox3/bario/commit/e6b214f88fe04ebaba60ade74236f8c891d0414d))
- **ui:** conservar los decimales al pegar un valor en un campo numerico ([90e9b84](https://github.com/wariox3/bario/commit/90e9b84ba430073e33a753a73b59535079f8c1da))
- **ui:** sacar PegarNumeroDirective del barrel de @reddoc/ui ([f762fd6](https://github.com/wariox3/bario/commit/f762fd60d4a58929597ade7bfdaf3eb41f996ef3))
- **ui:** sacar primeng/confirmdialog del bundle inicial de turnos ([ee0c476](https://github.com/wariox3/bario/commit/ee0c4765b39a899a995a125b2a686d509f2117c3))

### Refactoring

- **erp:** compartir el alta inline en modal entre tercero e item ([170808b](https://github.com/wariox3/bario/commit/170808b321d00cf6c98a61ba227e785d6ebf189e))

## [0.1.9](https://github.com/wariox3/bario/compare/v0.1.8...v0.1.9) (2026-10-20)

### Features

- **configuracion:** cuentas por concepto en la pestaña humano ([cce059d](https://github.com/wariox3/bario/commit/cce059d3cc1631e7895c866191ecadfa04a99029))
- **configuracion:** cuentas y conceptos de nomina en la pestaña humano ([4e1e139](https://github.com/wariox3/bario/commit/4e1e139c0f25f9c8e1abfa3d3896793a18d1d9c9))
- **configuracion:** provision y aporte se editan en la tabla ([e596d6a](https://github.com/wariox3/bario/commit/e596d6adbd3ff9c557e53ba29a1ee752d7bea23a))
- **erp:** editar y eliminar programaciones en borrador desde el listado ([0065680](https://github.com/wariox3/bario/commit/00656803c3c71787640287c4d9f456d47c3e407d))
- **erp:** mostrar el tipo de documento al importar desde documento ([4279e77](https://github.com/wariox3/bario/commit/4279e775c5936a0191b2bee331ebf04698d9cf86))
- **erp:** sumar las columnas de Reddoc 1 al listado de activos ([d861d21](https://github.com/wariox3/bario/commit/d861d215f7fd3b22a0c3669c91f831e2acedeaea))
- **feature-base:** abrir el filtro con una condicion lista ([8067ca0](https://github.com/wariox3/bario/commit/8067ca01afbdd14f174903b8a6c5e4e59a413ef6))
- **humano:** ficha de nomina electronica en una card y tabs por POST ([ca3f445](https://github.com/wariox3/bario/commit/ca3f445f973ad77f394b3bef60acdea90b1c5a3a))

### Bug Fixes

- **configuracion:** estados de los selectores de cuenta en humano ([736ed90](https://github.com/wariox3/bario/commit/736ed9079f6c73968e100643a5b5c6e2185b0f12))
- **core:** usar el vocabulario de operadores del backend en documentos ([2902a0a](https://github.com/wariox3/bario/commit/2902a0af671b82b5bb0bd8dc17ffa45b22c65761))
- **erp:** consumir documento-informe en cuentas por cobrar corte ([1310415](https://github.com/wariox3/bario/commit/13104154616540356c15aa597e77bea8c76e1925))
- **erp:** mapear nomina detallada contra la respuesta real ([e228eeb](https://github.com/wariox3/bario/commit/e228eeb9e37a0e3af54e1b58570e2e0b634284ec))
- **erp:** ocultar detalle y la REF vacia en la ficha de remision ([a83025a](https://github.com/wariox3/bario/commit/a83025afd5b442a078922322936ac6f289a00647))
- **erp:** quitar numero, anulado y contabilizado de las recurrentes ([906b963](https://github.com/wariox3/bario/commit/906b96379ec31de3680d5fe14098e2b02beca4dc))
- **humano:** generar nomina electronica por el endpoint generico ([37e9236](https://github.com/wariox3/bario/commit/37e9236c3aed026d3eab1682e7bc99dc3529e870))
- **humano:** la novedad de vacaciones envía los días disfrutados reales ([741aade](https://github.com/wariox3/bario/commit/741aade6753825b01809d9b819e2fe6be8809963))
- **tesoreria:** la ficha del egreso y la del pago muestran la base ([c13c2bf](https://github.com/wariox3/bario/commit/c13c2bf5e088736998419c3c621bdc360b83a109))

### Performance

- **configuracion:** montar solo el area de la pestaña activa ([a1a0b1e](https://github.com/wariox3/bario/commit/a1a0b1e3fa018a2bc9c3e1eab650d9f9e25872a3))

### Refactoring

- **configuracion:** tipos de documento e impuestos sin paginar ([8df8dd4](https://github.com/wariox3/bario/commit/8df8dd4236283d75212f9b1a94af2d8fc1eb70e7))

## [0.1.8](https://github.com/wariox3/bario/compare/v0.1.7...v0.1.8) (2026-10-19)

### Features

- **erp:** adjuntos y eventos RADIAN en la ficha del documento recibido ([e0e0a6b](https://github.com/wariox3/bario/commit/e0e0a6b9e4d4ccb34df645b9a1572dcf8c603033))
- **erp:** configurar la cuenta contable de los impuestos en Configuración ([5746e5b](https://github.com/wariox3/bario/commit/5746e5b62be3c2b04f0c4d3492b62a28e95574c1))
- **erp:** crear la factura de compra desde una plantilla recurrente ([5f6474a](https://github.com/wariox3/bario/commit/5f6474a9f0757ed93b8c648fcdb2aa9854962f98))
- **erp:** descartar y eliminar documentos recibidos sin eventos ([8a7657c](https://github.com/wariox3/bario/commit/8a7657c2c28ae2a9789209772d99f5d3513f07d5))
- **erp:** filtro de recepción y columnas ajustadas en documentos recibidos ([d9c2b62](https://github.com/wariox3/bario/commit/d9c2b62e510b9f74a08dbcdf94df96aeb27b41dd))
- **erp:** guardar la persona que recibe desde el evento RADIAN ([e62badb](https://github.com/wariox3/bario/commit/e62badbea2eecaf62b3fd0273bd351e92b3e3521))
- **erp:** la bandeja de recibidos arranca sin recepción y sin fechas ([cd579d2](https://github.com/wariox3/bario/commit/cd579d2ccb1a43df88f468a7ad9cec9631e0b201))
- **erp:** listar la familia de nómina con su tipo ([dc262a1](https://github.com/wariox3/bario/commit/dc262a10f70a0ee9aa636d2d4a9af3a7d7d75652))
- **erp:** mostrar primero el último ítem creado en el listado ([6e4ce8b](https://github.com/wariox3/bario/commit/6e4ce8b79b376bafa3066d3afb26f9dd705d5a68))
- **erp:** registrar eventos RADIAN y persona que recibe en Configuración ([bf0dffd](https://github.com/wariox3/bario/commit/bf0dffd43e1a31d6adab520369dd9f4cafb7f8b3))
- **erp:** renombrar la opción Lista de la DIAN a Importar ([03f9659](https://github.com/wariox3/bario/commit/03f965935ff01d3db6c79f4108b3a0ee82a08724))
- **erp:** restaurar documentos recibidos descartados ([431b605](https://github.com/wariox3/bario/commit/431b6051ba09a95ae711c99779766d6e83475167))
- **erp:** rutas nuevas de recepción y adjuntos con descarga en la ficha ([145a121](https://github.com/wariox3/bario/commit/145a121d058b24722e4c924bd8ead4c3bb750042))
- **erp:** verificación DIAN, estado RADIAN y eventos con su forma real ([fe17c04](https://github.com/wariox3/bario/commit/fe17c040392fa1a186d15e02d5bdd3a44f554fec))
- **ui:** tamaño opcional en lib-api-select ([69cc12a](https://github.com/wariox3/bario/commit/69cc12a89378f826f8ed7bafa18630d7954fd304))

### Bug Fixes

- **erp:** dejar de mandar el modulo a lista-dian de resoluciones ([36d5a16](https://github.com/wariox3/bario/commit/36d5a162223464ab5055aa313a11207623570ae6))
- **erp:** separar el almacén del par centro de costo y sede ([92ec4b2](https://github.com/wariox3/bario/commit/92ec4b25e0c3540003540d8980a8921d1e5c03ed))
- **feature-base:** una celda enum sin valor queda vacía ([2f14bd9](https://github.com/wariox3/bario/commit/2f14bd9e8d382f3a655c7c3d2bb0576b20bf0791))
- **styles:** las acciones destructivas del menú de la tabla salen en rojo ([77b8922](https://github.com/wariox3/bario/commit/77b892205ff142e8d8246a22d06e3fc66266d79d))

### Refactoring

- **erp:** usar DOCUMENTO_CLASE_ID.NOMINA en vez del 701 suelto ([0c46766](https://github.com/wariox3/bario/commit/0c46766db74946ce29f746a2cd17ef4123bf8133))

## [0.1.7](///compare/v0.1.6...v0.1.7) (2026-10-16)

### Features

- **contenedores:** acceso de soporte para el staff ce0e593
- **erp,pos:** imprimir desde todos los documentos y el historial del POS 421620b
- **erp:** documentos que referencian en el modal de afectación 7eb4fbb
- **erp:** ficha de documento recibido y forma de pago en la bandeja 8d11d1f
- **erp:** imprimir e imprimir zip desde el listado de documentos 8cb8f6b
- **erp:** los pagos del documento se guardan con el "Guardar" general c2d4a46
- **erp:** selección de filas en nómina, nómina electrónica y seguridad social e30d294
- **erp:** un solo "Guardar" confirma las líneas de los documentos comerciales 4ae3c5f
- **erp:** vencimiento bloqueado en contado en factura de venta y POS 43d0ee0

### Bug Fixes

- **contenedores:** adicionar soporte deshabilitado sin contenedor elegido d9de7f9

## [0.1.6](https://github.com/wariox3/bario/compare/v0.1.5...v0.1.6) (2026-10-15)

### Features

- **erp:** documento soporte sugiere el método de pago en alta ([ba701c7](https://github.com/wariox3/bario/commit/ba701c76d0fec993c3d17c45aa37293d4d3e2794))
- **pos:** acceso por módulo de venta, atajos, modo tablet y bundle liviano ([be21ae7](https://github.com/wariox3/bario/commit/be21ae7c08e0640e925383132d05f7ce9004763a))
- **pos:** cobro en efectivo reanudable con impresión del documento ([a04d7a9](https://github.com/wariox3/bario/commit/a04d7a9ae895d8f83b2792b5551bf845d8c99568))
- **pos:** cobro por transferencia y bloqueo de ventas en $0 ([3617402](https://github.com/wariox3/bario/commit/3617402962135ab9c95016591e9a7ee733ec5646))
- **pos:** configuración de la caja y catálogo con búsqueda ([d824714](https://github.com/wariox3/bario/commit/d8247140c32398bde524cff3d2ff5875b4287555))
- **pos:** editar un ítem desde la tarjeta del catálogo ([2cd48a6](https://github.com/wariox3/bario/commit/2cd48a6f7c1e5a788f49e7333889050dfc488368))
- **pos:** esqueleto con contenedores y workspace bajo el tenant ([30df431](https://github.com/wariox3/bario/commit/30df43137f10faa40d0999437767d7063bc5e730))
- **pos:** historial de ventas y altas rápidas de cliente e ítem ([3be4f22](https://github.com/wariox3/bario/commit/3be4f22be1a3e70334314be58158884ac2734a8d))
- **pos:** lápiz de editar siempre visible en la tarjeta y en la línea de la venta ([1bc1471](https://github.com/wariox3/bario/commit/1bc1471427c369142bfb94a3a678410cb958710e))
- **pos:** rediseño del modal de cobro con los cuatro medios de pago ([ec7ea40](https://github.com/wariox3/bario/commit/ec7ea40e4687423cd1300adcb18adf1b1fbf0090))
- **pos:** sidebar colapsable a rail de íconos, colapsado al entrar a la caja ([33fb1b0](https://github.com/wariox3/bario/commit/33fb1b075571fbc22789fe95c4410eced9f9b268))
- **pos:** tipo de documento de la empresa en el backend ([725f2b9](https://github.com/wariox3/bario/commit/725f2b9978604a8a8d2c68a9d78ac84637db56d0))
- **pos:** una sola pestaña por empresa con aviso en la segunda ([c8925ec](https://github.com/wariox3/bario/commit/c8925ecac21100c2609fcee3d229ef58b9a326b4))
- **pos:** ventas en pestañas con carrito, cliente y resumen ([e74a457](https://github.com/wariox3/bario/commit/e74a457e7ca23ec53ca3bf6ebb74ad7930f22768))

### Bug Fixes

- **documentos:** ocultar la columna REF donde ninguna línea la llena ([b34dbd1](https://github.com/wariox3/bario/commit/b34dbd11a5b7b739195a9183ed773d2ad2f3d2ce))
- **erp:** etiqueta de la resolución en el selector de documento soporte ([7d54a27](https://github.com/wariox3/bario/commit/7d54a275291ee65f55a8feb1bc70692ed8621870))
- **pos:** badge de cantidad dentro de la tarjeta del catálogo ([5ece32a](https://github.com/wariox3/bario/commit/5ece32a22405d20f8c54f2035e21683f1b85a53e))
- **pos:** botones de nuevo cliente y vaciar a la altura de sus vecinos ([505fa2c](https://github.com/wariox3/bario/commit/505fa2c83f232df542e64e1afafdf9ad7d20735f))
- **pos:** cursor de mano en los botones propios y pista de edición en la línea ([78d346d](https://github.com/wariox3/bario/commit/78d346d82cd54e232224145295e7877762a44883))
- **pos:** modales del panel de venta centrados sobre toda la pantalla en tablet ([6b56472](https://github.com/wariox3/bario/commit/6b564726080ebc3c07d3ff0b867803eee1ed2de0))

### Performance

- **erp:** bundle inicial de 1.89 a 1.55 MB con los entry points de @reddoc/ui ([610809c](https://github.com/wariox3/bario/commit/610809c1ce9359a3b641a7d5fcee0f407cf9e52a))

### Refactoring

- **core:** mover ítem, precio, línea comercial, pagos y cabecera POS a libs/core ([3786bf0](https://github.com/wariox3/bario/commit/3786bf0577206effd72662f4033ab7cf531c15a7))

## [0.1.5](https://github.com/wariox3/bario/compare/v0.1.4...v0.1.5) (2026-10-14)

### Features

- **compra:** nota de ajuste sin fecha de vencimiento y orden de compra al final ([1800859](https://github.com/wariox3/bario/commit/18008595f526c57b23f0a549c1600ed1baf14888))
- **contenedores:** aviso de renovación bajo el badge de vencida ([c753588](https://github.com/wariox3/bario/commit/c75358899a001051c390eaab2b136a5da3dc9b46))
- **contenedores:** imagen de la empresa al editar el contenedor ([4651ead](https://github.com/wariox3/bario/commit/4651eada902e371d6f96e7b9b1ea98afc40b09c3))
- **contenedores:** registrar la última conexión al ingresar ([335081d](https://github.com/wariox3/bario/commit/335081d0c68e5584bb768665e84787ca1afd86b4))
- **contenedores:** última conexión debajo del dominio en la fila ([ff48a22](https://github.com/wariox3/bario/commit/ff48a22fe88a8b61f599e10f762dc5650d710f5b))
- **contenedores:** última conexión y rol junto al nombre en el listado ([e9b7400](https://github.com/wariox3/bario/commit/e9b740099c02e81781d5822e8fd57cb434a11f1f))
- **contenedores:** un miembro puede salir de la empresa ([98412df](https://github.com/wariox3/bario/commit/98412dfb94f9e39149468605ad93e0f939ae6f4b))
- **documentos:** estados pendiente respuesta y pendiente envío al emitir ([ccd5eec](https://github.com/wariox3/bario/commit/ccd5eec02d299a9d073b48c2e95ef933acbbf1d5))
- **documentos:** mostrar el CUE en las fichas de documentos electrónicos ([cacf988](https://github.com/wariox3/bario/commit/cacf988403d611ead6148838e39b76ae593c0a39))

### Bug Fixes

- **documentos:** no habilitar emitir en un documento que ya es electrónico ([b8bbc2f](https://github.com/wariox3/bario/commit/b8bbc2f86dcbcbedcc231ede26a51e8228d90d52))

## [0.1.4](https://github.com/wariox3/bario/compare/v0.1.3...v0.1.4) (2026-10-14)

### Features

- **inicio:** compras en Compra e ingresos contra egresos en General ([0fa99d2](https://github.com/wariox3/bario/commit/0fa99d22194f877ef0f0607fd5aa8f5a018e056f))
- **inicio:** gráfica de total de ventas en los inicios de General y Venta ([19ba510](https://github.com/wariox3/bario/commit/19ba5109d9539a941fd0214b644260f5660dbd1b))
- **landing:** nuevo mensaje del hero y limpieza de indicadores de relleno ([d2d073d](https://github.com/wariox3/bario/commit/d2d073d45b972ef7fcc36ca5489f7730698dc3bb))
- **notas:** concepto de corrección y dropdown Electrónico en las notas ([80f1d7b](https://github.com/wariox3/bario/commit/80f1d7b7d9ddaf5a861f23bb327fde2f114d5c8b))

### Bug Fixes

- **resolucion:** la lista de la DIAN se pide con el módulo ([3c5ff50](https://github.com/wariox3/bario/commit/3c5ff5008ef6d973e7c5e32e3919b34e2dac1bdd))

## [0.1.3](https://github.com/wariox3/bario/compare/v0.1.2...v0.1.3) (2026-10-13)

### Features

- **documento-electronico:** dropdown Electrónico compartido y en documento soporte ([70248ee](https://github.com/wariox3/bario/commit/70248ee88016bf6ae136b439c7d9da873dbf710d))
- **documento-electronico:** información electrónica en tablas, renotificar y descargar XML ([005767f](https://github.com/wariox3/bario/commit/005767fae0614dfa699a1b46abeeae39b5183408))
- **documento-electronico:** los errores de emisión se ven en una tabla ([da07497](https://github.com/wariox3/bario/commit/da07497841ecb5adaa11778c5d2ac29dc8af2d5b))
- **documento:** corregir contable desde Opciones y corregir DIAN desde Electrónico ([7ec1c1f](https://github.com/wariox3/bario/commit/7ec1c1febfa4bacd88426a872bdced30d0697c47))
- **item:** las imágenes del ítem van por general/imagen ([d7b51bc](https://github.com/wariox3/bario/commit/d7b51bc47432981d19b619735b36ed0e2fa54334))

### Bug Fixes

- **documento:** la resolución se arma con prefijo y número; CUE en documento soporte ([5de2118](https://github.com/wariox3/bario/commit/5de21188e2bbdcb9f7730d2da4c0aff7fcced59e))
- **empresa:** el logotipo se muestra y se recorta en cuadrado ([6e3f20c](https://github.com/wariox3/bario/commit/6e3f20c2400f703381b65d412469d024bfdc0705))

## [0.1.2](https://github.com/wariox3/bario/compare/v0.1.1...v0.1.2) (2026-10-13)

### Features

- **compra:** emitir documento electrónico ofrece Descartar ([8b3a7b0](https://github.com/wariox3/bario/commit/8b3a7b0a34fa342a658ffc8bd7ac445a99b36e10))
- **contabilidad:** proceso validar depreciación ([8206f0a](https://github.com/wariox3/bario/commit/8206f0a838667dcb3133de2bf546bf105808385c))
- **documento-electronico:** error de emisión compartido y aviso por `con_error` ([8f5f5bf](https://github.com/wariox3/bario/commit/8f5f5bfecad7443d36bc260e1b5f0dcfa452dee0))
- **documento-electronico:** las tres utilidades se llaman Emitir documento electrónico ([2413011](https://github.com/wariox3/bario/commit/24130113c98fbe3616719b9be474734699ecd0f0))
- **documento-electronico:** pantalla compartida para emitir documentos electrónicos ([506eb08](https://github.com/wariox3/bario/commit/506eb089c6270a29f10eec47a22b1693816f36d7))
- **feature-base:** la celda clicable se puede habilitar por fila ([82da6fc](https://github.com/wariox3/bario/commit/82da6fc7594b3e9bbeebc7ad29c43f0b49dc0b26))
- **humano:** enviar nómina electrónica muestra el error de emisión ([1ac5181](https://github.com/wariox3/bario/commit/1ac5181e15b02c99ecd91e0db6db68d6acecda66))
- **resolucion:** la validación con la DIAN pasa a un dropdown "DIAN" ([31432b8](https://github.com/wariox3/bario/commit/31432b89164188a0d3ed73d0102da6fb491578c1))
- **resolucion:** lista e importación de resoluciones desde la DIAN ([15c8b3e](https://github.com/wariox3/bario/commit/15c8b3ed0be717686f1aa262601abee34744eb05))
- **resolucion:** validar las resoluciones con la DIAN desde el listado ([e93db13](https://github.com/wariox3/bario/commit/e93db138d246281a8bc39bf4154837c531d9a2b4))
- **venta:** el listado de factura de venta muestra el estado electrónico ([9e8fb90](https://github.com/wariox3/bario/commit/9e8fb9050fc3565fdabe95c219cdb80a0ad295e2))
- **venta:** emitir la factura de venta desde su ficha ([c8f5ec4](https://github.com/wariox3/bario/commit/c8f5ec431e22407be78e8259a3fe986ea16c2295))
- **venta:** enviar factura electrónica muestra la resolución ([9ec7060](https://github.com/wariox3/bario/commit/9ec7060c069b30ba5730539cdbdc41aadb178617))
- **venta:** información electrónica de la factura de venta ([e251c22](https://github.com/wariox3/bario/commit/e251c22218511721c7302f93687b80a0a76e9b6f))
- **venta:** la factura de venta sugiere sede, almacén y método de pago ([5fa0805](https://github.com/wariox3/bario/commit/5fa0805a9c2e8c30eab71f4dda915d243b30d876))
- **venta:** ver el detalle del error al emitir una factura electrónica ([e6c2f3f](https://github.com/wariox3/bario/commit/e6c2f3fc5c0100275af6d7a0ac06d08fed245297))

### Bug Fixes

- **core:** el filtro `in` de los listados manda la lista como array ([ddeaec2](https://github.com/wariox3/bario/commit/ddeaec21c54f2b8e12dc374de0a0917d78664f86))

### Refactoring

- **humano:** enviar nómina electrónica usa la pantalla compartida de emisión ([7bf2908](https://github.com/wariox3/bario/commit/7bf290878c4dbdb41d1f1ede256b4d2aac12031c))
- **venta:** enviar factura electrónica usa la pantalla compartida y sin Notificar ([8cc1049](https://github.com/wariox3/bario/commit/8cc1049c56bd744355d8168f9b5b5ac1110a5bab))

## [0.1.1](https://github.com/wariox3/bario/compare/v0.1.0...v0.1.1) (2026-10-13)

### Features

- **compra:** almacén general y por línea en los documentos de compra ([56ab835](https://github.com/wariox3/bario/commit/56ab835e66b3850b80fe7ae9a109967ceb441a8d))
- **compra:** documento electrónico muestra proveedor y resolución ([776ac03](https://github.com/wariox3/bario/commit/776ac035ce7d87f624bb6d07a1b18f1050f737fa))
- **compra:** las notas de compra eligen su referencia y cargan sus líneas ([838e349](https://github.com/wariox3/bario/commit/838e349bc0736b453310606cd09ad9d841f13fcd))
- **configuracion:** el tipo de documento filtra sus resoluciones por módulo ([1ced244](https://github.com/wariox3/bario/commit/1ced244b33f7a4a0b44c7d110ea452f8a712e7cb))
- **periodo:** enlazar cada inconsistencia a su documento ([167d030](https://github.com/wariox3/bario/commit/167d030573e6b8a341c4b15a3ca47f00480b3405))
- **remision:** quitar la opción de contabilizar de la ficha ([ca8959c](https://github.com/wariox3/bario/commit/ca8959c7f165b04ba9f0c3bd5222af11a717f38b))
- **venta:** almacén general y por línea en el resto de documentos ([011929a](https://github.com/wariox3/bario/commit/011929a6dbe0cc027817f8f24b7b6347fe486666))
- **venta:** la factura de venta agrega líneas AIU desde un modal ([d3a46c7](https://github.com/wariox3/bario/commit/d3a46c7c992db29ac66b35bd09f792b225805106))
- **venta:** la factura de venta maneja almacén general y por línea ([8608b8a](https://github.com/wariox3/bario/commit/8608b8a21c1b7c4889cfdb130a71bc38dccb5fe8))
- **venta:** la nota crédito carga las líneas de su factura de referencia ([82b8c9d](https://github.com/wariox3/bario/commit/82b8c9d92f029652b0e61dea6a8e2ad7ea8487ae))
- **venta:** las notas buscan su referencia en seleccionar-referencia ([876a131](https://github.com/wariox3/bario/commit/876a131d2ffef354db0f6c861a41c8dede7b2d91))

### Bug Fixes

- **compra:** documento electrónico lee el número de la resolución ([fa4ebe7](https://github.com/wariox3/bario/commit/fa4ebe7b4b9638c42ab8e9492b7cd14666f59542))
- **documento:** emitir envía la selección como lote de ids ([07e1cef](https://github.com/wariox3/bario/commit/07e1cef5fac21eb67188f694747675fbcc96b549))

## [0.1.0](https://github.com/wariox3/bario/compare/v0.0.2...v0.1.0) (2026-10-08)

### Features

- **asistente-electronico:** un solo asistente para facturación y nómina electrónica ([18c3f46](https://github.com/wariox3/bario/commit/18c3f467fa49fd5b7fc579e90a99d843257fc8ac))
- **auth:** pedir el segundo factor al iniciar sesión ([ca380f0](https://github.com/wariox3/bario/commit/ca380f04f6ff162e8ae8aa6bbbf802bcebaaef02))
- **cartera:** agregar carcasa del documento saldo inicial ([99fd945](https://github.com/wariox3/bario/commit/99fd945047b5095f3937cb62f7a916fe45c0b0a9))
- **cartera:** agregar documentos pendientes de cruce al pago ([d4addf0](https://github.com/wariox3/bario/commit/d4addf00b93704c718de46714448a512cd81c569))
- **cartera:** agregar el formulario y el detalle de pago ([dcc8233](https://github.com/wariox3/bario/commit/dcc8233df185c651d7b8712297f81bb8653e7241))
- **cartera:** agregar el listado de pago ([493b73f](https://github.com/wariox3/bario/commit/493b73f3484e85b458a4c6c752e5425570bab90f))
- **cartera:** agregar informe cuentas por cobrar corte ([4b297f9](https://github.com/wariox3/bario/commit/4b297f925eeca0698c4df934fa6f423ec0df4dc0))
- **cartera:** agregar informe de cuentas por cobrar en cartera y general ([7542a43](https://github.com/wariox3/bario/commit/7542a43d732db266e0e444d5af402e769fb82c46))
- **cartera:** las cuentas por cobrar muestran el pago recibido ([e7ea2a4](https://github.com/wariox3/bario/commit/e7ea2a48a7eec19d86a1ca662269c65c4c1e9753))
- **compra,venta:** referencia del proveedor y CUE en facturas ([6b1ca12](https://github.com/wariox3/bario/commit/6b1ca12cc87381818d526d5233e04de1796e1ad9))
- **compra:** acción "Generar seleccionados" para factura de compra recurrente ([b31bac9](https://github.com/wariox3/bario/commit/b31bac92a46d9c62956305639a66beba3286bcf2))
- **compra:** agregar factura de compra recurrente (documento tipo 32) ([1c1d34c](https://github.com/wariox3/bario/commit/1c1d34cd761f7647037a270d510cfdc1f70f129f))
- **compra:** agregar nota crédito de compra (documento tipo 6) ([2701e5f](https://github.com/wariox3/bario/commit/2701e5f460088fee045e25d36c00ea57cbef59ca))
- **compra:** agregar nota débito de compra (documento tipo 7) ([d8110e9](https://github.com/wariox3/bario/commit/d8110e96e0534173507d3e7088d820f8d2ae2526))
- **compra:** agregar utilidad documento electronico ([2a0e068](https://github.com/wariox3/bario/commit/2a0e0689951a8d86f82df75aad16e989c3b6a2e6))
- **compra:** agregar utilidad eventos dian con wizard importar zip ([7bf7a89](https://github.com/wariox3/bario/commit/7bf7a893d211ca5bc2232f57ad176456f236fb14))
- **compra:** bandeja de documentos recibidos y retiro de eventos DIAN ([07cd58d](https://github.com/wariox3/bario/commit/07cd58d1e5c163fd629ed267ac8bc2fe15d5d140))
- **compra:** cablear informe cuentas por pagar en el modulo compra ([57a4a5b](https://github.com/wariox3/bario/commit/57a4a5b0f7f29213b5c41091f419a237a525f6a8))
- **compra:** correos de recepción y documentos filtrados por correo ([fe476d9](https://github.com/wariox3/bario/commit/fe476d9d9ce7e74ed7c43d291f429a464b771537))
- **compra:** reorganizar cabecera de factura de compra recurrente ([e5f558b](https://github.com/wariox3/bario/commit/e5f558b3246133ea1d7d0b66463441502939a04a))
- **compra:** sumar líneas contables a la factura de compra ([ddbc655](https://github.com/wariox3/bario/commit/ddbc655ce4c89d5c659238a846ba30ed87582956))
- **configuracion:** el número de identificación de la empresa ocupa el lugar del DV ([a518e03](https://github.com/wariox3/bario/commit/a518e032f6f76bb2e2f3fbb3654aa3ed8100a1f5))
- **configuracion:** pestaña Venta con formato de factura y AIU ([a40b8fa](https://github.com/wariox3/bario/commit/a40b8fa3e0915527e9124466b1617f701948fa3e))
- **contabilidad:** agregar el asiento contable ([50f79b2](https://github.com/wariox3/bario/commit/50f79b2d8d94b8ee0f902be23800deee7dfb5ab5))
- **contabilidad:** agregar el documento de cierre contable ([d590658](https://github.com/wariox3/bario/commit/d59065847fa69293426adfab75e5b0db870dafe0))
- **contabilidad:** agregar el documento de depreciacion ([2411802](https://github.com/wariox3/bario/commit/2411802b0c831446761b08e7fce78e20b939b5a1))
- **contabilidad:** agregar el informe auxiliar de cuenta ([baaa670](https://github.com/wariox3/bario/commit/baaa67021ce555284db4ee8b797d203d1447a3e8))
- **contabilidad:** agregar el informe auxiliar general ([da80fd3](https://github.com/wariox3/bario/commit/da80fd375813e513ea83978282e336ac1b5d925b))
- **contabilidad:** agregar el informe auxiliar por contacto ([e0a19eb](https://github.com/wariox3/bario/commit/e0a19eb74aeef0abacbf1fdf0258d9075d1a845e))
- **contabilidad:** agregar el informe balance de prueba por contacto ([d531a2f](https://github.com/wariox3/bario/commit/d531a2f4758139d71c0ff8d48c5a5d39b4095ab3))
- **contabilidad:** agregar el informe base ([504f904](https://github.com/wariox3/bario/commit/504f9049f66f306bd897db6a576ef10bf5c4e500))
- **contabilidad:** agregar el informe certificado de retencion ([870d607](https://github.com/wariox3/bario/commit/870d6078dd0ffa8e66c59a4e5485234d05a37c22))
- **contabilidad:** agregar el informe de balance de prueba ([35754f9](https://github.com/wariox3/bario/commit/35754f9d949ce3dc7086cbff8b8724c81fc3646e))
- **contabilidad:** agregar el informe estado de resultados ([b6d8c63](https://github.com/wariox3/bario/commit/b6d8c639cc500d9db6362a7658498216540e50cc))
- **contabilidad:** agregar el informe estado de situacion financiera ([329f7b7](https://github.com/wariox3/bario/commit/329f7b70f942d4199636a0852b7563112eca44a3))
- **contabilidad:** agregar la conciliacion bancaria ([a5c4fb6](https://github.com/wariox3/bario/commit/a5c4fb613e5bf0e61045316f42d9c0b740ec6ef7))
- **contabilidad:** agregar la consulta de movimientos contables ([408d66b](https://github.com/wariox3/bario/commit/408d66b3bb69d7d4d9cc9f3e22d29ba6a51eec80))
- **contabilidad:** agregar la utilidad de contabilizar ([8708503](https://github.com/wariox3/bario/commit/870850365e9c6f6f48df64e9f5c0becedf9e2096))
- **contabilidad:** cablear el master de contacto en administracion ([7625fab](https://github.com/wariox3/bario/commit/7625fab7d664e92107d561c7617d325fdf969e0c))
- **contabilidad:** el auxiliar de cuenta migra al informe paginado ([42e587c](https://github.com/wariox3/bario/commit/42e587cac7221e7cc7785524719386dea3c2f077))
- **contabilidad:** el auxiliar general migra al informe paginado ([5cdb550](https://github.com/wariox3/bario/commit/5cdb550c8d22041678ee64e2e2c060cd0200a61c))
- **contabilidad:** el auxiliar por contacto migra al informe paginado ([ccd5761](https://github.com/wariox3/bario/commit/ccd576163ccd7eb615b7299137864ff6d9f86db4))
- **contabilidad:** el balance de prueba migra al informe paginado ([624785b](https://github.com/wariox3/bario/commit/624785b160f64f84762647cfbc6f8c932ab49ea7))
- **contabilidad:** el balance de prueba por contacto migra al informe paginado ([0fdb707](https://github.com/wariox3/bario/commit/0fdb7076ef3f84b3fa517535556afaf18d3ec4b7))
- **contabilidad:** el certificado de retención migra al informe paginado ([ee2db39](https://github.com/wariox3/bario/commit/ee2db397673e1c2b8a55bcd057dc65faef307a10))
- **contabilidad:** el estado de resultados migra al informe paginado ([f6cfdab](https://github.com/wariox3/bario/commit/f6cfdab5436022c4d1366848ea8bdf04cbdceaa5))
- **contabilidad:** el estado de situación financiera migra al informe paginado ([74d22be](https://github.com/wariox3/bario/commit/74d22be6dcd863ff0dbb8d9e92f9a9d7529fb5fc))
- **contabilidad:** el informe base migra al informe paginado ([d942be8](https://github.com/wariox3/bario/commit/d942be8530eb11309abe8b3d6aa741cfb4499893))
- **contenedores:** la creación del contenedor sigue en segundo plano ([b370be4](https://github.com/wariox3/bario/commit/b370be4d24a0fdaa09ecd9ccac690b620dd4fd96))
- **core,erp,turnos:** el celular de contacto y de puesto se arma con selector de indicativo ([d626a1b](https://github.com/wariox3/bario/commit/d626a1b515994bbb01ce41c4f92d43260cbba697))
- **core,erp:** los pagos de un crédito salen de las líneas de documento ([488ac96](https://github.com/wariox3/bario/commit/488ac96eacc67b8d03bee88989584af7f6c0440e))
- **core,feature-base,erp:** el listado de adicionales identifica sus registros ([495fdcd](https://github.com/wariox3/bario/commit/495fdcd3a3e9efe0a12335d59d4728637a2cd83c))
- **core,feature-contenedores:** el contenedor se crea con celular en E.164 ([dfc2b92](https://github.com/wariox3/bario/commit/dfc2b9251e0453fc4193bff2b8ecff79bff48395))
- **core:** decidir el 403 segun a que le pego ([509eea0](https://github.com/wariox3/bario/commit/509eea0e050a02c23fb0b026905afc9a66d96f09))
- **core:** elegir grupos de seguridad al invitar a un contenedor ([920b879](https://github.com/wariox3/bario/commit/920b879be2db5153386155e299cf40f54a8156bf))
- **core:** exponer celular opcional en BaseUsuario ([0ee9a17](https://github.com/wariox3/bario/commit/0ee9a177f4a15297c7fcb7719e56f22ebca1883d))
- **core:** exponer el codigo de cuenta y paginar las lineas de documento ([71dfb2b](https://github.com/wariox3/bario/commit/71dfb2b3e758374bb55c54e80cc2a97a89fe82e4))
- **core:** los filtros de listado admiten operador_logico ([99cae1b](https://github.com/wariox3/bario/commit/99cae1bcc6f6114c317b463a09b1daf3b2557c69))
- **core:** los montos en pesos se muestran con dos decimales ([da0a293](https://github.com/wariox3/bario/commit/da0a2939216eca7b0c8124a901981b22355cc0a3))
- **core:** patch de BaseHttpService acepta RequestOptions ([036a7f8](https://github.com/wariox3/bario/commit/036a7f83a7a1888d4d17cff99b5422b33f56c9a6))
- **core:** postFile de BaseHttpService acepta RequestOptions ([1db9bb9](https://github.com/wariox3/bario/commit/1db9bb97740e06ce0379ea9f3a94b6ea73c554cf))
- **core:** reporte de errores a Sentry en las seis SPA, solo en producción ([bdc6371](https://github.com/wariox3/bario/commit/bdc63712ebbb87d7a84b88f87e86554a32d310c9))
- **core:** Sentry recibe los errores de producción con el DSN del proyecto ([fba4b92](https://github.com/wariox3/bario/commit/fba4b9278e2f43c8b6b3199a71ba16837d616fdd))
- **core:** soportar query params en FileDownloadService ([ef88774](https://github.com/wariox3/bario/commit/ef8877485b3a1fa92bd152047e8342e98c41b1b8))
- **core:** tipar las flags acceso\_\* del contenedor ([9485c8f](https://github.com/wariox3/bario/commit/9485c8f67ea7494cc18ab70a6730f3d30f81ae27))
- **cuenta,core:** el teléfono del perfil de facturación se arma con selector de indicativo ([6b2f67a](https://github.com/wariox3/bario/commit/6b2f67ac89f9405638311e1f52504700b34a77db))
- **cuenta:** activar la autenticación en varias fases por correo ([593b311](https://github.com/wariox3/bario/commit/593b311071169454d0ba156321364c36879377aa))
- **cuenta:** desactivar la autenticación en varias fases ([ed2c308](https://github.com/wariox3/bario/commit/ed2c30822aaf301767e1137abfd6a466564c2ebd))
- **cuenta:** el celular del perfil se arma con selector de indicativo ([2f2ccd7](https://github.com/wariox3/bario/commit/2f2ccd7858bbd3fa3834ae120904a2d68ec9df73))
- **cuenta:** el perfil de facturación muestra el departamento y llama celular al celular ([64f983e](https://github.com/wariox3/bario/commit/64f983ea6e9a938b6d652cb79d4ffdeb35b32250))
- **cuenta:** mostrar el registro de accesos a la cuenta ([a187240](https://github.com/wariox3/bario/commit/a187240d4a4d97b9e9926dc4a2453939844f3ada))
- **documento:** agregar anular y emitir al gateway ([b77bb54](https://github.com/wariox3/bario/commit/b77bb54fccf8702e1680fa4888a26fa03ff4e786))
- **documentos:** listar las programaciones del detalle en el modal de afectacion ([6371740](https://github.com/wariox3/bario/commit/637174022021c1048c3c0f70fc96dd1f0e105768))
- **documentos:** mostrar los dias de la programacion en el modal de afectacion ([2294452](https://github.com/wariox3/bario/commit/2294452b46511b29a3e74e349c4a0bf4ec72ac40))
- **documentos:** sumar numero, grupo y detalle a la linea contable ([5b7a737](https://github.com/wariox3/bario/commit/5b7a7379229192e8426b966ac91d5df84d2b7e93))
- **erp,styles:** las acciones de la ficha de documento se agrupan en un solo control ([6cde4fd](https://github.com/wariox3/bario/commit/6cde4fdb7be047f620be4adccc3d898ecd7cde8d))
- **erp,turnos:** guardar lleva al campo que falta en todos los masters ([e101fa6](https://github.com/wariox3/bario/commit/e101fa61cf1b692385bafff3fb645a8b40818214))
- **erp,turnos:** las fichas suman Nuevo como primer segmento de su grupo ([c19d98f](https://github.com/wariox3/bario/commit/c19d98f7909e0e28fd5ea9973a117d91aeb88fe7))
- **erp,turnos:** los calendarios arman la fecha mientras se teclea ([9b3cce2](https://github.com/wariox3/bario/commit/9b3cce2d85aab4d9767d8764aa5bcecc8c1f23ab))
- **erp:** "Ver detalle" de un contrato del aporte muestra sus nóminas como el legacy ([c17439c](https://github.com/wariox3/bario/commit/c17439ca81a1b68796259b8c889d5003fcc915fb))
- **erp:** abrir un solo acordeon del sidebar a la vez ([9f9d0ae](https://github.com/wariox3/bario/commit/9f9d0aef48cdc883ae4461bfcb23cc18856278c6))
- **erp:** agregar acción de desaprobar a la botonera de documentos ([68859d5](https://github.com/wariox3/bario/commit/68859d562735604bc5c69361a931794c321bee95))
- **erp:** agregar acción de desaprobar a la botonera de documentos ([0b7544e](https://github.com/wariox3/bario/commit/0b7544e440ffd1e84091eb4c9f8929a8a4e93ca0))
- **erp:** agregar botonera de acciones en el detail de documentos ([5a375be](https://github.com/wariox3/bario/commit/5a375be90f12b320d0d75fe886926647d0df2f3b))
- **erp:** agregar campo descanso al turno ([f4256c1](https://github.com/wariox3/bario/commit/f4256c19f6c84199321bd15b009296e4ab4eb457))
- **erp:** agregar columna estado inactivo al listado de centro de costo ([3deb4b9](https://github.com/wariox3/bario/commit/3deb4b9a2bdd07944f91a30c81914486f7046d01))
- **erp:** agregar columnas ciudad y centro de costo a puestos ([057caa8](https://github.com/wariox3/bario/commit/057caa8b8a0d2e6fb36c0c12691176447f986bb2))
- **erp:** agregar columnas contacto al listado de puestos ([10329e3](https://github.com/wariox3/bario/commit/10329e3627518975bb29ac65b5d226dafd335ce5))
- **erp:** agregar documento_detalle_afectado_id al detalle de servicio ([b5b4645](https://github.com/wariox3/bario/commit/b5b464514896a76a5e2f200f594afea8ed0ebc23))
- **erp:** agregar el proceso regenerar-horas al módulo turno ([2c61e3a](https://github.com/wariox3/bario/commit/2c61e3af64962c00ae07fc212dd2145b40844a9b))
- **erp:** agregar exportar excel a los masters restantes ([cfd15cd](https://github.com/wariox3/bario/commit/cfd15cd938775d8e1e860b114cbd64f351d5076b))
- **erp:** agregar ficha de detalle de contrato ([593d107](https://github.com/wariox3/bario/commit/593d10703241221ac7028aefdcac3d193a87a1d3))
- **erp:** agregar ficha de detalle de documentos de servicio ([a01e466](https://github.com/wariox3/bario/commit/a01e466b75b635729b57502ac4da78f8e77798a3))
- **erp:** agregar ficha de detalle de factura de venta ([46de1d7](https://github.com/wariox3/bario/commit/46de1d7422efd1415ba680de68d7f0d540066b95))
- **erp:** agregar importacion masiva al master centro de costo ([3e9310d](https://github.com/wariox3/bario/commit/3e9310d25458a0b6eea133c87a6233f9a9137871))
- **erp:** agregar importacion masiva al master cuenta ([71d9d35](https://github.com/wariox3/bario/commit/71d9d35ad6d2798111cdf09351149ae9d04f7458))
- **erp:** agregar la pantalla de seguridad del contenedor ([40046cb](https://github.com/wariox3/bario/commit/40046cbb505224a3308b444ed37934e36a7d2ac2))
- **erp:** agregar la seccion de usuarios en seguridad ([c4d5f7d](https://github.com/wariox3/bario/commit/c4d5f7de52a25c586a0fcc2ebd7322e334de2572))
- **erp:** agregar master empleado en humano ([f7c2f78](https://github.com/wariox3/bario/commit/f7c2f785cdff4da99a7bd968946b86b9a4bafd00))
- **erp:** agregar master metodo de pago cableado en compra ([4270847](https://github.com/wariox3/bario/commit/4270847475a98171ff25da704ee3fdda13f697a6))
- **erp:** agregar master periodo en contabilidad ([40ec5a0](https://github.com/wariox3/bario/commit/40ec5a050766fe67e4348e064ccb5f03a12ab52c))
- **erp:** agregar master sede al modulo general ([e7b5e0b](https://github.com/wariox3/bario/commit/e7b5e0bd9ca56f1eb63ee7e4516fd2906edb02d5))
- **erp:** agregar modal de afectación (trazabilidad) en el detalle ([c44036c](https://github.com/wariox3/bario/commit/c44036ce267990321076205502042dadddfe1528))
- **erp:** agregar pantalla de inicio del módulo turno ([512cbad](https://github.com/wariox3/bario/commit/512cbad10a2b85648740e212d124cd67b2c02c82))
- **erp:** agregar sección Movimientos en turno con soporte y programación ([568579b](https://github.com/wariox3/bario/commit/568579b970e9d66080516cdf2cbd49c4dc0f51b6))
- **erp:** agregar tipo de novedad y estado inactivo al turno ([16b2e20](https://github.com/wariox3/bario/commit/16b2e203941fe9ee3d68c834f3812ea2c08bc616))
- **erp:** ajustar columnas de la lista de cuentas ([9eba114](https://github.com/wariox3/bario/commit/9eba11413634bf4252d2171c0285c5fc62b9302c))
- **erp:** alinear columnas y filtros de la lista de factura de venta con servicio ([f230841](https://github.com/wariox3/bario/commit/f230841ec64271d7559fc4805a4e4ebb365be715))
- **erp:** aplicar programación de turnos por puesto y render del calendario ([597320a](https://github.com/wariox3/bario/commit/597320ac0aaa09765b7ab7202ece6dfa70151c58))
- **erp:** app-switcher en el header para saltar a apps hermanas ([969b30e](https://github.com/wariox3/bario/commit/969b30e9cdb7c9194ddf1f7d1171bec19f13b8df))
- **erp:** asistente de datos iniciales en el inicio de General ([38bda73](https://github.com/wariox3/bario/commit/38bda736d1249000ac54da54e1b5bcb5f8c4baa1))
- **erp:** asistente de facturación electrónica ([e61768d](https://github.com/wariox3/bario/commit/e61768d9e05db80924826fb9c5a60d52858feb82))
- **erp:** aterrizar los demás módulos en un inicio vacío ([63ad8c4](https://github.com/wariox3/bario/commit/63ad8c4baaf80d432d8a347afadabceca09ecb97))
- **erp:** avisos de puesto en programación y limpieza de sus modales ([e7194e8](https://github.com/wariox3/bario/commit/e7194e8800bc3c66b295b8ec59619263626a100f))
- **erp:** cablear aprobar e imprimir en la ficha de documento ([1806344](https://github.com/wariox3/bario/commit/1806344c86b603b2c431a609eff1d3211cbceb2f))
- **erp:** cablear venta y general a la capa de permisos ([7272c77](https://github.com/wariox3/bario/commit/7272c7751fee41c3e8055693c967db37539b43b1))
- **erp:** calcular el mes de una secuencia y volcar los codigos en la tabla ([ea6f182](https://github.com/wariox3/bario/commit/ea6f182bd50b2ea6a2d5a549d1d0016d7d644873))
- **erp:** capa de permisos por modelo del backend ([21f42a2](https://github.com/wariox3/bario/commit/21f42a2e987cea00b7311926d6833e1ab71cf0ad))
- **erp:** cartera y tesorería validan y corrigen los saldos de sus documentos ([85700d4](https://github.com/wariox3/bario/commit/85700d48621740a9797d293a65a4d159e8718a8c))
- **erp:** columna de almacén en las líneas del documento comercial ([c62a5a0](https://github.com/wariox3/bario/commit/c62a5a0a09ed69fe9e02bd5e92b39dd6404bc619))
- **erp:** confirmar con un toast la asignacion y quita de grupos ([70e64a5](https://github.com/wariox3/bario/commit/70e64a5443cd26e0864e5653f6154aed64928d5e))
- **erp:** crear un ítem sin salir de la línea del documento ([57aeb52](https://github.com/wariox3/bario/commit/57aeb520b61e8d746ac2713241ffde78f29ae6f6))
- **erp:** dar todas las acciones de un modelo desde el contador de la fila ([0ce5270](https://github.com/wariox3/bario/commit/0ce5270201d7ec73729af121762b08bc714377b3))
- **erp:** dejar inerte la fila del propietario en seguridad/usuarios ([60847b2](https://github.com/wariox3/bario/commit/60847b2bfb0aa09ab23d2e0b52e140d7ae8af79d))
- **erp:** derivar el período del modal de programación desde la línea del documento ([6e703cc](https://github.com/wariox3/bario/commit/6e703cc132169f317fd856f6e51142e8677dd5a0))
- **erp:** deshabilitar botón aprobar si el documento ya está aprobado ([a6352b0](https://github.com/wariox3/bario/commit/a6352b0dc24d3e5e3058da13ebf33a1cd39c6bd2))
- **erp:** diálogo de contabilidad en la ficha de cada documento ([41c00a4](https://github.com/wariox3/bario/commit/41c00a422a0479f11755772d33e33d444d7fa483))
- **erp:** disparar peticiones de afectación al clic en # / REF del detail ([029c8fe](https://github.com/wariox3/bario/commit/029c8fe7817d3ba0435ca982c44818d28d6287f3))
- **erp:** documento factura de compra (listado, form y detalle) ([cc8333c](https://github.com/wariox3/bario/commit/cc8333cff1cda61d8297a4ee0c235b459fa5d46c))
- **erp:** documento soporte de compra (listado, form y detalle) ([d1a9427](https://github.com/wariox3/bario/commit/d1a942744757103816a8d7d3c53c9050241f43e4))
- **erp:** editar la programación de un contrato desde el grid ([885e991](https://github.com/wariox3/bario/commit/885e991595650b19dde330d3d47eea8fbb72881c))
- **erp:** editar programación por línea y masivo con errores por celda ([8d0ff0a](https://github.com/wariox3/bario/commit/8d0ff0a0aa23a2850b1d2d98a265c2fdd1409a5b))
- **erp:** el celular de asesor y de empleado se arma con selector de indicativo ([5d66d52](https://github.com/wariox3/bario/commit/5d66d52e66dfd07b9b5c1c5a6f520f51f51c60c9))
- **erp:** el celular se guarda limpio y se lee agrupado ([28cd274](https://github.com/wariox3/bario/commit/28cd274304fcaa5c48815c5081be957b402e1096))
- **erp:** el certificado de retención se descarga en PDF ([97fc208](https://github.com/wariox3/bario/commit/97fc208ac245be5c86e8719d6eefd8fd697085a2))
- **erp:** el concepto de un crédito se elige de una lista, no escribiendo ([c2a5ba9](https://github.com/wariox3/bario/commit/c2a5ba90b3dbf385ddeba2a5e694837f84a49738))
- **erp:** el cruce de cartera siembra la cuenta que manda el listado ([6ebf63c](https://github.com/wariox3/bario/commit/6ebf63cd4d03e4afb67e9288c99967bfdfe8ea41))
- **erp:** el cruce de cartera ya lee la operación del tipo ([b8e80fb](https://github.com/wariox3/bario/commit/b8e80fbc424925fa0f2ec20c0687adef24b85687))
- **erp:** el detalle del contacto recupera Opciones > Archivos ([973da27](https://github.com/wariox3/bario/commit/973da278e5cf44a8abe15e6498322080982c4e9f))
- **erp:** el detalle del contrato genera el certificado laboral ([326ee91](https://github.com/wariox3/bario/commit/326ee9186bc3d7c73cff7d1871ac614ba97ab6e3))
- **erp:** el eje de aprobación de los documentos sale de una sola tabla ([f8fcf2d](https://github.com/wariox3/bario/commit/f8fcf2d0e9cd4d71eea757a6f095d5f82a6d6582))
- **erp:** el formulario de crédito calcula la cuota y valida los montos ([7d85490](https://github.com/wariox3/bario/commit/7d85490fbb48df8b3344f63cd217fc5c1aae9ab5))
- **erp:** el formulario de novedad sigue la lógica del anterior y tiene ficha ([6c5fb09](https://github.com/wariox3/bario/commit/6c5fb09455a80360916c8222741a612d167da8fe))
- **erp:** el grupo muestra los días de su período ([3e31bc0](https://github.com/wariox3/bario/commit/3e31bc0adf57fec92165415917f3611c59466106))
- **erp:** el id del listado de documentos abre su afectación ([18e41a1](https://github.com/wariox3/bario/commit/18e41a158eff724bdd936e435c9475cafc30781e))
- **erp:** el importar de contactos ofrece los trece maestros ([526f403](https://github.com/wariox3/bario/commit/526f40323c388f7a9699d7911e01dcac63a56854))
- **erp:** el inicio de venta invita a facturar electrónicamente ([1b7063e](https://github.com/wariox3/bario/commit/1b7063e7fa67bc10ebe29c9549224825ab08ff88))
- **erp:** el ítem ya usado en documentos no cambia de naturaleza ([3982a9e](https://github.com/wariox3/bario/commit/3982a9e9139565add12a3ecb605272c177bf0693))
- **erp:** el listado de activos acepta importación por Excel ([073492a](https://github.com/wariox3/bario/commit/073492ad2a5e793984bb9230ad42fb7b106f83cc))
- **erp:** el listado de créditos muestra las cuotas y los identificadores ([0a494a6](https://github.com/wariox3/bario/commit/0a494a6e709ca8866f1c4a958df4f191cb442de5))
- **erp:** el listado de empleados se puede importar por Excel ([6940660](https://github.com/wariox3/bario/commit/6940660ab07ba4734ad8f85cb87b93000fd04552))
- **erp:** el listado de ítems se puede importar por Excel ([2658e0d](https://github.com/wariox3/bario/commit/2658e0da089b78c67a5d42e24e0d7a09f3ccc117))
- **erp:** el listado de novedades identifica sus registros ([79ae6a6](https://github.com/wariox3/bario/commit/79ae6a60a75ac63c81ce20ddfd79ff3d006e6735))
- **erp:** el modal de cruce de cartera filtra y lee el serializer real ([5c19642](https://github.com/wariox3/bario/commit/5c19642f093d9164a9b440cd644b9ed3c9443582))
- **erp:** el modal de importar ofrece los maestros de cada listado ([0399f5b](https://github.com/wariox3/bario/commit/0399f5b1585010fa831714fedddb72a7465cb458))
- **erp:** el plazo de pago del documento lo trae el contacto elegido ([b88f8df](https://github.com/wariox3/bario/commit/b88f8dfa1d870c0c05bd62e6772fe4599313e3ab))
- **erp:** el vencimiento cuenta de dónde salió su fecha ([2d1d370](https://github.com/wariox3/bario/commit/2d1d3703cb443a9c7f409222f7e88cf688c6a933))
- **erp:** el workspace de la liquidación sigue el estándar de los procesos ([7686057](https://github.com/wariox3/bario/commit/76860572b904bb6713c7218c830ff954183685d3))
- **erp:** elegir el impuesto de una línea a un solo clic ([38586b3](https://github.com/wariox3/bario/commit/38586b382812c66c86b3d219ea322d5ef60fbaac))
- **erp:** eliminar programación de contrato y botón editar (visual) en el grid ([7912702](https://github.com/wariox3/bario/commit/79127024898fdf64ae9b669cdc8653f0bd78c130))
- **erp:** enriquecer el grid de programación y corregir el resaltado de festivos ([b0bce36](https://github.com/wariox3/bario/commit/b0bce36259c6c3a41c15331226fca354759ee960))
- **erp:** entrar al tenant por el inicio de general ([9b832d5](https://github.com/wariox3/bario/commit/9b832d5a3f9eda03186cba507a51bdd97f202dad))
- **erp:** estandarizar el encabezado de los detail con app-detail-header ([9eee94e](https://github.com/wariox3/bario/commit/9eee94e2c2f5e5402d47936a35e7a03ae04bd6c2))
- **erp:** exponer admins item, contacto y resolucion en el modulo Compra ([2806058](https://github.com/wariox3/bario/commit/28060585ae3d71e7771b6a0ee0efe2de94310bcb))
- **erp:** exponer masters administrativos en el modulo Venta ([1736bf1](https://github.com/wariox3/bario/commit/1736bf1c439064313b28f49a5d40315975149518))
- **erp:** filtrar contratos por habilitado_turno en el modal de programación ([4865346](https://github.com/wariox3/bario/commit/4865346376121d0bc1bcc6163f58ed90c1ec70ae))
- **erp:** forzar mayusculas en el codigo del turno ([6431049](https://github.com/wariox3/bario/commit/6431049ede247d2b0585f1be7276b406cfbd4a91))
- **erp:** forzar mayúsculas en los códigos de turno del modal de programación ([cd7f25c](https://github.com/wariox3/bario/commit/cd7f25ce683fd1d24d1242d1619161dd26f68714))
- **erp:** generar recurrente usa el endpoint propio del backend ([5498a2c](https://github.com/wariox3/bario/commit/5498a2cfad94915585a4780719fe6a35c3731a5c))
- **erp:** generar todas las facturas de una plantilla recurrente ([826017e](https://github.com/wariox3/bario/commit/826017e1e6f12c2d7a73a45425a20b1a7a26ebad))
- **erp:** generar todos de las recurrentes vive en el dropdown de acciones ([136ea59](https://github.com/wariox3/bario/commit/136ea59feb94fd23944c5e8dfeecc79d0c631987))
- **erp:** gestionar permisos individuales del miembro en seguridad ([a60940e](https://github.com/wariox3/bario/commit/a60940ebb2ee8870ab28640805b3809592fbc31e))
- **erp:** grupos y permisos del miembro en el detalle de seguridad ([551e0c8](https://github.com/wariox3/bario/commit/551e0c836c8cde612f94e08bc61289bad5db08a2))
- **erp:** guardar un documento termina en su ficha, no en el listado ([41e6d0b](https://github.com/wariox3/bario/commit/41e6d0ba7e7044556798856622989d5d273f6680))
- **erp:** habilitar contrato para la programación de turnos ([67a4127](https://github.com/wariox3/bario/commit/67a4127dff7069267bf8f02653c22684c1ae4084))
- **erp:** habilitar exportar a excel en factura de venta y contrato servicio ([60b21a1](https://github.com/wariox3/bario/commit/60b21a1776e8d09feb8c63d39ad9d059d3d05fd4))
- **erp:** habilitar la edición de la programación de un contrato en el grid ([8892546](https://github.com/wariox3/bario/commit/8892546312da33451c6da867efb32137f20b87c6))
- **erp:** hacer obligatorio el codigo en el form de sede ([79381f0](https://github.com/wariox3/bario/commit/79381f082dc7cd37ffad1ad8c3e821516e9d5c3f))
- **erp:** hacer scroll a la card revelada al marcar cliente o proveedor ([45ed7eb](https://github.com/wariox3/bario/commit/45ed7eb76b6c336649dadeab772bcbe79882f82e))
- **erp:** impedir editar documentos aprobados en las 3 capas ([afa9066](https://github.com/wariox3/bario/commit/afa9066cb18cda48590dcd554c878f366a7e9cb4))
- **erp:** importación por Excel en el listado de contratos ([e89554b](https://github.com/wariox3/bario/commit/e89554b2f9502351bd56933bbcd4ffa9d56a46ac))
- **erp:** importar el detalle del asiento contable desde Excel ([784974d](https://github.com/wariox3/bario/commit/784974d03aacaf51f53eff9a9007115665b7509d))
- **erp:** la botonera de la programación sigue el estándar de las fichas ([096008d](https://github.com/wariox3/bario/commit/096008d4445148e14387edd81428279d34aafd7e))
- **erp:** la botonera de los workspaces de nómina queda fija al hacer scroll ([0ebec2d](https://github.com/wariox3/bario/commit/0ebec2da1404ad7d91a27053d9ebb205a62e90e1))
- **erp:** la cabecera de la programación se lee en tres columnas ([4fb7610](https://github.com/wariox3/bario/commit/4fb761061f8f2bcb0e810dc5a76ecb25bf335272))
- **erp:** la ciudad se elige con su departamento ([6741dfd](https://github.com/wariox3/bario/commit/6741dfd3e6639630bdb9c0db6c70ce5d72761ac3))
- **erp:** la clase de riesgo del contrato muestra su porcentaje ([d1550a8](https://github.com/wariox3/bario/commit/d1550a8890a7c94d4dac7721761ed402ad4a00ce))
- **erp:** la configuración general suma emisión automática y tipos de documento ([7e1364c](https://github.com/wariox3/bario/commit/7e1364c6088ea46d6267cb2f2ead4bbec6229280))
- **erp:** la factura de venta recurrente se centra en lo que sí aplica ([ea4e584](https://github.com/wariox3/bario/commit/ea4e5849e5fc0848a3e6eba496f58576d037e118))
- **erp:** la factura de venta reúne líneas y pagos en tabs con un solo resumen ([bb44ad6](https://github.com/wariox3/bario/commit/bb44ad60b2293e658c6f68a6240e9824b014d2c0))
- **erp:** la factura de venta suma la pestaña "Más información" ([4f36f0b](https://github.com/wariox3/bario/commit/4f36f0b16266509d9eeaabeea59d16df46d1ff5e))
- **erp:** la ficha de contrato deja de ofrecer el certificado laboral ([a1105c8](https://github.com/wariox3/bario/commit/a1105c83654f041801112b5c95ca1a65f32645e7))
- **erp:** la ficha de cuenta completa el PUC y traslada movimientos ([a578884](https://github.com/wariox3/bario/commit/a578884f128fbb48b4019b98dab64b3141f1f9d3))
- **erp:** la ficha de factura de venta muestra sus pagos con el esqueleto del formulario ([a99097a](https://github.com/wariox3/bario/commit/a99097a3b2042745dc218c7f09b9e389b6571011))
- **erp:** la ficha de las facturas recurrentes deja de mostrar número y fecha ([f7a8d85](https://github.com/wariox3/bario/commit/f7a8d85966d7fbee49ddff4bb0525e7668b2533a))
- **erp:** la ficha del adicional muestra su id y la cédula del empleado ([f42f226](https://github.com/wariox3/bario/commit/f42f22638e05a94edb3b162df90a05174a27ec8d))
- **erp:** la ficha del cargo muestra su id ([9c29d3d](https://github.com/wariox3/bario/commit/9c29d3da492e1b8db6eb053b24fad4acde2cef07))
- **erp:** la ficha del contrato completa y reordena su información ([f58f444](https://github.com/wariox3/bario/commit/f58f44457df2766cdc8edce20d26beaa33ad957a))
- **erp:** la ficha del contrato reparte sus campos como los pide el formulario ([6fda907](https://github.com/wariox3/bario/commit/6fda907e1b576bc8341612a46bd2908329bb0b11))
- **erp:** la ficha del crédito muestra la identificación del empleado ([4fe567c](https://github.com/wariox3/bario/commit/4fe567c469d28769eede541b9f7d438ae6e36224))
- **erp:** la ficha del crédito muestra los pagos aplicados ([d520564](https://github.com/wariox3/bario/commit/d520564dc3a9b84993128b574a3d214eae33ddb4))
- **erp:** la ficha del egreso identifica sus líneas y el documento cruzado ([09d3712](https://github.com/wariox3/bario/commit/09d371271cd701a8bbd977d7416ef9f1a2bd21ec))
- **erp:** la ficha del ítem se lee sin adivinar ([5051cc4](https://github.com/wariox3/bario/commit/5051cc46e7e2f342049cc8ffe14312cef41e5670))
- **erp:** la ficha del movimiento de inventario importa sus líneas por Excel ([68c50f7](https://github.com/wariox3/bario/commit/68c50f7e0b73101b442baebaaca769c6587e6db9))
- **erp:** la ficha del pedido de cliente muestra el almacén de cada línea ([2190afb](https://github.com/wariox3/bario/commit/2190afb3e8527b45348c9dfce5bffceca71d2927))
- **erp:** la línea convierte un precio con impuestos incluidos a precio base ([ea63462](https://github.com/wariox3/bario/commit/ea63462df13527019c4747bb4cde12229a98a9c5))
- **erp:** la línea de venta cotiza el ítem contra la lista de precios del cliente ([0487813](https://github.com/wariox3/bario/commit/04878130ce5c758f0f44375a2078add2accc3cc4))
- **erp:** la lista de precios administra sus ítems ([0fa59dd](https://github.com/wariox3/bario/commit/0fa59dde1f4c949ef2d358869616d861bc49a2ec))
- **erp:** la lista de precios deja de preguntar venta y compra ([42f38d2](https://github.com/wariox3/bario/commit/42f38d285ec80fe3636e636083d6e91050510a4c))
- **erp:** la lista de precios del cliente cotiza en todo documento de venta ([88033d1](https://github.com/wariox3/bario/commit/88033d1af8ddd1dd1a647870901bba4d66c11de1))
- **erp:** la nómina de un empleado se ve en un modal sin salir de la programación ([1dd6789](https://github.com/wariox3/bario/commit/1dd67894b081e30cafefb620c386bef14f7896d1))
- **erp:** la programación importa adicionales desde Excel ([02f6c8b](https://github.com/wariox3/bario/commit/02f6c8bf0b8bf66d826c9b60d5aed4eb5619d9ea))
- **erp:** la programación importa horas con plantilla y exporta desde la tabla ([0e3540e](https://github.com/wariox3/bario/commit/0e3540ec3381864f7613921a401b60ae2a7e3037))
- **erp:** la programación ordena su cabecera y deja de pedir el cierre del periodo ([e9d578f](https://github.com/wariox3/bario/commit/e9d578f4915d81eec54486bfd9ef499f954c05c0))
- **erp:** la programación recuerda su pestaña en la URL ([ceaeaca](https://github.com/wariox3/bario/commit/ceaeaca81c958437f3986caf36a8759fdfc72dbe))
- **erp:** la programación resalta ingresos, retiros y errores de terminación ([977e2c3](https://github.com/wariox3/bario/commit/977e2c31ca511dd28f3b3b72a27237ce57261bb9))
- **erp:** la remisión guarda y muestra su almacén ([02eae62](https://github.com/wariox3/bario/commit/02eae6246f2e38ef81ed082bcf89db2961fff17c))
- **erp:** la tabla de empleados de la programación filtra por ID ([cfacf23](https://github.com/wariox3/bario/commit/cfacf23135bb9fef1503116d6bc6582790584dbf))
- **erp:** las botoneras vuelven a la izquierda con Editar gris dentro del grupo ([3c6b325](https://github.com/wariox3/bario/commit/3c6b325cf7fc346c4871f115cc9725366ef0851b))
- **erp:** las facturas recurrentes ya no ofrecen imprimir ([c7b0d60](https://github.com/wariox3/bario/commit/c7b0d605217e249a74fd429db268271c38a0dce1))
- **erp:** las fichas de factura de compra y de venta importan sus líneas por Excel ([5e756ee](https://github.com/wariox3/bario/commit/5e756ee2927c3e4bed376a81de766faeeeea0350))
- **erp:** las pestañas del aporte exportan su Excel y se recuerdan en la URL ([d0b79ac](https://github.com/wariox3/bario/commit/d0b79acdaae84fea618561ad8c8a15641982e460))
- **erp:** las plantillas recurrentes ya no ofrecen aprobación ([3c8b2fe](https://github.com/wariox3/bario/commit/3c8b2fe9eac26170ff5338e1ba4d72356b3f8016))
- **erp:** las tablas de contratos y detalle del aporte filtran solo por ID ([e61137a](https://github.com/wariox3/bario/commit/e61137acbbac6340db68f26b2eb8125d7e34ed9d))
- **erp:** lector de código de barras en la tabla de líneas comerciales ([0d14747](https://github.com/wariox3/bario/commit/0d14747f9e29d4ddd4bc8015799711e45f7eabba))
- **erp:** linkear sedes en la administración de venta ([fb2e79d](https://github.com/wariox3/bario/commit/fb2e79d6296dc2d013f023d5f237ca199c16784f))
- **erp:** listar pedido servicio en programación y sumar detalle con grid ([c4ae46f](https://github.com/wariox3/bario/commit/c4ae46fc8e00b2301de5fc97353152ffc85fa3e6))
- **erp:** los 22 documentos abren sus archivos adjuntos ([faffafc](https://github.com/wariox3/bario/commit/faffafc62ac911c56a65fae2627532fecffb6cb0))
- **erp:** los adicionales de la programación se leen y se cargan como en el legacy ([69cc87c](https://github.com/wariox3/bario/commit/69cc87c148a47dd11efc80ba5ead0412b22c0d20))
- **erp:** los adjuntos se descargan por el endpoint del backend ([f5fd8ab](https://github.com/wariox3/bario/commit/f5fd8ab7cf0facefbcb2cfb64212d25548912556))
- **erp:** los documentos pliegan sus opcionales en "Más información" ([8df871d](https://github.com/wariox3/bario/commit/8df871d85bf5bdd47d26ab1b796c7b38a56445a0))
- **erp:** los documentos reúnen cabecera y líneas en una sola card con tabs ([8d7cdb2](https://github.com/wariox3/bario/commit/8d7cdb2f3915519ebba26cda7b28448192321968))
- **erp:** los documentos separan cabecera y líneas en dos cards, resumen afuera ([47aa64e](https://github.com/wariox3/bario/commit/47aa64e6a865422098337d3565b4fe44bece3f57))
- **erp:** los formularios de documento guardan con el botón siempre activo ([4813610](https://github.com/wariox3/bario/commit/4813610929d1a52c99dc5a0ce2eea93ab7e5967a))
- **erp:** los impuestos se muestran con su nombre extendido ([abd1878](https://github.com/wariox3/bario/commit/abd1878954c1fe3c750925969af964dd708577e4))
- **erp:** los informes contables traen armada la descarga en PDF ([efcd675](https://github.com/wariox3/bario/commit/efcd675acea9cb06f9faa8de4759414e7ebf298f))
- **erp:** los inicios de cartera y tesorería muestran el saldo pendiente ([29171e9](https://github.com/wariox3/bario/commit/29171e95764405ecda884531e31a5d0165644654))
- **erp:** los masters caen en su ficha al guardar, no en el listado ([9f95af3](https://github.com/wariox3/bario/commit/9f95af3051d736dd27f32a5f88398ad02b6745a0))
- **erp:** los pagos de documento transaccionan contra documento-pago ([6fff17f](https://github.com/wariox3/bario/commit/6fff17fcf34a8cf6bdffa0b11f629658d40511e6))
- **erp:** más información y asesor en la factura de venta recurrente ([cab595b](https://github.com/wariox3/bario/commit/cab595bd093cc91070e5057ced2e42add6b926a1))
- **erp:** masterNav, la URL de un master sale del módulo activo ([95253f7](https://github.com/wariox3/bario/commit/95253f7a73140fa665a383df37a527286baba6fa))
- **erp:** mejorar la ficha del modal de afectación ([dbcfa7a](https://github.com/wariox3/bario/commit/dbcfa7afbf425e63a0575612293a133052de984e))
- **erp:** mejorar UX del form y detail de resolución ([fea998d](https://github.com/wariox3/bario/commit/fea998d454aae18ea6a4081e8d71487aef74555c))
- **erp:** mi empresa muestra la identidad de la empresa y la edita en un modal ([c078e04](https://github.com/wariox3/bario/commit/c078e04d5b62bf7a552da1219b04ed31d51ecc5a))
- **erp:** migrar aplicar-programacion a crear-programacion ([e9339f6](https://github.com/wariox3/bario/commit/e9339f68b116a77c360548a5a24715a03ccb3a37))
- **erp:** modal de afectación a nivel documento ([eae57c0](https://github.com/wariox3/bario/commit/eae57c0f95c45477a2ac0c53edd91d66553f242d))
- **erp:** modal de prototipo de turnos por puesto ([293dacf](https://github.com/wariox3/bario/commit/293dacff70a66e5de20523bab7a8b1ab68bde407))
- **erp:** modal para editar la programación de los contratos de un puesto ([bd666c4](https://github.com/wariox3/bario/commit/bd666c42b0b8084b307235d1d797fe2a16eab906))
- **erp:** módulos tesorería y cartera reutilizando contacto y cuenta-banco ([36f380c](https://github.com/wariox3/bario/commit/36f380c482968bd5345cb7987643e3a095ca53d9))
- **erp:** mostrar contratadas/programadas por turno en la banda del grid de programación ([f1dbd75](https://github.com/wariox3/bario/commit/f1dbd75b9cfe35c47325febcaa0a7287681c5e08))
- **erp:** mostrar dia de semana en headers del grid de programacion ([fd62bea](https://github.com/wariox3/bario/commit/fd62bea54af040ab2315d373d7edcf4bca0f5feb))
- **erp:** mostrar documento_detalle_id (DET:) en la banda de grupo del grid de programación ([a7def78](https://github.com/wariox3/bario/commit/a7def78cf618a8fe571300b67893cd485dd48061))
- **erp:** mostrar el acceso denegado en la lista de usuarios ([f58e980](https://github.com/wariox3/bario/commit/f58e980f0d1340a4f3a4d0c3574081606f0d634e))
- **erp:** mostrar el id del emisor en el paso de datos de la empresa ([49d0866](https://github.com/wariox3/bario/commit/49d0866cd2298f8c4b705eefcd63ce59c6d2bdc9))
- **erp:** mostrar el número del documento en el detalle de factura de venta y servicio ([18cda72](https://github.com/wariox3/bario/commit/18cda7249168dc912506469223ce96e57112b900))
- **erp:** mostrar id de línea en la columna # del detalle de documentos ([19b5bdd](https://github.com/wariox3/bario/commit/19b5bdd403777ae95abb549bec0a460e1721874c))
- **erp:** mostrar la identificación del contacto en la ficha del documento ([ffdd530](https://github.com/wariox3/bario/commit/ffdd53022f9a3b17fb3a62407d302e51208fad17))
- **erp:** mover el contrato junto a la identificación y quitar la columna CT ([a4d2d42](https://github.com/wariox3/bario/commit/a4d2d42194da1c0c9758ea367f1a70be329912ac))
- **erp:** nota ajuste de compra (listado, form y detalle) ([98e74b0](https://github.com/wariox3/bario/commit/98e74b0eaae376f9a2520eb0dd552aa24ffddbd6))
- **erp:** ordenar admins del modulo Humano y registrar empleado pendiente ([39c618c](https://github.com/wariox3/bario/commit/39c618c9c20f1e264f970d0a67cd21d0f343d30a))
- **erp:** otorgar accesos por modulo al invitar un usuario ([9083910](https://github.com/wariox3/bario/commit/9083910cfe3ef1378d43342e9ffacefff760e1a3))
- **erp:** paso del certificado digital en el asistente de facturación electrónica ([b40d5c3](https://github.com/wariox3/bario/commit/b40d5c31adb1b4fb748713fd72abe82f869bbc9b))
- **erp:** permisar los masters de los seis modulos restantes ([f55546c](https://github.com/wariox3/bario/commit/f55546cf8b0b9f11afcbbc5ffaa7b136deb3a95f))
- **erp:** picker visual de posicion inicial al aplicar programacion ([b08deae](https://github.com/wariox3/bario/commit/b08deae0863ed2b5911e24364a03594b7140d537))
- **erp:** podar los botones de las listas segun el permiso del master ([bb252de](https://github.com/wariox3/bario/commit/bb252de32d5c0ef76318992a374b9b8c14cbac8a))
- **erp:** poder ocultar la columna detalle de las líneas y apagarla en remisión ([7b92acd](https://github.com/wariox3/bario/commit/7b92acdcf897cbd4367c4c3f95bd1244f7316c3d))
- **erp:** quitar código del form de sede y alinear centro de costo ([c17a62d](https://github.com/wariox3/bario/commit/c17a62dbe3b78ce18fefb515783582d76ce904fd))
- **erp:** reemplazar el rol del contenedor por la bandera propietario ([c727031](https://github.com/wariox3/bario/commit/c7270313df856c315699e02573b2e65034debc89))
- **erp:** reordenar los menus del sidebar por modulo ([6016584](https://github.com/wariox3/bario/commit/60165849a958d3b14c2b6b97f4f632fda64d4543))
- **erp:** reorganizar campos del form de servicio en grid de 4 columnas ([db3b723](https://github.com/wariox3/bario/commit/db3b723a122319b196afae2874cb0d34fc4199cf))
- **erp:** resaltar dias en conflicto al crear programacion ([4e8a2ad](https://github.com/wariox3/bario/commit/4e8a2ad80880cabefaec58ccaaf7ab88ec27337d))
- **erp:** resaltar festivos del mes en el modal de aplicar programacion ([0f42eaa](https://github.com/wariox3/bario/commit/0f42eaab9d7cf16be19339e9e8937d15d8930180))
- **erp:** resaltar festivos en azul y sábados en gris en el modal de agregar contrato ([a5a7a7b](https://github.com/wariox3/bario/commit/a5a7a7b42c77ecea912589c6aa6e70d894941236))
- **erp:** resaltar festivos en el grid del detalle de programacion ([96ba2c8](https://github.com/wariox3/bario/commit/96ba2c8616e6c9524f70d1e9168c5eabf03897ca))
- **erp:** resaltar festivos/domingos en azul y sábados en gris en la programación ([46dc032](https://github.com/wariox3/bario/commit/46dc0322e7ed3bf4ab3c4b946285c6f19ad61c71))
- **erp:** resaltar por celda los errores de programación con el shape normalizado ([eda0881](https://github.com/wariox3/bario/commit/eda08811e9abc3ce498070a118835f8352692b94))
- **erp:** resaltar turnos inexistentes en el form de secuencia ([b0fc0c4](https://github.com/wariox3/bario/commit/b0fc0c41b80d7ba85830c43ee6337cb1538cc4a5))
- **erp:** selección con checkboxes y borrado masivo en el grid de programación ([f815378](https://github.com/wariox3/bario/commit/f815378804798508c3d4f559e34f6f07f9f54374))
- **erp:** seleccionar "este mes" por defecto en el inicio de turno ([c6a0778](https://github.com/wariox3/bario/commit/c6a07781f0cd6dc845ce95c3e320692394ab3bbf))
- **erp:** sugerir hoy y exigir fecha de vencimiento en lista de precios ([c9f1872](https://github.com/wariox3/bario/commit/c9f187229cd8eca33a88649672697147dec8e0f0))
- **erp:** tipar el detalle de programación, resumen de horas y columna combinada ([045e215](https://github.com/wariox3/bario/commit/045e215b85479789800f399984adb5c8c635ef0a))
- **erp:** todas las fichas de documento muestran sus badges de estado ([a2fe406](https://github.com/wariox3/bario/commit/a2fe40654869ce2e0f88f2061e546320b31b8e3d))
- **erp:** trazabilidad bidireccional de afectación en las fichas ([b099be1](https://github.com/wariox3/bario/commit/b099be19349549213500b694f2c6e050e3afd482))
- **erp:** ubicar correo a la derecha de barrio en el form de contacto ([8822ece](https://github.com/wariox3/bario/commit/8822ece44bee57ce4aa0ebd57e4e360e1eb806cd))
- **erp:** usar icono user-plus para agregar contrato al puesto en la programación ([eec2baf](https://github.com/wariox3/bario/commit/eec2baf4d363c9618bdd4e120c763f56197db6af))
- **erp:** usar las etiquetas del serializador completo en permisos asignados ([5e15f27](https://github.com/wariox3/bario/commit/5e15f2796d3d3701eae7d656bafbe6eb967e7b6a))
- **facturacion-electronica:** cierre del asistente, omitir en Venta y acceso desde Configuración ([9b0b96e](https://github.com/wariox3/bario/commit/9b0b96ec578ea8cfaefa95e68de9852b997de446))
- **facturacion-electronica:** el certificado digital se consulta y elimina en RedEDoc ([e6e8050](https://github.com/wariox3/bario/commit/e6e8050261c17d6974973b0a06c81bf8a1340357))
- **facturacion-electronica:** paso de habilitaciones con el software ante la DIAN ([4a32da2](https://github.com/wariox3/bario/commit/4a32da25cf8c172131fc1b880fa6591972028620))
- **facturacion-electronica:** paso RedEDoc para crear, actualizar o reasignar el emisor ([c183ce9](https://github.com/wariox3/bario/commit/c183ce9b884d15762f3ef1a016adcb1128090aba))
- **feature-base:** el detalle se abre solo con el ojo, no al hacer clic en la fila ([84cc0cb](https://github.com/wariox3/bario/commit/84cc0cb7471e4d16a46aad5531f085b4f9e181bc))
- **feature-base:** las columnas de lib-data-table pueden resaltar una celda según su fila ([227fd00](https://github.com/wariox3/bario/commit/227fd00a0c0c145ceb23921837d597c4bc0c2a56))
- **feature-base:** los ítems del dropdown de lib-data-toolbar se pueden deshabilitar ([f046dee](https://github.com/wariox3/bario/commit/f046dee71b056e99dcd24d2213b423361fa3f12c))
- **general:** rutear el egreso en el modulo general ([9a33f00](https://github.com/wariox3/bario/commit/9a33f0025a13b5be1880e9bd558f2fc013575fe2))
- **general:** rutear el pago y bajar el confirmdialog en los forms ([befde57](https://github.com/wariox3/bario/commit/befde57680014ba29f94af10b9eb86b1b94c57d8))
- **general:** rutear la factura de venta y la de compra en el modulo general ([ded3733](https://github.com/wariox3/bario/commit/ded3733f13f253798abe1d73f362fe1ffe5c056e))
- **humano:** agregar el documento de nomina ([b96dd3c](https://github.com/wariox3/bario/commit/b96dd3c44ee12c39bea4c05b8cc46695de88a5d8))
- **humano:** agregar el informe de nomina ([5f4f3b7](https://github.com/wariox3/bario/commit/5f4f3b77d9c4eba488a6e011f641c4254f003be4))
- **humano:** agregar el informe de nomina detallada ([75f5d6c](https://github.com/wariox3/bario/commit/75f5d6c7a2d2c0275fd453adf4ced27b9470f5b5))
- **humano:** agregar el informe de nomina electronica ([7de0379](https://github.com/wariox3/bario/commit/7de0379d0a0d5ed79bbff4be5bfc9f62b1ab5109))
- **humano:** agregar el nucleo de la liquidacion ([0ce0115](https://github.com/wariox3/bario/commit/0ce0115231d26b6339d5147ebbd5f4c88c8d4170))
- **humano:** agregar el nucleo de la nomina electronica ([5a469a4](https://github.com/wariox3/bario/commit/5a469a463fdca5df155527bb8b5b08f5105c2ff6))
- **humano:** agregar el nucleo de la programacion de nomina ([3b37d64](https://github.com/wariox3/bario/commit/3b37d640860e6512a256ddbcab2295a9e1759de5))
- **humano:** agregar el nucleo del aporte a seguridad social ([2e5a0da](https://github.com/wariox3/bario/commit/2e5a0da0f0c017a357e11a64d532208ccdecb747))
- **humano:** agregar el nucleo del aporte a seguridad social ([17b065f](https://github.com/wariox3/bario/commit/17b065f4fd194c7e91afadb70299d151928c7d35))
- **humano:** agregar la accion generar de la nomina electronica ([9d22db3](https://github.com/wariox3/bario/commit/9d22db3f7f54e242f0261e6a67439baab3193937))
- **humano:** agregar la ficha de la nomina electronica ([de88393](https://github.com/wariox3/bario/commit/de8839343a35bcec3fd8ab4fc68bceac66379a29))
- **humano:** agregar la ficha del aporte a seguridad social ([0ec7d90](https://github.com/wariox3/bario/commit/0ec7d90302466a7dde1ccafe8582f8c68920ebac))
- **humano:** agregar la terminacion de contrato ([9cc2ae2](https://github.com/wariox3/bario/commit/9cc2ae212e440bbb591e78d76911b98517405578))
- **humano:** agregar la UI de la liquidacion ([fbadbeb](https://github.com/wariox3/bario/commit/fbadbeba29b1d74f773635e249fb72e56b78945a))
- **humano:** agregar la UI de la programacion de nomina ([c14abe4](https://github.com/wariox3/bario/commit/c14abe41cc12625ea2074110d5fa9f4b63295808))
- **humano:** agregar la UI del aporte a seguridad social ([9924415](https://github.com/wariox3/bario/commit/9924415fabf0409ab1d8ce11d51ed4f0b0ee30b5))
- **humano:** agregar la utilidad de enviar nomina electronica ([ea3b289](https://github.com/wariox3/bario/commit/ea3b289cb8f9cfd3c788d07a53788c229cfc9aae))
- **humano:** ficha de contratos en el inicio del módulo ([36c7ba5](https://github.com/wariox3/bario/commit/36c7ba54dbcb305f0151435b5a4bc8cbc13a13c4))
- **inventario:** agregar el master de almacen ([3117bb0](https://github.com/wariox3/bario/commit/3117bb09dfdfd009d863c0ee403fbb8392caddb5))
- **inventario:** agregar entrada de almacen ([859f898](https://github.com/wariox3/bario/commit/859f898def46006a0b6cd9125596a8f6c892ced3))
- **inventario:** agregar informe de existencias ([46efd2c](https://github.com/wariox3/bario/commit/46efd2c153925c19ec4359f601eec6fd8ad2cf2b))
- **inventario:** agregar informe de existencias por almacen ([e7b0eca](https://github.com/wariox3/bario/commit/e7b0ecaf67ad00317f7bc532483c67bb339068cd))
- **inventario:** agregar informe de historial de movimientos ([af21897](https://github.com/wariox3/bario/commit/af21897c02bd0fa2b148455a00c09eedafd6b5d1))
- **inventario:** agregar informe de inventario valorizado ([7c128f1](https://github.com/wariox3/bario/commit/7c128f17da1148859ff8e90e5fdeca0c666b433a))
- **inventario:** agregar salida de almacen ([62af2a4](https://github.com/wariox3/bario/commit/62af2a416bee652e38a587730ee54eb13e19462e))
- **inventario:** agregar traslado entre almacenes ([b893268](https://github.com/wariox3/bario/commit/b893268334a7f4c8c5e04f65bc932c94e54dbc3f))
- **inventario:** los informes migran al punto único /inventario/informe/ ([ff399d2](https://github.com/wariox3/bario/commit/ff399d2e31919323236b6ee851504aadb608a53b))
- **inventario:** montar el master de almacen en el modulo ([3cf4e51](https://github.com/wariox3/bario/commit/3cf4e51d34335fa691802300e7f9b8cc320aee58))
- **inventario:** montar el master de items en el modulo ([89fb3aa](https://github.com/wariox3/bario/commit/89fb3aaeee6f5f1e5d141bfc5ad553ebb9ad5f8d))
- **programacion:** acotar días a la vigencia de la línea y enviarla a calcular-mes ([18f90f9](https://github.com/wariox3/bario/commit/18f90f96ddd1a46f9c3fb2bf79c57f5218a805f8))
- **programacion:** alternar generar/desgenerar y simular contra el afectado ([52e92f7](https://github.com/wariox3/bario/commit/52e92f7c201638ec31269a048cadb87c0659fd69))
- **programacion:** badge de vigencia en la banda del grid y rango sin año ([16a2c19](https://github.com/wariox3/bario/commit/16a2c19ed4437c6a550e159eb0a79ca205a9db8a))
- **programacion:** banner de errores al generar y detalles del prototipo ([6f89ad3](https://github.com/wariox3/bario/commit/6f89ad39bd517ad7514462bd42863359abf4b953))
- **programacion:** bloquear días fuera de vigencia en los modales de edición ([9fc0f87](https://github.com/wariox3/bario/commit/9fc0f87b308fe99a3dd40d9b747e5ff68b9d63ae))
- **programacion:** cablear generar y mostrar el error del backend al guardar ([5a00512](https://github.com/wariox3/bario/commit/5a00512cf5cc6fc4dfe3385e3ce5c198f2cba662))
- **programacion:** deshabilitar simular y generar con cambios sin guardar ([7255147](https://github.com/wariox3/bario/commit/7255147afb7a9238acc96a2717c852f3ae841d61))
- **programacion:** limpiar simulación y afinar la vista previa del prototipo ([ebbcbd9](https://github.com/wariox3/bario/commit/ebbcbd97689ba74706613505ddd859c28af6e4d6))
- **programacion:** marcar columnas de festivo en la vista previa del prototipo ([b2f6139](https://github.com/wariox3/bario/commit/b2f6139216925782e387650872d0a4c531d73efc))
- **programacion:** permitir cambiar el contrato de un prototipo guardado ([e70c556](https://github.com/wariox3/bario/commit/e70c55666e284938abb872ea896beff59db98863))
- **programacion:** pintar la vista previa del prototipo con el detalle simulado ([1066cdf](https://github.com/wariox3/bario/commit/1066cdf56ba4c22fd100069b268de416c873a996))
- **programacion:** prototipo por detalle afectado y ocultar acción sin él ([64c8f95](https://github.com/wariox3/bario/commit/64c8f95153d989aece6d66237934f06c58ec148a))
- **programacion:** pulir el modal de prototipo y su acceso en el menú ([4042dbe](https://github.com/wariox3/bario/commit/4042dbe9c3bed331eb279bc1d14958551cdfb148))
- **programacion:** selector de período para simular el prototipo ([05c702a](https://github.com/wariox3/bario/commit/05c702ae74eca86d02be1c845dda102d72e8ca48))
- **seguridad:** compartir la grilla de accesos entre los dos invitar ([d865b16](https://github.com/wariox3/bario/commit/d865b1684f21886875ca14c6a07033108d6fcceb))
- **styles:** compartir el botón estándar de PrimeNG entre erp y turnos ([a2132e6](https://github.com/wariox3/bario/commit/a2132e6f9d50ef9506d2bf8000618e090ccc34ce))
- **tesoreria:** agregar carcasa del documento saldo inicial ([9fd0c72](https://github.com/wariox3/bario/commit/9fd0c72d95a66422a8837400a8aa1ae201017073))
- **tesoreria:** agregar el egreso con cruce de cuentas por pagar ([7ead514](https://github.com/wariox3/bario/commit/7ead514ef8e8701b87fdeb60728d560faf6af157))
- **tesoreria:** agregar informe de cuentas por pagar ([d608d8a](https://github.com/wariox3/bario/commit/d608d8a6ac253c10d46b59282188ef95a2187cd7))
- **turnos:** agregar administrador de prototipos (lista + detalle) ([1b58e8c](https://github.com/wariox3/bario/commit/1b58e8cc656270ec7ba07b8f9b980d3fa9f721f8))
- **turnos:** conectar simular y proteger cambios del modal de prototipo ([b48442f](https://github.com/wariox3/bario/commit/b48442f612f124dce136a534c84bb267c0197119))
- **turnos:** extraer el módulo turno del erp a una app standalone ([5ebf15b](https://github.com/wariox3/bario/commit/5ebf15b70078440ca78409c61c9275913177f5ab))
- **turnos:** habilitar editar, invitar y eliminar contenedores ([fefd077](https://github.com/wariox3/bario/commit/fefd0772a94a2760a71489b37beb7efb6a11ffa1))
- **ui,feature-contenedores:** el celular del contenedor se arma con selector de indicativo ([71fe2f5](https://github.com/wariox3/bario/commit/71fe2f59c8e359c17282f24e3680691e79e0f53a))
- **ui:** barra de acciones pegajosa compartida en <lib-page-actions> ([07f7159](https://github.com/wariox3/bario/commit/07f7159a4d87ed23aef6f4260be7ffe0947370d2))
- **ui:** cuenta, pos, transporte y cliente usan el botón estándar compacto ([d5adf37](https://github.com/wariox3/bario/commit/d5adf37bdbcb8601b9171091cc8a622dba045200))
- **ui:** el api-select muestra buscador cuando el catálogo es largo ([27b26a7](https://github.com/wariox3/bario/commit/27b26a7675683c9e418c9856348b500fc2f9b83b))
- **ui:** el formulario dice qué campos obligatorios faltan ([feecfcf](https://github.com/wariox3/bario/commit/feecfcfe036e16a46e998671b41acbbed8a2cec7))
- **ui:** el selector de contrato muestra el id del contrato elegido ([f3fb851](https://github.com/wariox3/bario/commit/f3fb85146bd63eb0b9bf37de0d8c5170e4b6e897))
- **ui:** los botones pasan a la escala compacta del toolbar de los listados ([3630016](https://github.com/wariox3/bario/commit/36300169d36c2135b44e5153b27b74c096ed68ce))
- **ui:** los listados pierden la card envolvente y quedan en un solo recuadro ([0ad5db3](https://github.com/wariox3/bario/commit/0ad5db331ad3f8be5241b24b2bb651e17e5239fc))
- **ui:** los menús desplegables toman la escala del botón compacto ([389a155](https://github.com/wariox3/bario/commit/389a155110b5744c78ddc9e6c671f76f0d89510e))
- **venta:** adoptar plazo de pago del cliente en factura de venta ([bba4c45](https://github.com/wariox3/bario/commit/bba4c451d2f43d826a2cabc21c029b17b1fad376))
- **venta:** agregar cuenta de cobro ([fb0f8cc](https://github.com/wariox3/bario/commit/fb0f8ccc24b409aea769ba79e0f581873930a231))
- **venta:** agregar factura de venta recurrente ([b11a229](https://github.com/wariox3/bario/commit/b11a22988189e4ed8abb0a914fc54adec1b94801))
- **venta:** agregar factura POS ([c806986](https://github.com/wariox3/bario/commit/c806986cfe6b2172f1d77ebd2b57045eb90ef631))
- **venta:** agregar factura POS electronica ([688492d](https://github.com/wariox3/bario/commit/688492d12899f292520b02bf4c363af35cacae10))
- **venta:** agregar informe de ventas por item en venta y general ([0cf2867](https://github.com/wariox3/bario/commit/0cf2867b4cef9762bf45190d0d8084242c3c1b1e))
- **venta:** agregar nota credito de venta ([3c39aa4](https://github.com/wariox3/bario/commit/3c39aa4408f18bb1fb41ae3d6622f3c1cceb16e0))
- **venta:** agregar nota debito de venta ([92492ba](https://github.com/wariox3/bario/commit/92492bab15691c270b95db02f56ee4a1ee0291f8))
- **venta:** agregar pedido de cliente ([e901d90](https://github.com/wariox3/bario/commit/e901d908ec6de61fd9563d55c5633852cb226a6f))
- **venta:** agregar remision ([5063d92](https://github.com/wariox3/bario/commit/5063d92879a21b587be052233aa3174be460f879))
- **venta:** agregar tab "Mas informacion" al form POS ([f1f8842](https://github.com/wariox3/bario/commit/f1f884270c4ce33c9200f7d6a69afffdb7a3bc5b))
- **venta:** agregar utilidad enviar factura electronica ([a79a6e6](https://github.com/wariox3/bario/commit/a79a6e667474c22ba353c6f7b57586c66240317b))
- **venta:** badges de estado del documento en la ficha de detalle ([e4034de](https://github.com/wariox3/bario/commit/e4034deaaa67754624f92a9ca66f52b37a0dac0a))
- **venta:** bloquear la cobertura de las lineas con horas programadas ([6ab1d78](https://github.com/wariox3/bario/commit/6ab1d784d45a6c8e858720abc6c2c181f0e5c33f))
- **venta:** cablear informe cuentas por cobrar en el modulo venta ([5807238](https://github.com/wariox3/bario/commit/58072384060ea3368c889e7e129468dff77e0930))
- **venta:** las notas de venta eligen su factura de referencia con búsqueda ([928e135](https://github.com/wariox3/bario/commit/928e135aad83b52071021667ef7abf4932ffa748))

### Bug Fixes

- **app-switcher:** conservar el contenedor activo al cambiar de app ([7682499](https://github.com/wariox3/bario/commit/76824992d55e101df0f7dfe73bf3ffdaf7452bcb))
- **asistente-electronico:** el check de cada paso sale del backend y no se pierde al recargar ([289a67e](https://github.com/wariox3/bario/commit/289a67e0f26eda897fcb66eb6df21f707ce8d90f))
- **ci:** el deploy deja de saltarse en silencio cuando algo se rompe ([ff106e8](https://github.com/wariox3/bario/commit/ff106e848827d98115299b3dbb90c2558ae4712b))
- **compra:** correos sin orden por columna ([0e5685c](https://github.com/wariox3/bario/commit/0e5685c89249bedcf8d759334e13a377c7b32024))
- **contabilidad:** los datepicker del panel de informes declaran fluid ([e2b1877](https://github.com/wariox3/bario/commit/e2b1877fe4fb5175c9da65c673a62d8f001b66e7))
- **contabilidad:** normalizar los endpoints a guion ([3a05c3b](https://github.com/wariox3/bario/commit/3a05c3b9ff328cadc613b57d512dba5b6a07bfa3))
- **contabilidad:** usar centro de costo en vez de inventar un grupo ([738891e](https://github.com/wariox3/bario/commit/738891e31f8062e40c1935fa5037759200192144))
- **contabilidad:** usar el toolbar estandar en la conciliacion ([587edca](https://github.com/wariox3/bario/commit/587edca7a5330861e682ce2721e5ce7d577f22e9))
- **contacto:** mostrar nombre del asesor en el selector ([eead1c0](https://github.com/wariox3/bario/commit/eead1c06c7efb8fa5d4386317d8cccb7aa1bd3e5))
- **contenedores:** ocultar el menú de acciones sin colapsar la fila ([7ef2dcf](https://github.com/wariox3/bario/commit/7ef2dcf1e999431bd678c8967f9fb5fc53c79664))
- **core:** buscar usuarios entiende la respuesta paginada ([3b13d97](https://github.com/wariox3/bario/commit/3b13d97d446a8e379282f09d2417973e5061b027))
- **core:** la lista de contenedores y la ficha son dos serializers distintos ([595c03e](https://github.com/wariox3/bario/commit/595c03ea40bbd8322e4635ca56bee528a2b581fd))
- **core:** las retenciones restan del total en vez de sumar ([59f090f](https://github.com/wariox3/bario/commit/59f090f5238ae16159abb58c7418e239e1c008f6))
- **core:** los cálculos de documentos redondean a centavos, no a pesos ([c505641](https://github.com/wariox3/bario/commit/c5056414336dd46ee764008eca7ee2fae4fd7ae5))
- **core:** marcar el tenant al matchear, no al activar ([1b1e7b5](https://github.com/wariox3/bario/commit/1b1e7b5f6dd2c5342ca8fc6556a9f18875abfaa8))
- **core:** resolver el tenant al matchear para que las flags lleguen a tiempo ([f7adb0f](https://github.com/wariox3/bario/commit/f7adb0f9622eb48cd9a0326e68737188ba47ab54))
- **cuenta:** el sidebar deja de scrollear con la página ([e0b909b](https://github.com/wariox3/bario/commit/e0b909b5dfbaec97570db74a9ac25bd8a23a2daf))
- **documentos:** mostrar el mensaje real del 400 al aprobar/desaprobar ([2e7c406](https://github.com/wariox3/bario/commit/2e7c40651dd933cfe498ffad6f24a4251b096ace))
- **erp,core:** la nota débito de venta deja de ofrecer pagos ([4048bd2](https://github.com/wariox3/bario/commit/4048bd2c0efbf833fdcb78b4b8a16331d886a1e2))
- **erp,turnos:** la ficha mantiene la fila aunque el dato venga vacío ([b9ca3d0](https://github.com/wariox3/bario/commit/b9ca3d0ed8ce77447bc5cc43e80ada5c1ff7ed46))
- **erp:** al fallar el borrado de un documento se muestra el motivo del backend ([609c35c](https://github.com/wariox3/bario/commit/609c35cfab79e3d4d75214c1f5cbb2d1f9335a60))
- **erp:** alinear afectación con el backend (REF como origen y rename de campo) ([9fc6804](https://github.com/wariox3/bario/commit/9fc68047ef2f6859bac06a17cc20f814f32e791b))
- **erp:** alinear el informe pendiente por facturar con el response real ([e3d4100](https://github.com/wariox3/bario/commit/e3d410018af49595e9f2fc2e2c7686f3ad761732))
- **erp:** alinear los nombres del sidebar con los del legacy ([262ba28](https://github.com/wariox3/bario/commit/262ba2815a6ce3aa80d601ce3ae79bf06763873f))
- **erp:** aprobar documento via POST endpoint/aprobar con body id ([4142f54](https://github.com/wariox3/bario/commit/4142f543b5df7b64d9021c31d296d5ad72cb1a5c))
- **erp:** avisar de cambios sin guardar también cuando se editó el encabezado ([f808af9](https://github.com/wariox3/bario/commit/f808af9519d2b60750f6ef7b99e12d37e0ee577e))
- **erp:** cargar activos de la depreciación se ajusta al endpoint real ([c2bfb2f](https://github.com/wariox3/bario/commit/c2bfb2f30d7ec4a986a2447117ec009239d9b553))
- **erp:** declarar aparte las apps del filtro de permisos ([6e8dcc2](https://github.com/wariox3/bario/commit/6e8dcc2a59b374e38e567e513890c61736b8ae66))
- **erp:** diferenciar botones del confirm de aprobar ([e5dcdce](https://github.com/wariox3/bario/commit/e5dcdcec09c28bf6b0689d879a27b8490ed245c7))
- **erp:** el adicional lee los campos con el nombre que manda el backend ([2c8f818](https://github.com/wariox3/bario/commit/2c8f818fa2d4a170372af09ec4b020de6eed90b3))
- **erp:** el ajuste de un renglón carga sus valores reales y guarda por PATCH ([ef3c73d](https://github.com/wariox3/bario/commit/ef3c73d7b3890a2fcc1f028c9df782a95edeb0b1))
- **erp:** el aporte llama a los endpoints que publica el backend ([609dd47](https://github.com/wariox3/bario/commit/609dd47297788ec69947709eb00b3ce723eb55b7))
- **erp:** el asesor del contacto vuelve a mostrarse ([d4c86d0](https://github.com/wariox3/bario/commit/d4c86d0c28764cdcc30eac7486871fa6a8b07706))
- **erp:** el autocomplete de empleado recarga la lista al enfocar y al limpiar ([bad8309](https://github.com/wariox3/bario/commit/bad83092b84967f64268609bb92989c1c518de7b))
- **erp:** el centro de costo del contrato se guarda y se muestra ([fdd0963](https://github.com/wariox3/bario/commit/fdd0963f7e154a44ea312b174b82f09bedf0b0a8))
- **erp:** el descuento de una línea comercial se guarda y recalcula ([3efc408](https://github.com/wariox3/bario/commit/3efc408c90985727dc8b43ec4aff0ccedd4c34c9))
- **erp:** el diálogo de invitar leía el nombre del contenedor por el alias viejo ([a059bec](https://github.com/wariox3/bario/commit/a059bec5fd3510686d7551bc4b7eb2c06e36ffb9))
- **erp:** el front deja de tirar la identificación del empleado ([5f2f021](https://github.com/wariox3/bario/commit/5f2f0214fe38856fab455e48a149d94837f76e17))
- **erp:** el grupo de acciones de los workspaces y del contrato va a la derecha ([51216a2](https://github.com/wariox3/bario/commit/51216a23afa324135c6dc62ffac3cc542ac06bc5))
- **erp:** el import de adicionales de una programación los manda no permanentes ([6e2bbd3](https://github.com/wariox3/bario/commit/6e2bbd32ef1fee5be13e19d13238cf08d707814f))
- **erp:** el informe de existencia por almacén pinta el ítem y el almacén ([e342ca9](https://github.com/wariox3/bario/commit/e342ca934d9486758e98c1c33b5d50b0288f6d27))
- **erp:** el listado de grupos sale ordenado por id ([641c016](https://github.com/wariox3/bario/commit/641c016b5adb8456a7afe0f29f4418bf389c4930))
- **erp:** el movimiento de inventario guarda aunque el costo venga del ítem ([c0c34c9](https://github.com/wariox3/bario/commit/c0c34c91f3a0d9b22cbae42fc7ce3b17df355ed7))
- **erp:** el riesgo del contrato se llama clase de riesgo laboral ([5513579](https://github.com/wariox3/bario/commit/551357937d506c7713f86a5dae47dffc6d275400))
- **erp:** el salario del contrato tiene que ser mayor que cero ([454508a](https://github.com/wariox3/bario/commit/454508ae8002a69cf71cc07cdb3d7fd3d75310c8))
- **erp:** el selector de concepto de un adicional solo ofrece conceptos de adicional ([1940106](https://github.com/wariox3/bario/commit/1940106f69b1d924cbe4281320bae8332c656a1d))
- **erp:** el selector de contrato de un crédito muestra la cédula al editar ([9e5ac20](https://github.com/wariox3/bario/commit/9e5ac201f075702a4c50a9bb05673bf30e042d22))
- **erp:** el sidebar abre el acordeón del destino al navegar dentro del módulo ([61ad094](https://github.com/wariox3/bario/commit/61ad0945b1237b0fa5ecb264162789dff4b379c7))
- **erp:** el tipo de cotizante sigue al tipo de contrato en el formulario de contrato ([1410aa7](https://github.com/wariox3/bario/commit/1410aa7c65e834475f58c821e5b419e32e45d880))
- **erp:** el traslado de movimientos habla el contrato real del backend ([2899c93](https://github.com/wariox3/bario/commit/2899c939d575e856a57ec5fbb459428083d44cac))
- **erp:** el valor de un adicional no acepta negativos ([8e2e887](https://github.com/wariox3/bario/commit/8e2e887c9c9399aa0769d8840fcea539e5a99b76))
- **erp:** el valor de un adicional tiene que ser mayor que cero ([7ae45e1](https://github.com/wariox3/bario/commit/7ae45e16ce8d658335084c6d6153603695585730))
- **erp:** exigir el plazo de pago del proveedor en el contacto ([0febc2d](https://github.com/wariox3/bario/commit/0febc2d21dfebb0170000eb2dedea1772336c9a1))
- **erp:** generar recurrentes pega al endpoint de generación que sí existe ([24cdbea](https://github.com/wariox3/bario/commit/24cdbea000a88485f8f69289cb32b819d0fab0a9))
- **erp:** guardar un documento con errores lleva al campo y salir de un alta pregunta ([8113f2c](https://github.com/wariox3/bario/commit/8113f2c3d37fcbd072d22fffc71dca8bc7d0e73c))
- **erp:** igualar el color de HD/HN/C/A al header del grid de programación ([424fb03](https://github.com/wariox3/bario/commit/424fb03e2c012921407347981da44d0411ce0bcf))
- **erp:** importar desde documento trae solo aprobados y la factura solo remisiones ([0c1c772](https://github.com/wariox3/bario/commit/0c1c772114de0434082aa5f77a1005233afaf5f7))
- **erp:** imprimir documento via POST endpoint/imprimir con id en filtros ([f3d816c](https://github.com/wariox3/bario/commit/f3d816c6a689eaf3ed5ae2f976bfa541d62675fd))
- **erp:** la cabecera del aporte se refresca al cargar o quitar contratos ([54af250](https://github.com/wariox3/bario/commit/54af250ec332d5eb1269027b34b55bec6c0f7104))
- **erp:** la columna de contacto de cuentas por pagar y cobrar leía un campo inexistente ([cfb4a6c](https://github.com/wariox3/bario/commit/cfb4a6cc9eeb95be3432bc4caf93d374fc5c1d71))
- **erp:** la configuración de empresa lee y guarda contra el schema real ([c1947e3](https://github.com/wariox3/bario/commit/c1947e382a77d780ab93dd8ae2925aa222145005))
- **erp:** la confirmación del alta de emisor ignora Escape mientras procesa ([90d4d0e](https://github.com/wariox3/bario/commit/90d4d0e7cdefb4eb92d7a52f0968e93703c09a1b))
- **erp:** la duración del activo dice que va en meses ([9e77454](https://github.com/wariox3/bario/commit/9e774545f948d137d66131c0bb3b4701c511baf3))
- **erp:** la exportación de los informes de documento es `excel/`, no `exportar/` ([37e7b61](https://github.com/wariox3/bario/commit/37e7b6127f8f753246fa494ce2b5fa0cbbd78813))
- **erp:** la ficha del adicional deja de mostrar horas y permanente ([bc8db5d](https://github.com/wariox3/bario/commit/bc8db5dbcfc7166d820542cc1c47b81b0dc59e59))
- **erp:** la línea de depreciación muestra sus días y lee el valor de precio ([c2e1dd6](https://github.com/wariox3/bario/commit/c2e1dd6eacf7df1689fcf5103331e5622c1ed670))
- **erp:** la línea de un documento de compra carga los impuestos del ítem ([9df8c71](https://github.com/wariox3/bario/commit/9df8c71d6841c2eef7968be1361727a06eeacd90))
- **erp:** la línea de un documento de compra vale el costo del ítem ([c7422ca](https://github.com/wariox3/bario/commit/c7422cab964d309aa55cdf923932d5a0031d26c2))
- **erp:** la liquidación llama a los endpoints que publica el backend ([1320919](https://github.com/wariox3/bario/commit/1320919af6ac112399fff9bdacc4397e203ced9e))
- **erp:** la nota del contrato se escribe y se ve ([32ca395](https://github.com/wariox3/bario/commit/32ca395619c975e76bd3ae2c5cd1ac9ecbefc8b3))
- **erp:** la programación exporta y busca nóminas acotadas a ella ([9fbbb41](https://github.com/wariox3/bario/commit/9fbbb411e6fed8a1da58104bf3d50714a88100a1))
- **erp:** la programación llama a los endpoints que publica el backend ([9df0d77](https://github.com/wariox3/bario/commit/9df0d77a45b7bf580b0123d3e3401fcec4d18658))
- **erp:** la programación valida su periodo contra el grupo y carga bien al editar ([2259a58](https://github.com/wariox3/bario/commit/2259a5863d997d4c9a69409ac188def8238e403a))
- **erp:** las acciones de las fichas van en un solo grupo junto a Utilidades ([8d3e082](https://github.com/wariox3/bario/commit/8d3e082185cc2725ac14ba09c6b97704c6f1a3c3))
- **erp:** las inconsistencias del periodo usan el endpoint nuevo ([b0a87d2](https://github.com/wariox3/bario/commit/b0a87d2d8aac039bcb5e209b4b58bda6dda4d16c))
- **erp:** los campos de contacto y de movimiento usan los alias del serializer ([1d397e8](https://github.com/wariox3/bario/commit/1d397e857cbb2fa82949b81f142883d309ff60ef))
- **erp:** los contratos del aporte leen al empleado con los campos nuevos ([7a0d7eb](https://github.com/wariox3/bario/commit/7a0d7eb00d802afda43ea77e0ff68fcb07dd7986))
- **erp:** los filtros por relación van con \_id ([c822224](https://github.com/wariox3/bario/commit/c822224b7951af47fa0742462cd62454a585ce35))
- **erp:** los informes de contabilidad y nómina dejan de ofrecer ordenar por columna ([b5234a8](https://github.com/wariox3/bario/commit/b5234a8a6d930c7121cfb1d25c37148ab42ebf49))
- **erp:** los ítems de una lista de precios vuelven a cargar ([04b3ab5](https://github.com/wariox3/bario/commit/04b3ab53138b25ed8cfe6cfc60ba56e48ee658c4))
- **erp:** los listados de aporte y programación no ofrecen ordenar columnas ([448f495](https://github.com/wariox3/bario/commit/448f495cee643710dd288195ea9390116b724002))
- **erp:** los pagos no se registran dos veces y muestran el motivo del backend ([fec0769](https://github.com/wariox3/bario/commit/fec0769039c5ad0b5382d9c47e0522f1bd4ae8c9))
- **erp:** los renglones de la programación muestran empleado, contrato e identificación ([dfb12c8](https://github.com/wariox3/bario/commit/dfb12c8cbbcb50b5295eea013cf1e5e5e3757745))
- **erp:** marcar item simple activo en el sidebar del workspace ([e8ef9a9](https://github.com/wariox3/bario/commit/e8ef9a91f0da0ede8cbf62daafefa7798a10e9c4))
- **erp:** mostrar acción editar antes que ver en el listado de documentos ([a4b9714](https://github.com/wariox3/bario/commit/a4b9714d0671678f034a166361ed3dd82a20a7e6))
- **erp:** mostrar el detail del backend en errores de programación sin errores[] ([12b76ed](https://github.com/wariox3/bario/commit/12b76ed23b49f4e6302c04eab0706647815fec1f))
- **erp:** mostrar el valor de un app-api-select deshabilitado ([faaf869](https://github.com/wariox3/bario/commit/faaf8692471c85e09311b26981b387a79532e58b))
- **erp:** mostrar errores del back en inputs de activo ([cf33508](https://github.com/wariox3/bario/commit/cf33508cc5b65130115b24b7c8c028140afbdfe1))
- **erp:** mostrar errores del back en inputs de humano ([04af4be](https://github.com/wariox3/bario/commit/04af4bef0f59fdc778a1d587da4d85e271f6d5f9))
- **erp:** mostrar errores del back en inputs de item y resolucion ([d808c04](https://github.com/wariox3/bario/commit/d808c04104236c57bd50b852c976b73e38151cf8))
- **erp:** mostrar errores del back en inputs de texto de puesto ([f1c31a8](https://github.com/wariox3/bario/commit/f1c31a8512315746fe2e414e6e1574e3876c0b45))
- **erp:** mostrar errores del back en turno-form y permitir turno sin jornada ([3d16e15](https://github.com/wariox3/bario/commit/3d16e15a441057e8813d452f4806a717078aaa59))
- **erp:** mostrar la identificación del contacto al editar un documento ([9cf66c7](https://github.com/wariox3/bario/commit/9cf66c7a4a8f6a81484a78b73072633baad8cff7))
- **erp:** mostrar plazo, metodo de pago y sede en el detail de factura venta ([2950ce5](https://github.com/wariox3/bario/commit/2950ce548816613c8a3247d11be90d1db156246d))
- **erp:** no autoseleccionar la primera cuenta de venta en el form de ítem ([ad69a4a](https://github.com/wariox3/bario/commit/ad69a4a81282905729f5b4010ccb340130ee1b12))
- **erp:** no mostrar el DV en el documento de una persona natural ([b4637e5](https://github.com/wariox3/bario/commit/b4637e55777b0a2afbec0da270bce78f22fe4bdf))
- **erp:** proyectar la tabla de usuarios al slot del list-shell ([c18e010](https://github.com/wariox3/bario/commit/c18e010775565243884d0e13c410936efa8875e1))
- **erp:** quitar el selector de tamano de pagina del picker de permisos ([d71345e](https://github.com/wariox3/bario/commit/d71345eeee940b3e45bb94babd1b9f19d641b898))
- **erp:** recargar lista completa al vaciar el autocomplete de api ([291543a](https://github.com/wariox3/bario/commit/291543a4988866d807a482ddf6a4277cb5bad176))
- **erp:** renombrar exige_grupo a exige_centro_costo en la cuenta contable ([383d5f6](https://github.com/wariox3/bario/commit/383d5f623690122cad44d42a86804088044e875d))
- **erp:** reordenar los acordeones del sidebar de contabilidad ([cb248f9](https://github.com/wariox3/bario/commit/cb248f90669a166a208c26bd5948aaef1357c8a3))
- **erp:** reordenar los items de venta/informes y cartera/administración ([1a97362](https://github.com/wariox3/bario/commit/1a97362b86b4deeab7b8cbb15198d47fcf549e3f))
- **erp:** sede, almacén y resolución dejan de expulsarte de su módulo ([776d7dd](https://github.com/wariox3/bario/commit/776d7dd7ed3cbdeb6124bb078e72b5bf1aaf67f6))
- **erp:** seguridad social del contrato sigue el orden del ERP anterior ([edd87a8](https://github.com/wariox3/bario/commit/edd87a8571d675729867b2781d3d416bf01b4329))
- **erp:** singular de los contadores de días del certificado ([f9113ee](https://github.com/wariox3/bario/commit/f9113eefb9b10f3b996c42f3ceb06e2b1f66f1b2))
- **erp:** tolerar fila opcional en errores de importacion ([59c6ebd](https://github.com/wariox3/bario/commit/59c6ebdc0dfb314855e56d4795a95acdb7950bdd))
- **erp:** una retención cargada en edición vuelve a restar ([ef47c21](https://github.com/wariox3/bario/commit/ef47c218856c264d8a3646c08b6f6a449e600084))
- **erp:** validar uso del item pega contra el endpoint real ([483589d](https://github.com/wariox3/bario/commit/483589d32b8795526e45ec40083c80e996f80556))
- **erp:** volver y editar de los workspaces de nómina llevan su ícono ([0984bc8](https://github.com/wariox3/bario/commit/0984bc8c4e17ef2001ef7b64b2c6df9058c21e12))
- **facturacion-electronica:** una sola fuente para el emisor y errores en pantalla ([dd6eee7](https://github.com/wariox3/bario/commit/dd6eee7d08c992ab6b2752a64e618c6ec42b9fd0))
- **feature-base:** el header de lib-data-table ya no crece en el estado vacío ([a16b669](https://github.com/wariox3/bario/commit/a16b669ad14c8f0e509d2b41e4b160e67e41c197))
- **humano:** alinear el desplegable del workspace al estandar ([bcacdaa](https://github.com/wariox3/bario/commit/bcacdaadccbd4411284f755ee6beb8bf5853e147))
- **humano:** el contrato lee y guarda el centro de costo como centro_costo ([ab1c907](https://github.com/wariox3/bario/commit/ab1c907fa74a87c38beac834c15c2b7cd0b17ef9))
- **humano:** el modal de nóminas del aporte pasa el lint de plantillas ([df40bc4](https://github.com/wariox3/bario/commit/df40bc4caf64f5fba5da71decb7310e8a00182f7))
- **humano:** enviar empleado=true en minúscula al buscar empleados ([86964f7](https://github.com/wariox3/bario/commit/86964f7d0b9370b3bab8c5f6deb3a9825e43ed4d))
- **humano:** la fecha hasta del contrato ya no queda antes de la fecha desde ([5c3c3ba](https://github.com/wariox3/bario/commit/5c3c3ba1530d043a3db1fe3b685d7f9384bff285))
- **informes:** corregir id de informe de cuentas por cobrar y pagar ([98d12e0](https://github.com/wariox3/bario/commit/98d12e06d8d9df3ecc9d1c72d69bba862c06407f))
- **layout:** marcar activo solo el informe/proceso actual en el sidebar ([fdcda7e](https://github.com/wariox3/bario/commit/fdcda7e30d672dab9d56f91d8c8eee86b185aa7c))
- **programacion:** limpiar simulacion sin body y tipar { eliminados } ([66d76b0](https://github.com/wariox3/bario/commit/66d76b04b98e74ff6d01dddffe613925124bf248))
- **programacion:** simular, limpiar y generar corren contra documento_detalle_id ([82bfe28](https://github.com/wariox3/bario/commit/82bfe280132654344b27e5f092b970e8eddfd84f))
- **styles,erp:** los menús y diálogos dejan de cobrar el gap del contenedor ([0221bdf](https://github.com/wariox3/bario/commit/0221bdfa90e532d04dea649715cd737712e4d331))
- **styles,erp:** los overlays dejan de ocupar lugar en el flujo ([915f0cc](https://github.com/wariox3/bario/commit/915f0cc8d2fb90a2259b819173238804e40271cb))
- **styles:** el diálogo de confirmación parte el texto en vez de estirarse ([116af4f](https://github.com/wariox3/bario/commit/116af4fdde0ba8a5c1bbe80b8a196d4790fa5525))
- **styles:** el toast recupera su ancho y su esquina ([4103e6f](https://github.com/wariox3/bario/commit/4103e6f52e8adbea76c6306af30d44734eb6e546))
- **turnos:** landingUrl de producción apunta a reddoc2.co ([10e6af3](https://github.com/wariox3/bario/commit/10e6af3d1893f4a6f5b88d68aba4fdcb99f10454))
- **ui,erp,contenedores:** cancelan la búsqueda en vuelo los autocompletes de teclear ([5dff205](https://github.com/wariox3/bario/commit/5dff20587b054bc13296c5108e701aef83dc2245))
- **ui,erp:** contacto-select y cuenta-select acogen el arreglo de los autocompletes ([5a02af3](https://github.com/wariox3/bario/commit/5a02af3a35f6b190fbabdb5fe9a3141eb3facf85))
- **ui,erp:** los autocompletes hermanos recargan la lista al enfocar y al limpiar ([d751f62](https://github.com/wariox3/bario/commit/d751f62fb2bcc75bc5c489199d935548d1aebc12))
- **ui,erp:** los autocompletes limpian el control cuando forceSelection descarta el texto ([71c029a](https://github.com/wariox3/bario/commit/71c029acc1728402e3aefdb6eb277048ab648b92))
- **ui:** el autocomplete de ciudad se comporta como los demás ([d696743](https://github.com/wariox3/bario/commit/d6967432f3823697ca15b2752661e93bcccd0e01))
- **ui:** el error de campo vacío deja de cobrar su gap ([b6d55b4](https://github.com/wariox3/bario/commit/b6d55b436b8214bf0f880c911744573f0968bdc2))
- **ui:** lib-api-select pide el catálogo aunque esté deshabilitado con valor ([b0481fb](https://github.com/wariox3/bario/commit/b0481fb7fa77707854039bf1f9d60dc1ed0ab931))
- **ui:** lib-api-select reacciona a la precarga tardía y cancela consultas viejas ([74aeb39](https://github.com/wariox3/bario/commit/74aeb39ff5c7f8c2439e87f87609980369d57cb7))
- **venta:** quitar importar desde documento en factura recurrente ([41dff8a](https://github.com/wariox3/bario/commit/41dff8af4d143d28f217aabcbd0e7d49a64071a2))

### Performance

- **erp:** optimistic update en periodos sin recargar la lista completa ([caa621e](https://github.com/wariox3/bario/commit/caa621ea1389d5bb707817931f56ac28bf75ea8c))

### Refactoring

- **compra:** quitar asesor y almacén de factura de compra recurrente ([45a5f02](https://github.com/wariox3/bario/commit/45a5f020b8821672c77e0ba7b282b73ee156f7f5))
- **contabilidad:** extraer las piezas compartidas de los informes ([3211e91](https://github.com/wariox3/bario/commit/3211e9147bc772dabfac6244c840b84505427249))
- **contabilidad:** la consulta de movimientos pasa a la sección de informes ([bdf62ec](https://github.com/wariox3/bario/commit/bdf62ecd8d6fe1ceefb8645e216d138892b3b084))
- **contenedores:** extraer la lista a @reddoc/feature-contenedores ([478e772](https://github.com/wariox3/bario/commit/478e772d3357e92708b8dc9b0e8d3fe5b7a2ad9a))
- **core,erp,turnos,cuenta:** el formato de fecha sale de una sola fuente ([4f98b28](https://github.com/wariox3/bario/commit/4f98b28e6401c673d7280cdcec53d82ae82354da))
- **core:** centralizar la resolucion de claves i18n en I18nService ([6dc1b7c](https://github.com/wariox3/bario/commit/6dc1b7c9f786e9cdc44d6539fbf8995309c8e2ce))
- **core:** compartir el enmascarado y declarar el contrato del desafío MFA ([acffa45](https://github.com/wariox3/bario/commit/acffa458ac223be69e8606be65fa5d94985e3d3c))
- **core:** el config de un documento deja de prometer importación ([c3f0d8f](https://github.com/wariox3/bario/commit/c3f0d8f7b7dbb988ee1aaf4b6c20ac42667e0bb1))
- **core:** usar PaginatedResponse compartido y limpiar comentarios ([7cbf702](https://github.com/wariox3/bario/commit/7cbf7021324f62a656761de6e6e5a390bb0c27e2))
- **documentos:** extraer el autocálculo de vencimiento por plazo de pago ([74ebeac](https://github.com/wariox3/bario/commit/74ebeac789e9fb45692ddc0b0e525dcfe4d1db1a))
- **documentos:** extraer seccion de pagos a building block compartido ([e92a0d0](https://github.com/wariox3/bario/commit/e92a0d0ec67d7258b7de9e642112952f6c2b13c4))
- **erp:** actualizar modelo de programacion con el shape real del backend ([38e88d5](https://github.com/wariox3/bario/commit/38e88d5bca909cd6b8d85604361012c4b8733f0f))
- **erp:** asesor, cuenta de banco y resolución siguen la convención ([8ad3c56](https://github.com/wariox3/bario/commit/8ad3c56e7c0b1e3fc5a745c3d6b3ae4c15894051))
- **erp:** barra de acciones pegajosa en inventario, cartera y tesorería ([005fbe5](https://github.com/wariox3/bario/commit/005fbe5d1c4aee4a9a8d26e880ba140fc8b2f67d))
- **erp:** barra de acciones pegajosa en los formularios de compra ([f166da0](https://github.com/wariox3/bario/commit/f166da021c8f3d168c51d08f1ff4a2c8ee91d172))
- **erp:** barra de acciones pegajosa en los formularios de contabilidad ([c2d79e8](https://github.com/wariox3/bario/commit/c2d79e8b89d44425d02d25915a08620feddd3f6f))
- **erp:** barra de acciones pegajosa en los formularios de general ([2f5742e](https://github.com/wariox3/bario/commit/2f5742ed04310b095ee09bd96a30a3a631e9fd28))
- **erp:** barra de acciones pegajosa en los formularios de humano ([a92cc20](https://github.com/wariox3/bario/commit/a92cc2019c571a3187a5d67bb9aa0ee9f86c0fd5))
- **erp:** barra de acciones pegajosa en los formularios de venta ([14bd886](https://github.com/wariox3/bario/commit/14bd886adfcf14091c0fe655442327700c28d237))
- **erp:** centralizar endpoints seleccionar de catálogos en constantes ([a328046](https://github.com/wariox3/bario/commit/a328046a97f7d5cc3488c5406175e090266140d6))
- **erp:** cinco fichas más siguen la convención de detalle ([902616a](https://github.com/wariox3/bario/commit/902616add0ffa6d56dad946c61f4d0e6fb4366f7))
- **erp:** compactar el detalle de contacto en una sola card ([613add6](https://github.com/wariox3/bario/commit/613add626f8138b25da057b547a1bc98ba4f3ae1))
- **erp:** cuentas por pagar y por cobrar filtran solo por id, número y contacto ([56217f3](https://github.com/wariox3/bario/commit/56217f3a3ed0721233fb41cae1764da9740c7cb6))
- **erp:** declarar activeMatch del sidebar en vez de inferir el sufijo list ([a892919](https://github.com/wariox3/bario/commit/a892919324ec4d256d7fd069130bdae80be7a6d1))
- **erp:** dropzone y tarjeta de archivo compartidas ([22f0b17](https://github.com/wariox3/bario/commit/22f0b178e4534fc01def4942f5bce9bb9af02145))
- **erp:** el correo del empleado va a la par del barrio ([b3c2b0a](https://github.com/wariox3/bario/commit/b3c2b0abbcf7c6a00eef346ce6cb6005b5126d58))
- **erp:** el estado del diálogo de importar se declara una sola vez ([eb53c8c](https://github.com/wariox3/bario/commit/eb53c8c844c7a1b18398cb8c92face165b7ad845))
- **erp:** el formulario del ítem encabeza con el nombre ([d668514](https://github.com/wariox3/bario/commit/d6685141d7c7dbf4ecaa691a80fd35b7a626ee5c))
- **erp:** el hint del vencimiento solo habla cuando hay desvío ([f35aea2](https://github.com/wariox3/bario/commit/f35aea2f76ea20bba31981454e7d76d1b530e6bb))
- **erp:** el master de grupo pasa a llamarse grupo de nómina ([2336028](https://github.com/wariox3/bario/commit/2336028cc7cc0aba7b860293ade3065043c9b315))
- **erp:** el menú del ítem vuelve a tener solo Imágenes ([ac04233](https://github.com/wariox3/bario/commit/ac042330389b36ab47afbc1b26df43517d66c40d))
- **erp:** extraer el picker de secuencia del modal de programación a un hijo ([ee59568](https://github.com/wariox3/bario/commit/ee595683e383bcaa82eabdff571032b00acb8484))
- **erp:** extraer la lógica de período del modal de programación a un store ([14b359e](https://github.com/wariox3/bario/commit/14b359e8ea2dd6c6f2e236c72188c49019fe3d28))
- **erp:** fuera los DatePipe que quedaron sin uso ([9731fa0](https://github.com/wariox3/bario/commit/9731fa0a0faebe4e5bbce4187912389bc09d80f0))
- **erp:** la botonera de la ficha resuelve aprobar, desaprobar, anular e imprimir ([5a1ffd1](https://github.com/wariox3/bario/commit/5a1ffd1d52462c83fb2039495c88bd1230796453))
- **erp:** la ficha de documento deja de ofrecer anular pagos ([91f0e84](https://github.com/wariox3/bario/commit/91f0e84fec8765994bc76b25ef07f4668b39efcd))
- **erp:** la ficha del empleado se lee como la del contacto ([be6fac0](https://github.com/wariox3/bario/commit/be6fac09516bc011aa9f997e5139426d5d0aacfe))
- **erp:** la plantilla de importación siempre la sirve el backend ([a468523](https://github.com/wariox3/bario/commit/a4685230f41ea040aa8d7dcaaece1fc3815ae4d0))
- **erp:** las columnas del modal de cruce van con sus filtros en constants ([b96c9d6](https://github.com/wariox3/bario/commit/b96c9d654aaa0a9e0c4e314013c82e24dca45119))
- **erp:** las fichas de sede y almacén siguen el estándar ([500df84](https://github.com/wariox3/bario/commit/500df848577419e7672080df6b14ba6735fa329d))
- **erp:** las importaciones dejan de declarar un resultado que nadie lee ([a39271e](https://github.com/wariox3/bario/commit/a39271e6f326e4b8d7dcbc47dbfdd533f06050c4))
- **erp:** las últimas cuatro fichas siguen la convención de detalle ([c238f4d](https://github.com/wariox3/bario/commit/c238f4df8f01c96ece24a29e094e1f989abc2c4f))
- **erp:** limpiar estado de importacion al abrir el modal ([65ce5e3](https://github.com/wariox3/bario/commit/65ce5e31f50ebdf55b86d6325f46458b0c923c41))
- **erp:** los archivos adjuntos se alinean con el contrato del backend ([daa9048](https://github.com/wariox3/bario/commit/daa9048524a425c27ad937fcbaccb8ffb13c2c8e))
- **erp:** mover los modales al final del detalle de servicio ([ddbe979](https://github.com/wariox3/bario/commit/ddbe979119acaa07eeb74f4c2361089e42110ded))
- **erp:** navegar seguridad con el sidebar del workspace ([fe20885](https://github.com/wariox3/bario/commit/fe20885e47a7c830db34eaf24725d8fde9501afd))
- **erp:** quitar el codigo del detalle de secuencia ([70f33c2](https://github.com/wariox3/bario/commit/70f33c2a43764b07dd5c4c7edc2b50202c891a2e))
- **erp:** quitar la columna código de la lista de secuencias ([bd1defa](https://github.com/wariox3/bario/commit/bd1defa134cd798b895655d337846a1d67f01315))
- **erp:** renombrar el modal de programación a agregar-contrato-modal ([096b16a](https://github.com/wariox3/bario/commit/096b16ad90e306fc3893ed9a0070a9cafdc2cd4e))
- **erp:** renombrar master metodo-pago a forma-pago con cuenta ([e3b05a8](https://github.com/wariox3/bario/commit/e3b05a856d21366ce6ecbf847c87cba16cc9afc5))
- **erp:** reorganizar el formulario de secuencia ([3b3b390](https://github.com/wariox3/bario/commit/3b3b390f1cb72282342f522b5156b83fcea3447e))
- **erp:** unificar la matriz de permisos del detalle de seguridad ([9d95bad](https://github.com/wariox3/bario/commit/9d95badfb1eadf4ae977e8cd2b252ea69842beab))
- **erp:** unificar las rutas de los masters compartidos ([bb61164](https://github.com/wariox3/bario/commit/bb61164e799fd4469c01a11cef7dff57e001c036))
- **erp:** usar la abreviatura del tipo de identificación en el detalle ([159610f](https://github.com/wariox3/bario/commit/159610f76898cb79ba8f3a692eccbcecc632f03f))
- **facturacion-electronica:** helpers para confirmar, ejecutar acciones y reintentar ([57f6afc](https://github.com/wariox3/bario/commit/57f6afc6ecd1f61a61853c7596b5c15fb1bf954e))
- **humano:** extraer el estado comun de los procesos ([464b355](https://github.com/wariox3/bario/commit/464b355d029aa9f602972b2c3e9b4bf4ae506e47))
- **programacion:** extraer a funciones puras el mapeo de errores del 400 ([b160c8e](https://github.com/wariox3/bario/commit/b160c8eef84481ea93ea2f0147b86c0f9dd14c46))
- **programacion:** extraer la tabla de días de edición a un partial SCSS ([54284f2](https://github.com/wariox3/bario/commit/54284f2fc7ce775a6c005fc9625f8998c11a9f43))
- **programacion:** OnPush, helpers festivo/locale y track estable ([38816b0](https://github.com/wariox3/bario/commit/38816b05e80045d88b177c8002720e0b2c79b285))
- **programacion:** quitar "programacion" de los endpoints de turno ([9de9238](https://github.com/wariox3/bario/commit/9de923823740c3df73b944c6f2211cde1625fc3c))
- **ui:** el salto al campo con error es una directiva sobre el form ([c49aa54](https://github.com/wariox3/bario/commit/c49aa545dfc05bb8e8fe7507c97394177c30907f))
- **ui:** extraer selector de asesor a componente compartido ([4686d28](https://github.com/wariox3/bario/commit/4686d28763bbb8768e0795f24e8215ce3b980a9a))
- **ui:** promover app-switcher a @reddoc/ui y habilitarlo en turnos ([38d6046](https://github.com/wariox3/bario/commit/38d60469abab003ab29c2b830cf4ba4c63057a04))
- **venta:** quitar almacen de remision ([f48230a](https://github.com/wariox3/bario/commit/f48230a09c813f3a65aec66ffd837980cd1b27d2))
- **venta:** reubicar confirmdialog y modal de afectacion en el detalle recurrente ([fafa4ac](https://github.com/wariox3/bario/commit/fafa4ac25e1f394c9aa0e7c1feecdc0edf0e6407))
- **venta:** unificar detalles y pagos del POS en tabs ([9f85245](https://github.com/wariox3/bario/commit/9f85245cb55e4123b3a360b2394c928f2e20d2d8))

### Documentation

- **architecture:** documentar el núcleo compartido de documentos en libs/core ([963b38f](https://github.com/wariox3/bario/commit/963b38f08b475d0b72f48dfeb323ba8e1550673d))
- **contabilidad:** actualizar los pendientes tras el auxiliar de cuenta ([d8d86db](https://github.com/wariox3/bario/commit/d8d86db8c144f7e98f240c36fdb2dd1ddb7bb8bc))
- **contabilidad:** actualizar los pendientes tras el auxiliar general ([22156de](https://github.com/wariox3/bario/commit/22156dede655a2c5f48ab62afc6390f6b1ccaba2))
- **contabilidad:** actualizar los pendientes tras el auxiliar por contacto ([05bce93](https://github.com/wariox3/bario/commit/05bce93ea22fd6cb8ebea43f1369d227c9ad1457))
- **contabilidad:** actualizar los pendientes tras el balance por contacto ([f1226c6](https://github.com/wariox3/bario/commit/f1226c69a2e02e28e84a0fdf5824fd8df6e2eb57))
- **contabilidad:** actualizar los pendientes tras el certificado de retencion ([3f91632](https://github.com/wariox3/bario/commit/3f916327cd39245ba53486bdd155bab220e50551))
- **contabilidad:** actualizar los pendientes tras el estado de resultados ([df2d08a](https://github.com/wariox3/bario/commit/df2d08aaf9ec1d2dbbc992eb847991cb1689508b))
- **contabilidad:** actualizar los pendientes tras el informe base ([2615d8d](https://github.com/wariox3/bario/commit/2615d8d41da88be064407aa8859df7864a569f55))
- **contabilidad:** anotar los supuestos de la conciliacion bancaria ([c12e25d](https://github.com/wariox3/bario/commit/c12e25d59ce3387d61ab360466d0715845764b6b))
- **contabilidad:** anotar los supuestos de la consulta de movimientos ([716430c](https://github.com/wariox3/bario/commit/716430c0aee8ded6beb8010620449238d74c8b95))
- **contabilidad:** anotar los supuestos de la depreciacion ([7136348](https://github.com/wariox3/bario/commit/713634835c0564ea1b7afd307be527329f7cd868))
- **contabilidad:** anotar los supuestos del asiento contable ([153e845](https://github.com/wariox3/bario/commit/153e84599bdcd220d75973c244015e3a31da8cc6))
- **contabilidad:** anotar los supuestos del cierre contable ([de646ce](https://github.com/wariox3/bario/commit/de646ce3708882b871f09061fb3d81d6605f1197))
- **contabilidad:** cerrar los pendientes con el mapa de los 9 informes ([9973d53](https://github.com/wariox3/bario/commit/9973d538d17d02f0d79a76f56ba3ca0fdcecb1ab))
- **contabilidad:** registrar los pendientes del modulo ([4e4546b](https://github.com/wariox3/bario/commit/4e4546b34d55bbb7151ef7a43e820ddece74f0f8))
- el aporte ya recibe al empleado y pide las tres exportaciones ([5c35653](https://github.com/wariox3/bario/commit/5c35653ac83773826b543fecad605b1fc5e54add))
- el backend ya acepta quitar contratos del aporte ([4bad08e](https://github.com/wariox3/bario/commit/4bad08efc310bb1d9696988bd491269d79b0434d))
- eliminar el listado de masters pendientes ([58b9105](https://github.com/wariox3/bario/commit/58b9105e86a2242973ebdcae4138863b9e750a3e))
- **erp:** fe de erratas del veredicto — la edición de aprobados sí se bloquea ([220eaaa](https://github.com/wariox3/bario/commit/220eaaaa4ed743ee91a919ce9933f6c53a25ecc7))
- **erp:** la operación del impuesto ya llega en la línea y en pendientes ([2fb5659](https://github.com/wariox3/bario/commit/2fb56594a8e506a30ceaf204bb4de2061ade506e))
- **erp:** radiografía del formulario-productos legacy y veredicto del nuevo ([ba76b4f](https://github.com/wariox3/bario/commit/ba76b4f7df5752a0629dbe787718ee50ba02b527))
- **erp:** registrar los pendientes de humano e inventario ([849f2f5](https://github.com/wariox3/bario/commit/849f2f5b4abb7f65df541311bced033144bc9c60))
- filtros del modal de nóminas del aporte a confirmar con backend ([ff26d59](https://github.com/wariox3/bario/commit/ff26d59472774ab19646a71cad753b599cc1925a))
- **humano:** anotar los supuestos de la liquidacion ([3f0d609](https://github.com/wariox3/bario/commit/3f0d609972e344c2a5571542e6256e4399f9c913))
- **humano:** anotar los supuestos de la nomina electronica ([9faba31](https://github.com/wariox3/bario/commit/9faba31d3283867cac3711c1f5faa193296970f2))
- **humano:** anotar los supuestos de la programacion de nomina ([16f0cd1](https://github.com/wariox3/bario/commit/16f0cd1261790eee8186c34c0bf04122a0565fde))
- **humano:** anotar los supuestos del aporte a seguridad social ([953feb4](https://github.com/wariox3/bario/commit/953feb4bc4c708cac0909f291e9648c49b2a4ab4))
- **humano:** anotar los supuestos del aporte a seguridad social ([655295b](https://github.com/wariox3/bario/commit/655295b38809ee203a6d3141a81d6a636e865a7a))
- **inventario:** anotar los supuestos del master de almacen ([d2d45dc](https://github.com/wariox3/bario/commit/d2d45dc532f3b02ef4c5b5dc9e077cf526e31651))
- pendientes de backend de la programación de nómina ([d72b8d7](https://github.com/wariox3/bario/commit/d72b8d7762ee3b6f76f228c5a59922a016fa2353))
- pendientes de la liquidación para el backend ([3506348](https://github.com/wariox3/bario/commit/350634860b6125c51fc1587ed99fb0c6cd4c9156))
- pendientes del aporte a seguridad social para el backend ([89a8f9d](https://github.com/wariox3/bario/commit/89a8f9d49baf0ec322e9385c5481c2b90b9bdd00))
- un valor vacío se deja vacío, sin guión de relleno ([588716b](https://github.com/wariox3/bario/commit/588716b604a28abdb042450c3434787520f1ba11))

## [0.0.2](https://github.com/wariox3/bario/compare/v0.0.1...v0.0.2) (2026-06-20)

## [0.0.1](https://github.com/wariox3/bario/compare/v0.0.0...v0.0.1) (2026-06-20)

### Features

- **configuracion:** agregar configuración de empresa con áreas general y humano ([78b2e24](https://github.com/wariox3/bario/commit/78b2e24ce6e983ca554f3c93b8feef150c85c80e))
- **contabilidad:** agregar master centro de costo con lista, formulario y detalle ([8b73f73](https://github.com/wariox3/bario/commit/8b73f738d85800f817985fc02d62086a4a054ab2))
- **contabilidad:** agregar módulo vacío con placeholder ([efe4b9d](https://github.com/wariox3/bario/commit/efe4b9d127dba6345d26c86f85cedde8fc81434c))
- **contacto:** autocalcular dígito de verificación desde número de identificación ([a9b1f41](https://github.com/wariox3/bario/commit/a9b1f41883bb5cbe174e60f67302e1718ca6548e))
- **contacto:** migrar selector de asesor a app-api-select ([5c97ffa](https://github.com/wariox3/bario/commit/5c97ffa03a9e9bbe136b014cb0dea2f003e7bbcf))
- **contacto:** migrar selector de clase de cuenta bancaria a app-api-select ([d7bef09](https://github.com/wariox3/bario/commit/d7bef09409b081edc90af978f9d2c0d147a355c1))
- **contacto:** migrar selector de lista de precios a app-api-select ([acded75](https://github.com/wariox3/bario/commit/acded752c7c52499b1bdc61c11bd5f3316f2394f))
- **contacto:** migrar selector de régimen a app-api-select ([a51697d](https://github.com/wariox3/bario/commit/a51697d28a76041ce80be28719c541311e202c8f))
- **contacto:** validación async de número de identificación único ([ee0cbb3](https://github.com/wariox3/bario/commit/ee0cbb3c3964f3d2a7bb1c7ca5ff65f16c5f1d0d))
- **contenedores:** UI para contenedores con suscripción vencida ([8339450](https://github.com/wariox3/bario/commit/83394503d35644e7b2c42977f004c466d2243822))
- **core:** applyServerErrors para mostrar errores de validación inline por campo ([c9f026b](https://github.com/wariox3/bario/commit/c9f026b2f6685a1c3383846b353d45d457a1b32c))
- **core:** contrato base de documento compartido en libs/core ([2364410](https://github.com/wariox3/bario/commit/23644100a705e36039be34c42c52334225369853))
- **core:** normalizador único de errores HTTP para toasts con info relevante ([4e6b5ad](https://github.com/wariox3/bario/commit/4e6b5adfb17d590782f1f9a51a3cdeef6846d347))
- **core:** redirigir a /contenedores ante 403 de suscripción vencida ([2725881](https://github.com/wariox3/bario/commit/2725881da294fd655d99ed26be32403db93d4c63))
- **core:** tenantInterceptor para enviar X-Tenant en peticiones al contenedor activo ([8cfb1cb](https://github.com/wariox3/bario/commit/8cfb1cb1e03f7a5e30c1967e883cc197d2d73e40))
- **core:** traducir calendarios de PrimeNG al español en las SPAs ([d1ee482](https://github.com/wariox3/bario/commit/d1ee48235e6b9314edf4c02bb790335aa7de282d))
- **cuenta:** ampliar validadores de longitud en perfil-form ([278ae33](https://github.com/wariox3/bario/commit/278ae3389e39e5e9be0a41a2eb7f36c11c31c2dd))
- **cuenta:** migrar billing-profile-create-dialog y proteger UI de textos largos ([81187d1](https://github.com/wariox3/bario/commit/81187d15c40a7903b0e60e5d5a7fb655a4a7e818))
- **cuenta:** migrar perfil-form a FieldErrorComponent y FormErrorService ([cfd4a34](https://github.com/wariox3/bario/commit/cfd4a34ca91583d19d140216b14f7140d2e6f056))
- **dev:** agregar proxy.conf.local.json para apuntar al backend Django local ([1e559b9](https://github.com/wariox3/bario/commit/1e559b9b848dd4beaf658626120bd816cac3eb55))
- **erp:** accion 'exportar excel' en el dropdown de acciones de documentos ([ccfd2b9](https://github.com/wariox3/bario/commit/ccfd2b9e9935a432a66176e1fa2d32b230f7daf2))
- **erp:** acciones extra de documentos via Strategy + accion generar ([9239613](https://github.com/wariox3/bario/commit/923961343ee41acdd7a28ae18ffc369c650dcc45))
- **erp:** agregar <app-empleado-autocomplete> con identificación al lado ([60deced](https://github.com/wariox3/bario/commit/60deceda9f7e3e342a991ed085ea093fe50725f3))
- **erp:** agregar detalle del master secuencia al módulo turno ([9054327](https://github.com/wariox3/bario/commit/90543270a5b5c1672f32937ef155c3fda8720dcc))
- **erp:** agregar detalle del master turno al módulo turno ([369a6ff](https://github.com/wariox3/bario/commit/369a6ff79f2e5b38c2bd7f71ee569bcb7b3f0f2d))
- **erp:** agregar ficha de detalle de contacto ([429ed3c](https://github.com/wariox3/bario/commit/429ed3ce9b987da2b5c287081cc4d6a2b78fe4da))
- **erp:** agregar formulario de factura de venta con detalles comerciales ([f20385e](https://github.com/wariox3/bario/commit/f20385e17ca87bf8ca0ceaaff54293b861cce2fb))
- **erp:** agregar formulario del master secuencia al módulo turno ([7d1818d](https://github.com/wariox3/bario/commit/7d1818d652b1c70b2453f0ae579397ecb197b0ff))
- **erp:** agregar formulario del master turno al módulo turno ([fac5ef1](https://github.com/wariox3/bario/commit/fac5ef1c7a01056e2db283c4895601e28281e569))
- **erp:** agregar informe pendiente por facturar al módulo venta ([337e713](https://github.com/wariox3/bario/commit/337e7138b26254a65f110092eb56c1c80a7b3bb0))
- **erp:** agregar listado del master secuencia al módulo turno ([5db8215](https://github.com/wariox3/bario/commit/5db8215c9b76c52b236ea2843066fb51aa6410c1))
- **erp:** agregar listado del master turno al módulo turno ([5e9debc](https://github.com/wariox3/bario/commit/5e9debc75844cd7313cc557e1976c8b6302b5e89))
- **erp:** agregar master de activo fijo en el modulo contabilidad ([44afe11](https://github.com/wariox3/bario/commit/44afe1173b6b1780b76c338e35ae0b494602666f))
- **erp:** agregar master de adicional y detalle de credito/adicional ([ff7d555](https://github.com/wariox3/bario/commit/ff7d55558f4f2dc3c40533f77ff111e8aa94795a))
- **erp:** agregar master de asesor en el modulo general ([df52e6c](https://github.com/wariox3/bario/commit/df52e6c1359f2c643ffcb96ac3d7156989c10996))
- **erp:** agregar master de cargo en el módulo humano ([06567ed](https://github.com/wariox3/bario/commit/06567eddfa4bd7188b9bbf79a28c57774ccd3976))
- **erp:** agregar master de credito en el modulo humano ([153d376](https://github.com/wariox3/bario/commit/153d3765d73657f2478b99de9f8e921a2f3f7d24))
- **erp:** agregar master de cuenta (PUC) en el módulo de contabilidad ([c61d275](https://github.com/wariox3/bario/commit/c61d2759f47da645524f8f5c14c2d99a9a2a3e9f))
- **erp:** agregar master de cuenta de banco en el modulo general ([d45b0a1](https://github.com/wariox3/bario/commit/d45b0a12cedd1e1775b2fa51c573cb76b71524e9))
- **erp:** agregar master de grupo en el módulo humano ([e4e0c85](https://github.com/wariox3/bario/commit/e4e0c851a847689e0e62826413ddd92d196a945b))
- **erp:** agregar master de novedad en el modulo humano ([8794917](https://github.com/wariox3/bario/commit/87949179f4f201e5d9bf217c67bac90f12efd37a))
- **erp:** agregar master de precio en el modulo general ([5059bce](https://github.com/wariox3/bario/commit/5059bce1f54c2d2e8a95971fb13bccef752167e8))
- **erp:** agregar master de resolucion compartido entre venta y compra ([0d8c74f](https://github.com/wariox3/bario/commit/0d8c74fe3fdad6bc83bedc914b21cb930ecdfe9f))
- **erp:** agregar master de sucursal en el módulo humano ([52c761f](https://github.com/wariox3/bario/commit/52c761f0996260e0d43a2d56b6143ad27ece0e22))
- **erp:** agregar modulo humano como placeholder ([20804af](https://github.com/wariox3/bario/commit/20804af539d90bc690d9e046d95a36a12e1e5505))
- **erp:** agregar opción "actualizar suscripción" en el menú de opciones del contenedor ([f18bfa7](https://github.com/wariox3/bario/commit/f18bfa7174d55ce0ed7c3e0c05dfd2eed7e530bf))
- **erp:** agregar proceso "regenerar afectado" al módulo venta ([673dae3](https://github.com/wariox3/bario/commit/673dae38be80dd714fd013a54a3a1ab67b1e4d1f))
- **erp:** agregar responsabilidad al contacto y agrupar acciones del listado ([4bed5be](https://github.com/wariox3/bario/commit/4bed5be87920922f68139f8f81f422f70daff318))
- **erp:** ampliar columnas del informe pendiente por facturar ([cc1e014](https://github.com/wariox3/bario/commit/cc1e014ada08c95e62c0e6fd081dd20e57305231))
- **erp:** búsqueda rápida en contactos reusando filtros, debounced en el toolbar ([4a5e5a2](https://github.com/wariox3/bario/commit/4a5e5a274bea1d6258019cc5e600b6d6f480d1b9))
- **erp:** cablear datos del contrato y pre-llenar remuneración ([8ad8a1a](https://github.com/wariox3/bario/commit/8ad8a1ab4b67be5312837c0d5ede10b31b694fa3))
- **erp:** cablear FKs del formulario de contrato y marcar requeridos ([8e4d7c0](https://github.com/wariox3/bario/commit/8e4d7c00111f5440842a37d19ccdec78f55f7413))
- **erp:** conectar listado de contactos con body POST y modelo completo ([4f1b533](https://github.com/wariox3/bario/commit/4f1b533e9436e2dfa5679df5220f4804abbb47a1))
- **erp:** desactivar ordenamiento en columnas de listados ([9328fe3](https://github.com/wariox3/bario/commit/9328fe3cc9f12025014fdf658eb805e240b8a9c8))
- **erp:** ErpApiAutocompleteComponent con show-on-focus y selectores ciudad y banco ([d38ef43](https://github.com/wariox3/bario/commit/d38ef4348b49b8477566e76c0acd70ccd5439eda))
- **erp:** ErpApiSelectComponent y selectores de tipo_persona y plazo_pago ([664bfa5](https://github.com/wariox3/bario/commit/664bfa52e74a7944c326018474f91d6933dd9d22))
- **erp:** estandarizar el header de las fichas al patrón del formulario ([057a5bd](https://github.com/wariox3/bario/commit/057a5bdd33c541f80c73d09e9a8202b904b4620c))
- **erp:** estandarizar formularios de masters al layout de servicio ([bb0cce3](https://github.com/wariox3/bario/commit/bb0cce380ac29d155efd5c4ef1d9c1903388f36a))
- **erp:** exigir estrato para habilitar agregar línea en documento de servicio ([0a93290](https://github.com/wariox3/bario/commit/0a932909d7c5abb5e2b7ebc700bf08740c568dd4))
- **erp:** extender listado de contactos y renderizado boolean en data table ([7a4758d](https://github.com/wariox3/bario/commit/7a4758d2a0a4996e2618c070aa21d55d1b32e1d0))
- **erp:** formulario de contrato (crear/editar) con dropdowns FK pendientes ([03bf80b](https://github.com/wariox3/bario/commit/03bf80b094c9869ece9396ff9f74e7a7c20c6477))
- **erp:** formulario de creación/edición de contacto ([9c8a920](https://github.com/wariox3/bario/commit/9c8a92016399dae1ef75eb5a9ff39d0994f33db3))
- **erp:** forzar uppercase y maxlength 10 en los códigos de la secuencia ([83b46db](https://github.com/wariox3/bario/commit/83b46db0f4daf7c4268c70a644b351192782bd89))
- **erp:** generar documento por mes/año en vez de fecha ([9560a14](https://github.com/wariox3/bario/commit/9560a14c4785acd3e5957f21cc84f7f2dc71d613))
- **erp:** guardado de líneas, tabla y método de pago en factura de venta ([e8fe80c](https://github.com/wariox3/bario/commit/e8fe80c8528b8772809cb12782d65b29c2b55998))
- **erp:** habilitar botón de ejemplo en importación de contactos ([4bbb29c](https://github.com/wariox3/bario/commit/4bbb29cbb52b6cc60b119b6a4719bcbe6cae43ef))
- **erp:** habilitar selección de filas en contrato y pedido de servicio ([7418871](https://github.com/wariox3/bario/commit/74188711f5b2aa77bb6618fcd5d8e8b4211b0bcd))
- **erp:** horas (H/HD/HN) en detalle de servicio + persistirlas con precio mínimo ([a675767](https://github.com/wariox3/bario/commit/a675767cc8d7d6a31d8cef0bf14663950d2b6128))
- **erp:** identificacion filtrada reactivamente por tipo_persona ([381e27f](https://github.com/wariox3/bario/commit/381e27f23554a2f6d3f8abad1c229440881ebf9d))
- **erp:** implementar exportación a Excel en listado de contactos ([9714c08](https://github.com/wariox3/bario/commit/9714c0803a7a01615c0c4afddf13dc20c0a88cea))
- **erp:** importar líneas pendientes desde documento ([09062f8](https://github.com/wariox3/bario/commit/09062f8d5b4fdec8ff709ae80aaa2fb7058d07c9))
- **erp:** marcar cliente como opción por defecto en alta de contacto ([99446b5](https://github.com/wariox3/bario/commit/99446b50ed233d73e040167aa37b2d3bdb244e85))
- **erp:** mejoras de UX en el formulario de contrato ([82e5170](https://github.com/wariox3/bario/commit/82e51706c6a8d077d31212eadd76797e4fbdd725))
- **erp:** migrar BaseDocumentListComponent a <lib-list-shell> ([e2027e0](https://github.com/wariox3/bario/commit/e2027e02f2c6a9a14d11bddd80df56ec44d47197))
- **erp:** mostrar el nombre del contenedor activo en el header ([51cc37c](https://github.com/wariox3/bario/commit/51cc37c6c5508bf0c3a91972ea45110a20d74e1e))
- **erp:** mostrar factura venta en el menú de documentos de venta ([e7fd2b1](https://github.com/wariox3/bario/commit/e7fd2b114a33474be3f69f44d749b6984a59c41c))
- **erp:** mover acción "generar" de pedido-servicio a contrato-servicio ([9c5cdcd](https://github.com/wariox3/bario/commit/9c5cdcdea37e024df5487e373326a7f8e485e944))
- **erp:** ocultar sección de terminación y pagos en el formulario de contrato ([a95fbe3](https://github.com/wariox3/bario/commit/a95fbe3348efe589ec23f41190d79032ee262a8f))
- **erp:** orden y filtros por defecto declarativos para documentos ([0d7bcbf](https://github.com/wariox3/bario/commit/0d7bcbf79a08835403f435f1ba0d9c994e10ba1c))
- **erp:** pasar filtros activos como body en exportación a Excel de contactos ([ca23b6a](https://github.com/wariox3/bario/commit/ca23b6a105d6d7b570e7e9b70e2d62a52e944f3d))
- **erp:** permitir decidir qué acordeón del sidebar arranca abierto ([e8d40c2](https://github.com/wariox3/bario/commit/e8d40c2e2e923b5dc730fb2c6e0d61031da37f34))
- **erp:** poner listado de documentos a la altura de los masters ([15d9885](https://github.com/wariox3/bario/commit/15d9885833fb4abf96783ee3c8a7449fd88a738e))
- **erp:** quitar almacén y reagrupar fechas en factura de venta ([747c8f4](https://github.com/wariox3/bario/commit/747c8f4ed57cb68e4f25db311f0939157c898fcc))
- **erp:** regla de fecha_hasta según tipo de contrato indefinido ([674bdee](https://github.com/wariox3/bario/commit/674bdeed46a527bd0d05a2110cde0ec1bcb8f705))
- **erp:** renderizar errores de importación en el diálogo de contactos ([41ce9a3](https://github.com/wariox3/bario/commit/41ce9a3c87b6a47ad5bfb981a276faea35710eb0))
- **erp:** sugerir el primer plazo de pago por defecto en el contacto ([7d31e73](https://github.com/wariox3/bario/commit/7d31e7371bdb92b7ba023d259de71c5bb5148463))
- **erp:** sugerir el primer tipo de costo por defecto en el contrato ([1100260](https://github.com/wariox3/bario/commit/11002604082c1fa95904c452226b8849e6d153e7))
- **erp:** sugerir opción por defecto en selectores de contacto en alta ([6383ad5](https://github.com/wariox3/bario/commit/6383ad5a7f8708461c3b442b3c9a49755fe22786))
- **erp:** unificar listas en <lib-list-shell> con cabecera + tabla embebida ([64aa6aa](https://github.com/wariox3/bario/commit/64aa6aafc3b5b540a8a6ac588ed85fa2d16b7186))
- **facturacion:** listar movimientos del usuario como extracto mensual ([2508262](https://github.com/wariox3/bario/commit/2508262b3e8d6939fab7ba790cecb0652430faa4))
- **facturacion:** paginar movimientos con botón "Cargar más" ([2ff9408](https://github.com/wariox3/bario/commit/2ff9408a5599929aafa3edeb8d1b93ff31c27cd8))
- **facturacion:** permitir descargar PDF de facturas ([5e54827](https://github.com/wariox3/bario/commit/5e54827cff49d74405febeaaa89d3e735cc8495f))
- **feature-base:** breadcrumb reusable y úsalo en el listado de contactos ([f0e18ca](https://github.com/wariox3/bario/commit/f0e18caf3a8fe2a6dc0a641249a7298935e74d7c))
- **feature-base:** data-table como panel con header fijo y altura flexible ([716a509](https://github.com/wariox3/bario/commit/716a509d6bca1318c73866a20058273067ea8475))
- **feature-base:** mover conteo de registros al paginador de la tabla ([e60a137](https://github.com/wariox3/bario/commit/e60a137023afc9924f138d08b657ce76ced8bfd6))
- **feature-base:** permitir acciones de fila inline en data-table ([150e476](https://github.com/wariox3/bario/commit/150e4769c93e5d57d02ce4e06d5f61806d6f6087))
- FieldErrorComponent y FormErrorService para errores de formulario reutilizables ([946150c](https://github.com/wariox3/bario/commit/946150c5632f2469d8c071815184a8d9e19b3ca5))
- **filtros:** constructor de filtros avanzados reusable con orden por tabla ([e22c460](https://github.com/wariox3/bario/commit/e22c4605ad9ea34c43f364a92ad5d65877434893))
- **suscripciones:** enviar cliente_id en el integridad request de Wompi ([a2a2ef9](https://github.com/wariox3/bario/commit/a2a2ef938bc6cccbca7b1b83c57aab8c5f0d25dd))
- **suscripciones:** permitir cambio de plan aplicando saldo a favor ([613fa22](https://github.com/wariox3/bario/commit/613fa22b7e8a7ce16b2f935fc5463dee1982585c))
- **suscripciones:** preseleccionar plan actual y permitir reseleccionarlo ([d63030b](https://github.com/wariox3/bario/commit/d63030b5f63b3567a15076c02a7583247209bafd))
- **turno:** agregar centro de costo y campos requeridos en formulario de puesto ([c6a510b](https://github.com/wariox3/bario/commit/c6a510b712432dcafc4e2a1125e6212984fe8d2a))
- **turno:** agregar formulario y detalle del master puesto ([6ed0755](https://github.com/wariox3/bario/commit/6ed0755907ea46e8a2a180537a1b5889f8b242c6))
- **turno:** agregar master programador con lista, formulario y detalle ([5b30e99](https://github.com/wariox3/bario/commit/5b30e99541a0cd3474c0be62705ab2b5aaab11da))
- **turno:** agregar módulo turno con master puesto (solo lista) ([978a840](https://github.com/wariox3/bario/commit/978a840ac482b435ad3645b208e9b1988f25c6bb))
- **turno:** habilitar selector de programador con búsqueda en formulario de puesto ([921ecc5](https://github.com/wariox3/bario/commit/921ecc54c966e8b9c678f30087527ce59a0cbbfb))
- **ui:** crear AuthSuccessStateComponent y unificar success states de auth ([9f6d3e2](https://github.com/wariox3/bario/commit/9f6d3e24ed0dd51bb64a9fbfe0539a00d677f349))
- **ui:** redirigir "Volver al inicio" al landing por environment ([a4bad9c](https://github.com/wariox3/bario/commit/a4bad9cd70790d071c2abf4af6f21ca9ae5a7827))
- **venta:** abrir contrato servicio como documento default del modulo ([1447da4](https://github.com/wariox3/bario/commit/1447da4c4c4ff95e2974a90c4afa4113d4524bad))
- **venta:** agregar cortesía a la línea del contrato de servicio ([da351f8](https://github.com/wariox3/bario/commit/da351f80b6b3210b348aa77197649aecda36ed16))
- **venta:** agregar festivo a la línea del contrato de servicio ([5690aac](https://github.com/wariox3/bario/commit/5690aacdeba49424301f416588cee053385f4499))
- **venta:** agregar filtros al listado de contrato servicio ([ad11e4a](https://github.com/wariox3/bario/commit/ad11e4af693987bc66cb01a58a5b103f63166657))
- **venta:** agregar formulario de contrato servicio con selector de puesto ([eff9cbc](https://github.com/wariox3/bario/commit/eff9cbcbaca0295629b5f41051716902f1ee0a3d))
- **venta:** agregar movimiento Contrato servicio (solo lista) ([00fec9c](https://github.com/wariox3/bario/commit/00fec9c413ebe3abfbe41c6dfaa7d4156817392f))
- **venta:** agrupar líneas del contrato por puesto con separador visual ([2ad5e77](https://github.com/wariox3/bario/commit/2ad5e776008b1479ef2b88db80b8b8cdf97b9ef9))
- **venta:** altura tope y scroll en la tabla de detalles de contrato servicio ([fceeb3b](https://github.com/wariox3/bario/commit/fceeb3b2210113abe8828a0a60a20e32d23da2d5))
- **venta:** autollenar impuestos y precio mínimo en la línea del contrato ([485b908](https://github.com/wariox3/bario/commit/485b908316dd91a5aae5960b3f2d8bf26b40d57d))
- **venta:** bloquear contacto con líneas y requerir contacto para agregar líneas ([5feffaa](https://github.com/wariox3/bario/commit/5feffaa8ef7f6fcdf3b4bae97321b2360e6f1b68))
- **venta:** bloquear modal durante guardado y cerrar solo al éxito ([b779b59](https://github.com/wariox3/bario/commit/b779b594c97fbe9a8b7cab52d91bdb539b16261d))
- **venta:** calcular totales e impuestos del contrato con kernel compartido ([a621822](https://github.com/wariox3/bario/commit/a621822c3d3a5fe332e83857bac28c006df9b4ce))
- **venta:** columnas de horas en la lista de contrato servicio ([55d28ed](https://github.com/wariox3/bario/commit/55d28edc1a64d993a6d14adf4a60701136e13151))
- **venta:** confirmar y persistir eliminación de línea del contrato en edición ([381237f](https://github.com/wariox3/bario/commit/381237f032d610d4d4a86dcd34c22dd0df5d7b60))
- **venta:** habilitar eliminación y quitar columna electrónico del contrato ([5aea9c9](https://github.com/wariox3/bario/commit/5aea9c93f48c979dae438d42235220393c09ac9d))
- **venta:** marcar lineas compuestas en la tabla de contrato servicio ([e0ebc71](https://github.com/wariox3/bario/commit/e0ebc71a07ddd189fb8b91a839096bf3801815ea))
- **venta:** mostrar nombres de impuestos por línea en la tabla del contrato ([19fd79a](https://github.com/wariox3/bario/commit/19fd79a5c536068dde5dfceb2957f610c31d820d))
- **venta:** persistir detalles del contrato contra documento-detalle en edición ([353b302](https://github.com/wariox3/bario/commit/353b302233f5a2ec816fbf7f4b8dd53324c03862))
- **venta:** registrar Factura de venta en el framework de documentos ([65a77a6](https://github.com/wariox3/bario/commit/65a77a68d5d9f5b2ec4e47804b402f29da94f259))
- **venta:** reordenar secciones del sidebar y ajustar ancho de columna ([20dc4cf](https://github.com/wariox3/bario/commit/20dc4cf7b19979a6720228f0295d8ebee7ab9595))
- **venta:** sugerir valores por defecto al crear nueva línea de contrato ([a119a70](https://github.com/wariox3/bario/commit/a119a70ab686f52ebf85cf00131c8bc398b34d7b))

### Bug Fixes

- **configuracion:** mapear errores del backend a los inputs en los forms ([40f4b49](https://github.com/wariox3/bario/commit/40f4b49b279a4837f0bf70d468bcc192419a4b36))
- **config:** usar https en URLs reddoc.uk y extraer leadEndpoint a environment ([72167d1](https://github.com/wariox3/bario/commit/72167d19bd1190aa0d8e4d30b8585a602b5d3704))
- **contacto:** alinear shape de lectura del modelo con el backend ([466f218](https://github.com/wariox3/bario/commit/466f218bc25b015470657e2fe958bccad15faf69))
- **contacto:** derivar nombre_corto desde nombres en PERSONA_NATURAL ([641551d](https://github.com/wariox3/bario/commit/641551dc09d35dab4f1b8efc8aa66b469ab2f1cf))
- **contenedores:** normalizar cálculo de días al vencimiento y agregar "Vence hoy" ([a0b149a](https://github.com/wariox3/bario/commit/a0b149add25cedd2a67a8576c46e0ba126416ede))
- **contenedores:** parsear fecha de suscripción en hora local para evitar desfase de un día ([c9bf789](https://github.com/wariox3/bario/commit/c9bf7894b343d950f59c41e9bd98b60379762a20))
- **core:** enviar paginacion de listados como query params en POST /lista/ ([135abce](https://github.com/wariox3/bario/commit/135abce468e681e3d5d979875b357f34dd21801e))
- **core:** usar state.url en authGuard para capturar la URL completa de retorno ([b6e6713](https://github.com/wariox3/bario/commit/b6e671388918fa28ac5ea190ce09a7dfccc92680))
- **cuenta:** eliminar botón de detalles en las cards de suscripción ([97e0827](https://github.com/wariox3/bario/commit/97e082739438e67ad88cb322ac5ff26eead7efe3))
- **cuenta:** limitar número de identificación a 20 caracteres y renombrar textos de facturación ([0e3e692](https://github.com/wariox3/bario/commit/0e3e6923dd086bd3f0864de8e8213079b988711d))
- **cuenta:** restringir número de identificación a solo dígitos en perfil de facturación ([65bee4c](https://github.com/wariox3/bario/commit/65bee4c6c8928dd2f4c0f9236c92c323bd366919))
- **erp:** abrir contabilidad en cuentas por defecto ([98f044f](https://github.com/wariox3/bario/commit/98f044fbd62fe8315963b04861d34f483403e91f))
- **erp:** activar production y turnstileSiteKey reales en staging ([b565142](https://github.com/wariox3/bario/commit/b56514246f7dd079c3e7bb0594fd2c91801b2ab7))
- **erp:** bloquear acceso a contenedores ajenos con guard proactivo ([277d61f](https://github.com/wariox3/bario/commit/277d61f50dfbac8bc630d00bca991a17db589324))
- **erp:** cambiar cuentaUrl de staging a http ([f35a720](https://github.com/wariox3/bario/commit/f35a720f332ba7e64724e6427c6779bb4abc66a0))
- **erp:** cargar contenedor completo al abrir edición para mostrar teléfono y correo ([7558306](https://github.com/wariox3/bario/commit/7558306328a9d428ddf4d1d3ab32e298b86ec3ab))
- **erp:** cargar los detalles de documentos de servicio aparte de la cabecera ([573ee8b](https://github.com/wariox3/bario/commit/573ee8bc7f7fa652ab6ffd9c3d5af2986a4bcc82))
- **erp:** conservar impuestos al editar una línea de detalle de servicio ([baa3acf](https://github.com/wariox3/bario/commit/baa3acfaa8c886e224e34c48003acbd51faaefb0))
- **erp:** corregir campo responsabilidad en edición de contacto ([4db414c](https://github.com/wariox3/bario/commit/4db414cd677f8b26a2bbd1d93006914daf2dfc9b))
- **erp:** corregir cierre de overlay en app-api-autocomplete al seleccionar ([5d05ceb](https://github.com/wariox3/bario/commit/5d05ceb569cef0f861e0b4e26b1d17b30099eade))
- **erp:** corregir etiquetas i18n de 'empresa' a 'contenedor' en acciones y título de edición ([f597870](https://github.com/wariox3/bario/commit/f597870afdbbb0fde3d8f6f8514fac51a8402845))
- **erp:** corregir formulario de contacto y pulir UX menor ([c07f9a6](https://github.com/wariox3/bario/commit/c07f9a68eccf1abf35d03f1bce8c5196993a70ad))
- **erp:** eliminar documentos via DELETE por id en vez de POST batch ([bda31d8](https://github.com/wariox3/bario/commit/bda31d8f549fa7f47cd0878999eba43ba2fdb4dc))
- **erp:** estandarizar tipografia del dropdown del user-menu ([d8d8fdb](https://github.com/wariox3/bario/commit/d8d8fdb4015c817292a57d6cb2f9a2b4a3d1e1ce))
- **erp:** evitar rebote de paginacion en listas de documento ([34bbe8e](https://github.com/wariox3/bario/commit/34bbe8e2fa9f120d8ca1662327bb7c5ffc249aaa))
- **erp:** expandir acordeón del sidebar cuando la ruta activa está dentro de él ([96f568b](https://github.com/wariox3/bario/commit/96f568b2192b7127275cb01b39a246430b80f68e))
- **erp:** fijar el sidebar al scrollear páginas largas del workspace ([8d0827f](https://github.com/wariox3/bario/commit/8d0827f5394a9e27e6f952f007bdc9a5e1c09aa3))
- **erp:** mantener ítem del sidebar activo en rutas hijas (nuevo, editar, detalle) ([1f17197](https://github.com/wariox3/bario/commit/1f171974833b88d502b45f5b13ec3b34173cb703))
- **erp:** mostrar el mensaje del backend en el toast de error de "generar" ([87c9b4a](https://github.com/wariox3/bario/commit/87c9b4a0e2ee7e53e413a5527e34ea9588486eae))
- **erp:** mostrar errores de validación al escribir, no solo al hacer blur ([ffbd772](https://github.com/wariox3/bario/commit/ffbd7724859bc1245cf3377ab65450fc548809b0))
- **erp:** navegar a /suscripciones/planes/:id al renovar o actualizar suscripción ([21cfaab](https://github.com/wariox3/bario/commit/21cfaab00b29d7c36d1a91189db8c6d8a914e873))
- **erp:** no forzar mayúsculas en el código de la secuencia ([40f3808](https://github.com/wariox3/bario/commit/40f3808a67993f183827f2b7212bd203cb958ec0))
- **erp:** normalizar id→cliente_id en getContenedor para que el PATCH use el id correcto ([e1997af](https://github.com/wariox3/bario/commit/e1997afac09bee5f5f02227a6dded431de17e2c8))
- **erp:** ocultar el sidebar en rutas globales sin módulo (configuración, dashboard) ([62ccace](https://github.com/wariox3/bario/commit/62ccace29bef989673720c8756de45d02caa0bb8))
- **erp:** precargar grupo de activo al editar leyendo activo_grupo ([986a0f0](https://github.com/wariox3/bario/commit/986a0f02670eeef1f58f08e90ba7e9683ae47d75))
- **erp:** precargar responsabilidad del contacto en edición ([3b9d4b3](https://github.com/wariox3/bario/commit/3b9d4b36b85e0748b6a3f70cf035f4278335cf1a))
- **erp:** reconciliar contrato con el contrato real de la API ([1f2bdc1](https://github.com/wariox3/bario/commit/1f2bdc16041c949945dbbd5ab535d20d16383f50))
- **erp:** reemplazar grupo de contabilidad por centro de costo en contrato ([8af07b8](https://github.com/wariox3/bario/commit/8af07b85356c8be36518e8347b2d763557c29d60))
- **erp:** renombrar ruta new→nuevo y ajustes en formulario de contacto ([23af525](https://github.com/wariox3/bario/commit/23af525ca65f5f420f5b76c383cd1daf24237188))
- **erp:** usar campo 'archivo' en la importación de contactos ([eef06c9](https://github.com/wariox3/bario/commit/eef06c94407ae0f7ff77e2bdd8274aaa0500ab27))
- **erp:** usar periodo_nombre del backend para mostrar el período del grupo ([e8d1fb9](https://github.com/wariox3/bario/commit/e8d1fb99f78764cb2e991f12c599060cca82252a))
- **feature-base:** centrar y estirar el empty state de lib-data-table ([6405712](https://github.com/wariox3/bario/commit/64057124a09b16431058a125ed914610bd4ad2c2))
- **feature-base:** renombrar output search→searched para evitar colisión con evento DOM nativo ([c5b98e5](https://github.com/wariox3/bario/commit/c5b98e502e272d1dfdc7e71784b89c318f76d360))
- **landing:** corregir rutas de login y registro al ERP ([13328aa](https://github.com/wariox3/bario/commit/13328aa02fc8d99e793d67ab962304c56ab29d47))
- permitir cookies de auth en localhost via cookieDomainRewrite ([04dcc3e](https://github.com/wariox3/bario/commit/04dcc3e1d3a467075a92fd6bc15750e629113b0b))
- **turno:** enviar programador sin sufijo \_id en payload de puesto ([9c9c7d7](https://github.com/wariox3/bario/commit/9c9c7d76df459abd14eb008974f8d6507e0a59e6))
- **turno:** patchear correctamente el formulario y detalle de puesto al editar ([664a99d](https://github.com/wariox3/bario/commit/664a99d6f0e8b03416c93b52e83f738550ef9e58))
- **venta:** corregir campos de contacto e identificación en columnas del contrato ([345ea35](https://github.com/wariox3/bario/commit/345ea35d4ee38af85444c33fc14e43350695d292))
- **venta:** quitar divisor y resaltado de festivo en tabla de detalles del contrato ([458d339](https://github.com/wariox3/bario/commit/458d33961d32d30be117f509137cd10418dbeb71))

### Refactoring

- **contacto:** extraer mappers, validator y constantes del formulario ([3f96511](https://github.com/wariox3/bario/commit/3f965110a438f5609da88edbd319c97e0cab39dc))
- **contacto:** renombrar ruta de edición a /editar/:id ([dbae8af](https://github.com/wariox3/bario/commit/dbae8af2fb4e5c89cee906f6bb7b657896c02b4f))
- **core:** extraer DocumentoDetalleService al framework configuracional ([2fa56bd](https://github.com/wariox3/bario/commit/2fa56bd927465573bfac1be5ca622e4fd0393f96))
- **core:** extraer formatCop a libs/core y migrar usos ([e3b56bd](https://github.com/wariox3/bario/commit/e3b56bd8dac4db61f2eb3cd1997e687b23e60f18))
- **core:** tenant scoping vía HttpContext en lugar de denylist de prefijos ([bdfde7e](https://github.com/wariox3/bario/commit/bdfde7ed6911bccc66cdcc1276997537e3d77c10))
- **core:** tenantGuard síncrono y X-Tenant solo en endpoints tenant-scoped ([9c92a4c](https://github.com/wariox3/bario/commit/9c92a4c3784a9808f2e9936b305b4d6057b996dd))
- **core:** unificar respuestas de listado en PaginatedResponse<T> ([f0462e9](https://github.com/wariox3/bario/commit/f0462e9b332e9b23085bfbeb934671ff2346abdf))
- **erp:** buscar contratos por parametro search en el autocomplete ([1867224](https://github.com/wariox3/bario/commit/18672243707d78ad1e74f9be34b0d85c1b12fc32))
- **erp:** cablear defaultChildPath como fuente de verdad del landing ([ad7cac1](https://github.com/wariox3/bario/commit/ad7cac11d95cca8899a643e98af6e63718d4f0a7))
- **erp:** centralizar fetch de api-select/autocomplete en servicio ([832916f](https://github.com/wariox3/bario/commit/832916f5983d37dc22272f94514fb5b396ccabf0))
- **erp:** subir la seccion de administracion en el sidebar de venta ([d88ec3d](https://github.com/wariox3/bario/commit/d88ec3dd3e3fdb6249f2a534f3f090f79614ca63))
- **feature-base:** quitar contador del header de <lib-list-shell> ([742302b](https://github.com/wariox3/bario/commit/742302b5c01ef83253c05d6ac8a794e54240fc1e))
- **venta:** extraer breadcrumb a helper de fábrica y ajustar debounce ([aa43180](https://github.com/wariox3/bario/commit/aa431807237edc55a0d6d6e1a361fdf32870eb55))
- **venta:** extraer documento de servicio compartido y agregar pedido servicio ([ca82b37](https://github.com/wariox3/bario/commit/ca82b37e01bf802ca7ed45ff3d9841710ed67d8a))
- **venta:** integrar festivo en formatDias para unificar display de días del contrato ([95a86f5](https://github.com/wariox3/bario/commit/95a86f5e00c4915ccf883680216336b43296bbe9))

### Documentation

- **erp:** agregar guías para crear módulos y documentos ([e12acf2](https://github.com/wariox3/bario/commit/e12acf257a9cae3d276e3596916d66039eafd9ff))

## 0.0.0 (2026-05-19)

### Features

- **brand:** use the official Reddoc logo in nav and footer ([1fc1644](https://github.com/wariox3/bario/commit/1fc1644f33e9ab143fcd455bcad01e807db49ae5))
- **cliente:** scaffold new app with full auth module and deploy config ([19725b4](https://github.com/wariox3/bario/commit/19725b495a515b4377b43e129e8d511bcac4d464))
- **config:** actualizar paleta de marca y rediseñar flujo de creación de contenedor ([1a3c5f2](https://github.com/wariox3/bario/commit/1a3c5f2ac2a82d1036d6ae8e7627ee6ae8181ad2)), closes [#009ef7](https://github.com/wariox3/bario/issues/009ef7) [#13263](https://github.com/wariox3/bario/issues/13263)
- **core:** add BaseHttpService and migrate cuenta feature services ([9d577a0](https://github.com/wariox3/bario/commit/9d577a0e7957d44c0e5abfcdb8a07733f6cc4d61))
- **core:** catálogo de features y descripciones de planes en libs/core ([781797d](https://github.com/wariox3/bario/commit/781797d17eea468313242d443bd9b33c25b59291))
- **cuenta:** add required validation to celular and numero_identificacion ([1abc229](https://github.com/wariox3/bario/commit/1abc229503764da845ec6410631c2f42eea70df5))
- **cuenta:** adjust layout in perfil and seguridad views ([fe66451](https://github.com/wariox3/bario/commit/fe66451a3e1f2f0a75ba9927e81909b67fc5e28d))
- **cuenta:** autoseleccionar primer perfil de facturación en paso 2 ([40c0920](https://github.com/wariox3/bario/commit/40c092029984e59ca7b80fe6913e6f69da99f33a))
- **cuenta:** conectar wizard de planes a endpoints reales de contacto ([19328a8](https://github.com/wariox3/bario/commit/19328a8d4be87b768398a0de72318d898a2db97d))
- **cuenta:** editar y eliminar perfiles de facturación ([5e04bfe](https://github.com/wariox3/bario/commit/5e04bfe76b2019d7c606048b423d5bd828113db2))
- **cuenta:** implement perfil page with edit form and image cropper ([dca14cf](https://github.com/wariox3/bario/commit/dca14cf50c6f1cc20a218493fbde7b1695ab3ede))
- **cuenta:** implement photo upload with real-time avatar update ([ef161ae](https://github.com/wariox3/bario/commit/ef161aef3bedfde54a2968da5ab3808ad04dff68))
- **cuenta:** implement seguridad feature with password change ([cad9e62](https://github.com/wariox3/bario/commit/cad9e6251a0672562de5d355797cf09796b75e32))
- **cuenta:** integrar wompi web checkout en wizard de suscripciones ([fd01c93](https://github.com/wariox3/bario/commit/fd01c935c2cedd7eff27411abb31b0078c3ef704))
- **cuenta:** integrate Tailwind CSS v4 and migrate all views from SCSS to utilities ([517baf4](https://github.com/wariox3/bario/commit/517baf462637fa0bac13f9657092a50e062e6569))
- **cuenta:** módulo de invitaciones a contenedores ([0318924](https://github.com/wariox3/bario/commit/0318924f11a71ce12bfd7da0f91b16eec292a66d))
- **cuenta:** módulo suscripciones + refactor getInitials a libs/core ([b35c155](https://github.com/wariox3/bario/commit/b35c155ffcb283001bc23cdb2291f06596c31ece))
- **cuenta:** página planes con wizard de mejora de suscripción ([50579ce](https://github.com/wariox3/bario/commit/50579ce27a153571b4e43da73bae30db1dcd27ee))
- **cuenta:** pantalla de procesando pago post-wompi con redirect automático ([f96d4ef](https://github.com/wariox3/bario/commit/f96d4ef405ac562177b154d11027556c590fe601))
- **cuenta:** paso 2 del wizard con perfil de facturación y selector de ciudad ([2519ae6](https://github.com/wariox3/bario/commit/2519ae6e8f40b06ccfbb3facd0ab05219dfd0aba))
- **cuenta:** rechazar invitaciones e inline de endpoints en services ([d165046](https://github.com/wariox3/bario/commit/d1650467208eff18036e04da198f872e1f65d815))
- **cuenta:** redesign perfil page — portal-style layout with inline form ([02663d7](https://github.com/wariox3/bario/commit/02663d7afbfa9a28955756fbad46d4802b493fe0))
- **cuenta:** scaffold new cuenta SPA app on port 4203 ([d1ef674](https://github.com/wariox3/bario/commit/d1ef67476fd88d6112adf9c6cab4463d0bbf4b5d))
- **cuenta:** summary card del plan en paso 2 del wizard ([b002068](https://github.com/wariox3/bario/commit/b002068065d31549780f23b4e3f4c07ea31f0a4e))
- **cuenta:** update cambiar-clave endpoint and add clave_actual field ([451f867](https://github.com/wariox3/bario/commit/451f86745e9de408ff43e664d2147f93514869a5))
- **cuenta:** wire JWT auth and update Usuario model to match API ([0061383](https://github.com/wariox3/bario/commit/0061383db119606e3579a037e031e1c048472016))
- **erp:** add 'mis contenedores' shortcut to user menu ([c6e0cfd](https://github.com/wariox3/bario/commit/c6e0cfdb6590084d8645f47af2e3f6b33791fc47))
- **erp:** add cuentaUrl config and cross-app navigation to cuenta ([8e05ad4](https://github.com/wariox3/bario/commit/8e05ad421f6aa89032954e36e2a2de9f80c06092))
- **erp:** add Geist font, logo and back button to auth pages ([94d1918](https://github.com/wariox3/bario/commit/94d19185d70fbcdc1923a57160f3141fbe2f560e))
- **erp:** add shell/workspace layouts, contenedores feature, and user-menu ([533bbf6](https://github.com/wariox3/bario/commit/533bbf69eabecf2008fe4a4044e1612d43515049))
- **erp:** agregar overlay full-screen dinámico durante creación de contenedor ([5669e21](https://github.com/wariox3/bario/commit/5669e21666811988a0f5e3654bb5f43aff0347c3))
- **erp:** BaseListComponent en libs/feature-base (Fase 4 framework) ([fcdb96f](https://github.com/wariox3/bario/commit/fcdb96fab7300c2376a8e43f716b70911f02dd08))
- **erp:** contactos como feature independiente + sidebar Administrador top-level ([b6e05a3](https://github.com/wariox3/bario/commit/b6e05a33b02b27bcdda5c8c3a4d2dbef6bdf4b56))
- **erp:** contenedores list + create dialog ([d3698d7](https://github.com/wariox3/bario/commit/d3698d74eb5d8d63a062c4a26f83a5f77fa2ffd8))
- **erp:** diálogo de invitación con formulario fijo + tabs de miembros e invitaciones ([bffaa57](https://github.com/wariox3/bario/commit/bffaa5737d451042f577e75cfacc0a69ac91e927))
- **erp:** diálogo editar contenedor y componentes de lista con suscripción ([78afaf4](https://github.com/wariox3/bario/commit/78afaf454cd222e1aabe7c19c7a7eb7d0a38712e))
- **erp:** foundation del framework configuracional + módulo general ([33a8597](https://github.com/wariox3/bario/commit/33a85979913ba899eeb089b411fb3ccf3f2761b8))
- **erp:** implementar eliminación de contenedor con confirmación ([b35b4f9](https://github.com/wariox3/bario/commit/b35b4f9359f9a22579a28e6a5feb36dfce0cc987))
- **erp:** integrate Tailwind CSS v4 with PrimeNG via CSS layers and migrate login page ([cbd7df9](https://github.com/wariox3/bario/commit/cbd7df9da86a731d0dde3d910eef5b4b76344784))
- **erp:** invitación de miembros + diálogos de contenedores que reinician estado por ciclo de vida ([ef3ceda](https://github.com/wariox3/bario/commit/ef3ceda27099acd891e42ff2fd772777c4b4a400))
- **erp:** migrar creación de contenedor a página dedicada con selector de plan ([fddd877](https://github.com/wariox3/bario/commit/fddd877e209fbc5baff51c0b999123bc637ab140))
- **erp:** módulos como contexto de navegación + bounded contexts por master ([5be8603](https://github.com/wariox3/bario/commit/5be8603c73c410101ef51e642519188d1692fb50))
- **erp:** rediseño de lista de contenedores con vista list/grid y menú de acciones ([0b6a2ed](https://github.com/wariox3/bario/commit/0b6a2ed62d2b3053dfabb821804052491e9fa57e))
- **erp:** replace header wordmark with reddoc.svg logo in layouts ([41262b8](https://github.com/wariox3/bario/commit/41262b85e8648f64ae44e8671f1ec07accda506d))
- **erp:** resolvers + EntityDataGateway (Fase 2 framework) ([d0cbb6b](https://github.com/wariox3/bario/commit/d0cbb6b7ce108989b45483642f7dee793d8e70de))
- **erp:** rol del usuario en contenedores y ajustes del flujo de invitación ([c6ed58b](https://github.com/wariox3/bario/commit/c6ed58bbb26177c3abdb85703561c915fd4f784c))
- **erp:** scaffold ERP app with full auth module ([54fb6d6](https://github.com/wariox3/bario/commit/54fb6d68212c0b7d0669d43e62d29d60f49e2a89))
- **feature-base:** DataTableComponent tonto (Paso 1 migración v2.0) ([91a3d20](https://github.com/wariox3/bario/commit/91a3d20343076afa454de7c84e51c06250a5c6e4))
- **feature-base:** DataToolbarComponent como building block separado ([50060a7](https://github.com/wariox3/bario/commit/50060a7c03c3d2b8d1cdfe37056854e7fae5c233))
- **feature-base:** soporte de dropdown en ToolbarAction + estilos ghost ([314a4bf](https://github.com/wariox3/bario/commit/314a4bfc4ad0e2935d1656f89094a93bebc58a6e))
- **general:** contactos como feature directo (Paso 3 migración v2.0) ([1c6030e](https://github.com/wariox3/bario/commit/1c6030e15334f7a3f32ef66c0539fa27af3237d7))
- **hero:** replace dashboard mockup with invoice card and migrate brand to Reddoc blue ([ab20922](https://github.com/wariox3/bario/commit/ab209223b0d1ebd8e25c60cb096ffdbe708287ce)), closes [#009ef7](https://github.com/wariox3/bario/issues/009ef7)
- **i18n:** signal-based i18n for erp and shared auth pages ([7f01149](https://github.com/wariox3/bario/commit/7f0114941da874801b1e95b019ab153b120f1c5f))
- **landing:** add floating WhatsApp button and refine surface tokens ([882d62c](https://github.com/wariox3/bario/commit/882d62ce5e51c7c73018278b972abd7c49e8f510))
- **landing:** add og.png for Open Graph link previews ([dff5d4c](https://github.com/wariox3/bario/commit/dff5d4cd63f0082183fa9a46032b4ef17dfa8f11))
- **landing:** add OG/Twitter meta tags and fix mobile nav CTA ([b6997bf](https://github.com/wariox3/bario/commit/b6997bf27f090133bf159afecea8954d86c5b90a))
- **landing:** redesign mobile auth buttons in hamburger panel ([1b45132](https://github.com/wariox3/bario/commit/1b45132d864daebafdd3506bcf709a761c78b149))
- **landing:** rewrite modules copy and add closing paragraph ([9003b58](https://github.com/wariox3/bario/commit/9003b58e330d7ed77ae1a17bd424c80b5797eedb))
- **layouts:** add mobile drawer navigation to workspace layout ([ba6bbd6](https://github.com/wariox3/bario/commit/ba6bbd6fdcbfb855f015ad1a7fa33337cb4ba4ff))
- **layout:** sidebar declarativo + apunta a /general/contactos (Pasos 4+5) ([718911e](https://github.com/wariox3/bario/commit/718911e1c512d6f043b1c73a28be03235f463377))
- **nav:** replace CTA with login/register buttons wired to environment.appUrl ([823bbe0](https://github.com/wariox3/bario/commit/823bbe02c059c6d5db4fff28e081007248673c54))
- **pos:** scaffold new app with full auth module and deploy config ([884ed36](https://github.com/wariox3/bario/commit/884ed36926c16c2ba84e305af7e2a841fd7a19c0))
- **pricing:** align plans with reference ERP feature matrix ([98d225d](https://github.com/wariox3/bario/commit/98d225d57a4aaef1437869d3a2a76debbccd65da))
- **styles:** migrar tipografía global a DM Sans ([4a5d2c6](https://github.com/wariox3/bario/commit/4a5d2c63fe9c93f6bc59f2f63006449a08b782b3))
- **tenant:** persist tenant slug in URL under /t/:tenantSlug ([6f4333c](https://github.com/wariox3/bario/commit/6f4333c36a3445542e0c16d1244335d59efaa4bb))
- **transporte:** scaffold new app with full auth module and deploy config ([655b054](https://github.com/wariox3/bario/commit/655b0541298f3ac71b878d94f37f1488c102c36b))
- **turnos:** scaffold new app with full auth module and deploy config ([058e126](https://github.com/wariox3/bario/commit/058e12657e94dc6f9e80b55497e7bc6d8dc3abb7))

### Bug Fixes

- **content:** update support hours from LUN–VIE to LUN–SAB ([ad35bb4](https://github.com/wariox3/bario/commit/ad35bb462e64ba0a030f96a694b4719dad8e6f32))
- **core:** corregir refresco de token cuando /me devuelve 401 ([6980688](https://github.com/wariox3/bario/commit/69806888a5c2f2afe07633da01f035fb36affd00))
- **cuenta:** chain me() after updatePerfil with switchMap ([760c137](https://github.com/wariox3/bario/commit/760c13703b1121f61870c71e441abc3bdddb869b))
- **cuenta:** expand perfil layout to full available width ([e7a12ce](https://github.com/wariox3/bario/commit/e7a12ceb3c7d9bbae1f22f33fb371ba4880012bd))
- **cuenta:** prevent expired token from poisoning login request ([be07a1f](https://github.com/wariox3/bario/commit/be07a1f789c95cea209cdf488504159d64173ffc))
- **cuenta:** remove duplicate GET usuario call on perfil page ([542b5f8](https://github.com/wariox3/bario/commit/542b5f816274e9fbd69f4328cdef1625a3df5d24))
- **cuenta:** update Usuario model and narrow seguridad password field ([54f0e88](https://github.com/wariox3/bario/commit/54f0e8860282e741ed60b40e8155b5579a6538ba))
- **erp:** autocomplete limpio post-invitación, rol_nombre desde backend y endpoint de baja corregido ([23eea88](https://github.com/wariox3/bario/commit/23eea88a46ee8d26740d65b87b51c89a9cab8e29))
- **erp:** centrar pill de clase en paso de plan y ajustes menores de estilos ([03bf9fd](https://github.com/wariox3/bario/commit/03bf9fd756e1651abb57253f518ea329896ffc98))
- **erp:** complete layout styles for forgot-password, reset-password and resend-verification ([49e1ca1](https://github.com/wariox3/bario/commit/49e1ca1bef9da9193872aee7fdeedfa78e248f90))
- **erp:** corregir cuentaUrl en environments de staging y producción ([dce29e5](https://github.com/wariox3/bario/commit/dce29e5c859ce3726924c92ace15b72289249d0a))
- **erp:** corregir textos i18n de contenedores y quitar nav account ([245ef2d](https://github.com/wariox3/bario/commit/245ef2d2aae7e0adc316967258181c7547742a23))
- **erp:** ocultar 'mis contenedores' del menú cuando ya estás en /contenedores ([9326da0](https://github.com/wariox3/bario/commit/9326da092f2441eee69aaa874bdbaf37e3e4c848))
- **i18n:** redistribute English hero headline to prevent word-wrap at large font sizes ([129bdc0](https://github.com/wariox3/bario/commit/129bdc0967de7b84b4fa4a83dddb56ca1611ee49))
- **landing:** corregir appUrl de staging a app.reddoc.uk ([f798880](https://github.com/wariox3/bario/commit/f79888064a57844ef4454ac2e066f19bd4ea4e5d))
- **landing:** move login/register into hamburger menu on mobile ([6edda54](https://github.com/wariox3/bario/commit/6edda54ec72cc1571f582bc5d443e92401bf4921))
- **landing:** scope mobile nav-hide rule to nav-tools only ([33244db](https://github.com/wariox3/bario/commit/33244db09da763ba3d92eef22f96fce33b5d50fe))
- **styles:** corregir color brand-muted a gris neutro [#7](https://github.com/wariox3/bario/issues/7)a8fa3 ([a652c38](https://github.com/wariox3/bario/commit/a652c3834daa0466764cea1ace78a026db3808bb)), closes [#7a8fa3](https://github.com/wariox3/bario/issues/7a8fa3) [#2a6098](https://github.com/wariox3/bario/issues/2a6098)

### Refactoring

- **auth:** migrate cuenta to cookie-based auth and consolidate shared logic into core ([73cc2fe](https://github.com/wariox3/bario/commit/73cc2fe90e3081699061a695b62c75e0c6016742))
- **core,ui:** centralize TurnstileComponent and migrate TokenRefreshService to signals ([5a1db0a](https://github.com/wariox3/bario/commit/5a1db0a359e2af3f533d2f8761f58b7b9e36af06))
- **core,ui:** centralize user avatar in UserAvatarService + lib-user-avatar ([24f1f29](https://github.com/wariox3/bario/commit/24f1f292a474084087a06a53989c4db6dae80252))
- **core:** centralize auth API endpoints in libs/core and remove per-app duplicates ([ca244c1](https://github.com/wariox3/bario/commit/ca244c1cff12a013b7c40bf33d6dbb4afc426010))
- **core:** centralize ReddocPreset in libs/core and remove per-app duplicates ([773739e](https://github.com/wariox3/bario/commit/773739e43269471cb396fb0ce81e652b67075889))
- **core:** centralize Usuario model in libs/core and remove per-app duplicates ([cfbe60c](https://github.com/wariox3/bario/commit/cfbe60c384414eb8abe31dbedbc80d1ebae57f4f))
- **core:** EntityFilterStorageService acepta storageKey directo (Paso 2) ([a25bbcc](https://github.com/wariox3/bario/commit/a25bbcc15f9e989cf8f3def596f3e6fbb4536fc6))
- **core:** framework limpio solo para documentos (Pasos 7+8+9 v2.0) ([2f5d782](https://github.com/wariox3/bario/commit/2f5d782d60fa023e211b8ffc56901171fae0d5a8))
- **cuenta:** eliminar selector de método y toggle de auto-renovación ([423a5d4](https://github.com/wariox3/bario/commit/423a5d419243a2b1ca04b93e281e0a5adaf5f258))
- **cuenta:** extraer PlanCardComponent y PlanStepperComponent ([0ad3c8c](https://github.com/wariox3/bario/commit/0ad3c8c7656fda029f121f92acaf1018f6f930c4))
- **cuenta:** migrate form submit errors from inline to toast ([ef41ffa](https://github.com/wariox3/bario/commit/ef41ffa358b7497308165f6f5213c73e213aba05))
- **cuenta:** pulir integración de wompi web checkout ([b4c385b](https://github.com/wariox3/bario/commit/b4c385bc8cd1b3d8933b7f75042dc62c3b84cce8))
- **erp:** migrar create-dialog de contenedores a clases Tailwind ([d7a7c38](https://github.com/wariox3/bario/commit/d7a7c38fc2f693346aab79f93e4343b6f3db43b7))
- **erp:** migrate register page from SCSS to Tailwind utilities ([c1c5374](https://github.com/wariox3/bario/commit/c1c53742eef4fa20bb9732e9a58fea55500ac123))
- **erp:** quitar general del MODULE_REGISTRY (Paso 6 migración v2.0) ([2c9b1a7](https://github.com/wariox3/bario/commit/2c9b1a74c8ca3c8e4633c2f2c2d7c772e44390e5))
- **erp:** reemplazar página /crear por diálogo y estandarizar botones ([42ed03e](https://github.com/wariox3/bario/commit/42ed03e15f7b952996110f323c62453d36e82e8b))
- **feature-base:** unificar botones del toolbar en un solo sistema de estilos ([cf07c50](https://github.com/wariox3/bario/commit/cf07c50091b5cb456ced6743e9f04c611c38dcde))
- framework configuracional vive en apps/erp, no en libs ([7cd0059](https://github.com/wariox3/bario/commit/7cd00591da3c2e7cd88faf806a3655f076f6f915))
- **modules:** replace tile grid with tabs attached to spotlight ([2b9a85c](https://github.com/wariox3/bario/commit/2b9a85cf86fc4df47eb5f67be9ab6aa7e2074bf8))
- **ui,styles:** centralize LoginComponent in libs/ui and Tailwind config in libs/styles ([6ee453f](https://github.com/wariox3/bario/commit/6ee453feacd5079b7fc1b6b1fe2d183fb61ebad0))
- **ui:** centralize remaining auth pages in libs/ui across all six apps ([5667bad](https://github.com/wariox3/bario/commit/5667bad8972f35c00bfd6ba5c78e964e46a80be5))

### Documentation

- actualizar CLAUDE.md y READMEs con la arquitectura híbrida v2.0 ([ec22af9](https://github.com/wariox3/bario/commit/ec22af9a4e923329c8ffc7b9e55c18dc6f32e43e))
- **architecture:** v2.0 — enfoque híbrido tras reflexión post-implementación ([daa9a0f](https://github.com/wariox3/bario/commit/daa9a0fda18aa7ee0b46c4c495e2d6b3b27cd10c))
- **cuenta:** pendientes a coordinar con backend para wompi ([f4e3d2a](https://github.com/wariox3/bario/commit/f4e3d2a0b160d498093cf80cd73b7063a98e6d35))
