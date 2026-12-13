import { InjectionToken, Signal } from '@angular/core';
import { Observable } from 'rxjs';
import {
  BaseUsuario,
  LoginGoogleRequest,
  LoginMfaRequest,
  LoginRequest,
  LoginResult,
  RegisterRequest,
  RegisterResponse,
  ResendVerificationRequest,
} from './models/auth.model';
import type { SentryConfig } from './observabilidad';

/**
 * Apps del monorepo alcanzables desde el app-switcher. Es el id estable de cada
 * app: se usa como clave de i18n, para excluir la app actual de su propia lista
 * (`CURRENT_APP`) y para resolver su URL en `ReddocEnvironment`.
 */
export type ReddocAppId = 'erp' | 'turnos' | 'pos';

export interface ReddocEnvironment {
  apiUrl: string;
  turnstileSiteKey: string;
  /**
   * Client ID (OAuth, tipo web) de «Iniciar sesión con Google». Es público. Ausente =
   * el botón no se muestra. Cada origen que lo use (puerto de dev, dominio de staging y
   * prod) tiene que estar en los *Authorized JavaScript origins* del cliente en Google
   * Cloud; si no, Google responde `origin_mismatch`.
   */
  googleClientId?: string;
  landingUrl?: string;
  cuentaUrl?: string;
  /** URLs de las apps hermanas. Ausente = esa app no se muestra en el switcher. */
  erpUrl?: string;
  turnosUrl?: string;
  posUrl?: string;
  wompiPublicKey?: string;
  /**
   * Origen al que Wompi va a devolver al usuario tras el checkout (`redirect-url`).
   * El WAF de Wompi rechaza `localhost`, entonces en dev hay que apuntar a un
   * dominio público HTTPS aceptado por el comercio. Si no está seteado, cae a
   * `window.location.origin`.
   */
  wompiRedirectOrigin?: string;
  /** Reporte de errores a Sentry. Ausente = apagado (desarrollo local). */
  sentry?: SentryConfig;
  /**
   * La consulta DIAN de contactos responde con un ejemplo en vez de ir al
   * backend, que solo la resuelve en producción. Ausente = consulta real.
   */
  consultaDianSimulada?: boolean;
}

export interface RoutePaths {
  auth: {
    login: string;
    register: string;
    forgotPassword: string;
    resetPassword: string;
    resendVerification: string;
    verifyEmail: string;
  };
  dashboard: { root: string };
}

export interface AuthServiceContract {
  readonly currentUser: Signal<BaseUsuario | null>;
  isAuthenticated: () => boolean;
  refresh: () => Observable<unknown>;
  clearSession: () => void;
  login: (data: LoginRequest) => Observable<LoginResult<BaseUsuario>>;
  loginGoogle: (data: LoginGoogleRequest) => Observable<LoginResult<BaseUsuario>>;
  loginMfa: (data: LoginMfaRequest) => Observable<BaseUsuario | null>;
  loginMfaReenviar: (mfaToken: string) => Observable<void>;
  register: (data: RegisterRequest) => Observable<RegisterResponse>;
  forgotPassword: (email: string, captchaToken?: string) => Observable<void>;
  resetPassword: (token: string, password: string, captchaToken?: string) => Observable<void>;
  resendVerification: (data: ResendVerificationRequest) => Observable<void>;
  verifyEmail: (token: string) => Observable<void>;
}

export interface AppBranding {
  appName: string;
  tagline?: string;
}

export const ENVIRONMENT = new InjectionToken<ReddocEnvironment>('ReddocEnvironment');
/** Id de la app en la que corre este bundle. Lo provee cada `app.config.ts`. */
export const CURRENT_APP = new InjectionToken<ReddocAppId>('CurrentApp');
export const ROUTE_PATHS_TOKEN = new InjectionToken<RoutePaths>('RoutePaths');
export const AUTH_SERVICE = new InjectionToken<AuthServiceContract>('AuthService');
export const AUTH_SKIP_URLS = new InjectionToken<string[]>('AuthSkipUrls');
export const APP_BRANDING = new InjectionToken<AppBranding>('AppBranding');
