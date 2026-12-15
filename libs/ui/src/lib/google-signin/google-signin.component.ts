import {
  Component,
  ElementRef,
  NgZone,
  afterNextRender,
  computed,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { ENVIRONMENT } from '@reddoc/core';

/** Lo que usamos de Google Identity Services. Ver `developers.google.com/identity/gsi/web`. */
interface GoogleCredentialResponse {
  /** El ID token (JWT). Es lo que se manda al backend como `credencial`. */
  credential: string;
}

interface GoogleAccountsId {
  initialize(config: {
    client_id: string;
    callback: (respuesta: GoogleCredentialResponse) => void;
    ux_mode?: 'popup' | 'redirect';
  }): void;
  renderButton(
    contenedor: HTMLElement,
    opciones: {
      type: 'standard' | 'icon';
      theme?: 'outline' | 'filled_blue' | 'filled_black';
      size?: 'large' | 'medium' | 'small';
      text?: 'signin_with' | 'signup_with' | 'continue_with';
      shape?: 'rectangular' | 'pill';
      logo_alignment?: 'left' | 'center';
      width?: number;
      locale?: string;
    },
  ): void;
}

declare global {
  interface Window {
    google?: { accounts?: { id?: GoogleAccountsId } };
  }
}

/** El script de Google no cargó: bloqueador de anuncios, red caída o CSP. */
export class ScriptGoogleNoCargoError extends Error {
  constructor() {
    super('No se pudo cargar el script de Google Identity Services.');
    this.name = 'ScriptGoogleNoCargoError';
  }
}

const GOOGLE_GSI_SCRIPT_URL = 'https://accounts.google.com/gsi/client';
/** Google no pinta el botón más ancho que esto (y el contenedor de auth mide igual). */
const ANCHO_MAXIMO = 400;

/**
 * Botón «Continuar con Google». Solo entrega el ID token: quien lo usa decide qué
 * hacer con él (`AUTH_SERVICE.loginGoogle`).
 *
 * **Por qué hay dos botones apilados.** El de Google es un iframe con medidas propias
 * (40px, radio de 4px) que no se pueden cambiar. El que se ve es el nuestro, con las
 * medidas de `.p-button-fluid` (43px, radio de 7px, `0.9rem`), y el de Google va
 * encima, transparente y estirado a toda el área: es el que recibe el clic y el foco de
 * teclado, y el que abre el popup. Las APIs de Google que sí aceptan un botón propio
 * (`oauth2.initCodeClient`/`initTokenClient`) entregan un código o un access token, no
 * el ID token que verifica el backend.
 *
 * Sin `googleClientId` en `ENVIRONMENT` no carga nada ni ocupa espacio. Si el script no
 * carga (un bloqueador, por ejemplo) se oculta y `disponible()` pasa a `false`, para que
 * quien lo usa oculte también su separador. El login con contraseña sigue igual.
 */
@Component({
  selector: 'lib-google-signin',
  standalone: true,
  template: `
    <div
      class="group relative h-[43px] w-full"
      [class.pointer-events-none]="deshabilitado()"
      [class.opacity-60]="deshabilitado()"
    >
      <div
        aria-hidden="true"
        class="flex h-full w-full items-center justify-center gap-2.5 rounded-[7px] border border-[rgba(20,48,73,0.16)] bg-white text-[0.9rem] font-semibold tracking-[-0.01em] text-brand-text transition-[background-color,border-color,box-shadow] duration-150 group-hover:border-[rgba(20,48,73,0.28)] group-hover:bg-[rgba(20,48,73,0.02)] group-focus-within:ring-2 group-focus-within:ring-brand-blue/40"
      >
        <svg class="h-[18px] w-[18px] shrink-0" viewBox="0 0 48 48">
          <path
            fill="#EA4335"
            d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
          />
          <path
            fill="#4285F4"
            d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
          />
          <path
            fill="#FBBC05"
            d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
          />
          <path
            fill="#34A853"
            d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
          />
        </svg>
        <span>{{ etiqueta() }}</span>
      </div>

      <!-- El de Google: invisible pero encima. El scale-y cubre los 43px con su iframe de 40. -->
      <div
        #contenedor
        class="absolute inset-0 flex scale-y-110 items-center justify-center overflow-hidden opacity-0"
      ></div>
    </div>
  `,
  host: { class: 'block w-full', '[class.hidden]': '!clientId || !disponible()' },
})
export class GoogleSigninComponent {
  private readonly zone = inject(NgZone);
  readonly clientId = inject(ENVIRONMENT).googleClientId;

  /** Lo que dice el botón: «Continuar con Google», «Registrarse con Google»… */
  readonly etiqueta = input.required<string>();
  /**
   * Apaga el botón mientras hay una petición en vuelo o falta un requisito. Igual quien
   * lo usa debe ignorar `credencial` en ese estado: no confía solo en la vista.
   */
  readonly deshabilitado = input(false);

  /** El ID token de Google, listo para `loginGoogle({ credencial })`. */
  readonly credencial = output<string>();

  private readonly fallo = signal(false);
  /** `false` si el script de Google no cargó: no hay botón que mostrar. */
  readonly disponible = computed(() => !this.fallo());

  private readonly contenedor = viewChild.required<ElementRef<HTMLElement>>('contenedor');

  constructor() {
    afterNextRender(() => {
      const clientId = this.clientId;
      if (!clientId) return;
      cargarScript()
        .then((gsi) => {
          gsi.initialize({
            client_id: clientId,
            ux_mode: 'popup',
            // Google llama esto desde su iframe: se vuelve a la zona para que la
            // navegación posterior no corra fuera de Angular.
            callback: ({ credential }) => this.zone.run(() => this.credencial.emit(credential)),
          });
          const contenedor = this.contenedor().nativeElement;
          // Invisible: el texto y el idioma no se ven, solo importa que cubra el área.
          gsi.renderButton(contenedor, {
            type: 'standard',
            size: 'large',
            text: 'continue_with',
            width: Math.min(contenedor.clientWidth || ANCHO_MAXIMO, ANCHO_MAXIMO),
          });
        })
        .catch(() => this.fallo.set(true));
    });
  }
}

let cargaEnCurso: Promise<GoogleAccountsId> | null = null;

/** Una sola carga por página: login y registro comparten el mismo script. */
function cargarScript(): Promise<GoogleAccountsId> {
  const yaCargado = window.google?.accounts?.id;
  if (yaCargado) return Promise.resolve(yaCargado);

  cargaEnCurso ??= new Promise<GoogleAccountsId>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = GOOGLE_GSI_SCRIPT_URL;
    script.async = true;
    script.defer = true;
    script.onload = () => {
      const gsi = window.google?.accounts?.id;
      if (gsi) resolve(gsi);
      else reject(new ScriptGoogleNoCargoError());
    };
    script.onerror = () => {
      // Se permite reintentar en la próxima visita a la página.
      cargaEnCurso = null;
      script.remove();
      reject(new ScriptGoogleNoCargoError());
    };
    document.head.appendChild(script);
  });
  return cargaEnCurso;
}
