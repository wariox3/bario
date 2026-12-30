export {
  BaseAuthService,
  AUTH_API_ENDPOINTS,
  AUTH_DEFAULT_SKIP_URLS,
} from './lib/auth/base-auth.service';
export type { AuthApiEndpoints } from './lib/auth/base-auth.service';
export { SesionNoConfirmadaError } from './lib/auth/auth.errors';
export {
  MFA_CODIGO_LARGO,
  MFA_CODIGO_RESPALDO_LARGO,
  MFA_CODIGO_VIGENCIA_SEGUNDOS,
  MFA_REENVIO_ESPERA_SEGUNDOS,
} from './lib/mfa/mfa.constants';
export { RelojMfa, crearRelojMfa } from './lib/mfa/reloj-mfa';
export { authGuard } from './lib/guards/auth.guard';
export { publicGuard } from './lib/guards/public.guard';
export { authInterceptor } from './lib/interceptors/auth.interceptor';
export { errorInterceptor } from './lib/interceptors/error.interceptor';
export { ERROR_TOAST, PAGE_CONTENT } from './lib/interceptors/error-http-context';
export { tenantInterceptor } from './lib/interceptors/tenant.interceptor';
export { catalogoCacheInterceptor } from './lib/interceptors/catalogo-cache.interceptor';
export type { PaginatedResponse } from './lib/models/pagination.model';
export type {
  BaseUsuario,
  Usuario,
  LoginMfaRequest,
  LoginRequest,
  LoginResult,
  MfaDesafio,
  MfaDesafioResponse,
  LoginGoogleRequest,
  AuthResponse,
  ResendVerificationRequest,
  RegisterRequest,
  RegisteredUser,
  RegisterResponse,
} from './lib/models/auth.model';
export { cuentaSinClave } from './lib/models/auth.model';
export { BaseHttpService, buildHttpParams } from './lib/services/base-http.service';
export type { ParamValue, RequestOptions } from './lib/services/base-http.service';
export { FileDownloadService } from './lib/http/file-download.service';
export type { FileDownloadOptions } from './lib/http/file-download.service';
export {
  imprimirBlob,
  parseFilename,
  triggerBrowserDownload,
} from './lib/http/file-download.utils';
export { CiudadService, CIUDAD_FUENTE, type CiudadFuente } from './lib/services/ciudad.service';
export type { Ciudad } from './lib/models/ciudad.model';
export { IdentificacionService } from './lib/services/identificacion.service';
export type { Identificacion } from './lib/models/identificacion.model';
export { TokenRefreshService } from './lib/services/token-refresh.service';
export { ToastService } from './lib/services/toast.service';
export { UserAvatarService } from './lib/services/user-avatar.service';
export { ReddocPreset } from './lib/theme/reddoc-preset';
export {
  ENVIRONMENT,
  CURRENT_APP,
  ROUTE_PATHS_TOKEN,
  AUTH_SERVICE,
  AUTH_SKIP_URLS,
  APP_BRANDING,
} from './lib/tokens';
export type {
  ReddocEnvironment,
  ReddocAppId,
  RoutePaths,
  AuthServiceContract,
  AppBranding,
} from './lib/tokens';
export {
  extractBlobErrorMessage,
  extractErrorMessage,
  isUnverifiedAccountError,
  parseApiError,
} from './lib/utils/error.utils';
export { getInitials, enmascararEmail, enmascararCelular } from './lib/utils/string.utils';
export {
  startOfToday,
  toIsoDate,
  fromIsoDate,
  aDate,
  FORMATO_FECHA,
  formatFechaCorta,
  formatFechaLarga,
  toHora,
  fromHora,
  daysBetween,
  addDays,
  formatHorario,
  formatRecencia,
  formatSegundos,
  anioMesDeIso,
  diasDelMes,
  INICIALES_DIA_SEMANA_ES,
} from './lib/utils/date.utils';
export type { DiaDelMes, AnioMes } from './lib/utils/date.utils';
export { formatTelefono } from './lib/utils/telefono.utils';
export {
  SEPARADOR_CORREOS,
  esCorreoValido,
  partirCorreos,
  unirCorreos,
  incluyeCorreo,
  agregarCorreo,
} from './lib/utils/correos.utils';
export type { PaisCelular, CelularPartido } from './lib/celular';
export {
  PAISES_CELULAR,
  CELULAR_E164,
  banderaEmoji,
  componerCelular,
  normalizarCelular,
  partirCelular,
} from './lib/celular';
export { formatCiudad } from './lib/utils/ciudad.utils';
export { formatCantidad, formatCop, toFiniteNumber } from './lib/utils/currency.utils';
export { formatBytes } from './lib/utils/format-bytes';
export {
  iniciarObservabilidad,
  provideObservabilidad,
  observabilidadInterceptor,
  recargarPorBloqueDiferido,
  SENTRY_PRODUCCION,
} from './lib/observabilidad';
export type { ObservabilidadOptions, SentryConfig } from './lib/observabilidad';
export {
  redondearMoneda,
  calcularImpuestosLinea,
  calcularResumen,
  aplicarDeltas,
} from './lib/calculo';
export type { TasaImpuesto, ImpuestoLinea, LineaCalculo, ResumenDocumento } from './lib/calculo';
export type {
  DocumentoListRowBase,
  DocumentoEstados,
  DocumentoReadBase,
  DocumentoPayloadBase,
  DocumentoDetalleReadBase,
  DocumentoDetallePayloadBase,
  DocumentoDetalleImpuestoRead,
  DocumentoImpuestoAgrupadoRead,
  DocumentoTotalesRead,
  CuentasCabecera,
} from './lib/documento';
export {
  DOCUMENT_TYPE_ID,
  DOCUMENTO_CLASE_ID,
  DOCUMENTO_DETALLE_DETALLE_MAX,
  ENTITY_DATA_GATEWAY,
  HttpEntityDataGateway,
  DocumentoDetalleService,
  documentoContactoToOption,
  impuestosAgrupadosToResumen,
  resumenDesdeCabecera,
  cuentasDesdeCabecera,
  lineasDesdeCabecera,
  cantidadDesdeCabecera,
  sumarCantidades,
  lineBruto,
  lineDescuento,
  lineBase,
  lineImpuesto,
  lineNeto,
  recomputeImpuestosLinea,
  precioUnitarioConImpuestos,
  precioUnitarioSinImpuestos,
  toLineaCalculo,
  tasasDelItem,
  comercialDetalleToFormValue,
  lineaReferenciaToFormValue,
  comercialDetalleToPayload,
  precioListaDeContacto,
  calcularPagos,
  CUENTA_BANCO_ENDPOINT,
  CUENTA_BANCO_TIPO_CAJA,
  DOCUMENTO_PAGO_ENDPOINT,
  DocumentoPagoService,
  pagoReadToFormValue,
  recortarPagos,
  capacidadesDocumento,
  CAPACIDADES_DOCUMENTO_VACIAS,
  DIAN_DOCUMENT_URL,
  posDocumentoToFormValue,
  posDocumentoToPayload,
  alcanceImpresion,
  UMBRAL_CONFIRMACION_IMPRESION,
} from './lib/documento';
export type { AlcanceImpresion } from './lib/documento';
export type {
  DetalleLoteRead,
  DetalleLotePayload,
  EstadoLotes,
  LoteLinea,
  ExistenciaLoteDisponible,
  LoteOpcion,
  LotePendiente,
  ModoLotes,
} from './lib/documento';
export {
  estadoLotes,
  lotesConCantidad,
  lotesDelPayload,
  lotesDesdeRead,
  lotesToPayload,
  lotesSugeridos,
  normalizarCodigoLote,
  repartirFefo,
  sumaLotes,
  LoteService,
} from './lib/documento';
export type {
  EntityKind,
  InventoryEffect,
  DocumentCapabilities,
  DocumentElectronicoConfig,
  EditableRowContext,
  EntityRoutes,
  DocumentEntityConfig,
  EntityConfig,
  ModuleConfig,
  DocumentTypeId,
  DocumentTypeKey,
  EntityDataGateway,
  DocumentoContactoRead,
  ComercialDetalleRead,
  ComercialDetallePayload,
  ComercialDetalleFormRawValue,
  PagoRead,
  PagoPayload,
  PagoFormRawValue,
  CapacidadesDocumento,
  PagoCalculable,
  ResumenPagos,
  PosDocumentoRead,
  PosDocumentoPayload,
  PosDocumentoValores,
} from './lib/documento';
export {
  clasificarEmision,
  DocumentoElectronicoEmisionService,
  DocumentoElectronicoErrorService,
  RUTAS_EMISION_GENERAL,
  vencimientoAnteriorAFecha,
  extractDocumentoId,
} from './lib/documento';
export type {
  DocumentoElectronicoError,
  DocumentoPorEmitir,
  EmitirResultado,
  ResultadoEmision,
  RutasEmision,
} from './lib/documento';
export type { Item, ItemImpuesto, ItemPayload, ItemOption, ItemApiRow } from './lib/item';
export { ITEM_SELECCIONAR_ENDPOINT, toItemOption, ItemService } from './lib/item';
export type { PrecioDetalle, PrecioDetalleApi, PrecioDetallePayload } from './lib/precio';
export {
  toPrecioDetalle,
  precioDetalleToItemOption,
  toPrecioDetallePayload,
  PrecioDetalleService,
} from './lib/precio';
export {
  toProgramacionFecha,
  esColumnaFestiva,
  esColumnaSabado,
  FestivoService,
} from './lib/calendario';
export type { ProgramacionFecha, Festivo } from './lib/calendario';
export type { ApiError, ApiErrorResponse } from './lib/utils/error.utils';
export { ForbiddenPageStore } from './lib/errors/forbidden-page.store';
export {
  I18nService,
  provideI18n,
  SUPPORTED_LANGS,
  DEFAULT_LANG,
  REDDOC_PRIMENG_ES,
} from './lib/i18n';
export type { Lang } from './lib/i18n';
export {
  TenantService,
  tenantGuard,
  tenantAccessGuard,
  tenantSlugMatchGuard,
  clearTenantGuard,
  rootRedirectGuard,
  TENANT_SCOPED,
  LAST_TENANT_KEY,
  TENANT_ROUTES,
  ContenedorService,
  MODULE_ACCESS_PREFIX,
  readModuleAccessFlags,
  administraContenedor,
  accesoFlag,
  APLICACION_ACCESO,
  rutaSinTenant,
  aplicacionesDeInvitacion,
} from './lib/tenant';
export type {
  AccesoFlagName,
  ContenedorAccesoId,
  TenantSlug,
  ContenedorAccess,
  TenantRoutes,
  IngresarContenedorResponse,
  UpdateContenedorRequest,
  UpdateContenedorResponse,
  Contenedor,
  MembresiaContenedor,
  TransferirContenedorRequest,
  ContenedorDetalle,
  ContenedorEstado,
  ContenedorEstadoResponse,
  ContenedorAccesoFlags,
  ContenedorMember,
  ContenedorMembersResponse,
  ContenedorInvitacion,
  ContenedorInvitacionEstado,
  ContenedorInvitacionPendiente,
  ContenedorInvitacionesPendientesResponse,
  InvitacionRecibida,
  InvitacionesRecibidasResponse,
  SendInviteRequest,
  Aplicacion,
  UsuarioClienteAplicacion,
  ContenedoresResponse,
  CreateContenedorRequest,
  UserSearchResult,
} from './lib/tenant';
export {
  ErpSelectDataService,
  SELECT_ENDPOINTS,
  catalogoCompartido,
  CatalogoCacheService,
  CATALOGO_TTL_MS,
  buildContactoLabel,
  asesorLabel,
  resolucionDesdeRead,
  resolucionLabel,
  resolucionTexto,
  RESOLUCION_ACTIVA_PARAMS,
} from './lib/data';
export type { CatalogoCompartidoOptions, ErpSelectOption, ResolucionRead } from './lib/data';
export * from './lib/data-list';
export * from './lib/plans';
export { normalizeHttpError, classifyStatus, NON_FIELD_KEY } from './lib/utils/error-normalizer';
export type { NormalizedError, ApiErrorKind } from './lib/utils/error-normalizer';
export { applyServerErrors, clearServerError } from './lib/utils/form-errors';
export type { ServerFieldMap, ApplyServerErrorsResult } from './lib/utils/form-errors';
export { FormErrorService } from './lib/services/form-error.service';
export {
  CONTACTO_ACTIVO_PARAMS,
  ConsultaDianService,
  IDENTIFICACIONES_NUMERICAS,
  TIPO_PERSONA,
  calcularDigitoVerificacion,
  construirNombreCorto,
  datosDeConsultaDian,
  esIdentificacionNumerica,
  numeroIdentificacionUnicoValidator,
  formatoIdentificacionValidator,
} from './lib/contacto';
export type {
  ConsultaDianRequest,
  ConsultaDianResponse,
  DatosConsultaDian,
  NombresInput,
  NumeroIdentificacionSnapshot,
  ValidarIdentificacion,
} from './lib/contacto';
export { MODELO, PERMISO_APPS, ModelPermissionsService } from './lib/permisos';
export type { ActionPredicate, ModelGrants, ModeloId, PermissionAction } from './lib/permisos';
export { ConfiguracionUsuarioService } from './lib/configuracion-usuario/configuracion-usuario.service';
export {
  ConfiguracionUsuarioStore,
  coincideConOpcion,
  configuracionUsuarioResolver,
} from './lib/configuracion-usuario/configuracion-usuario.store';
export type { EstadoConfiguracionUsuario } from './lib/configuracion-usuario/configuracion-usuario.store';
export type {
  ConfiguracionUsuarioPayload,
  ConfiguracionUsuarioRead,
} from './lib/configuracion-usuario/configuracion-usuario.model';
