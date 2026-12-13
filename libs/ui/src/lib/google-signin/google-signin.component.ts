import {
  Component,
  ElementRef,
  NgZone,
  afterNextRender,
  effect,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { ENVIRONMENT, I18nService } from '@reddoc/core';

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
      text?: GoogleSigninTexto;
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

export type GoogleSigninTexto = 'signin_with' | 'signup_with' | 'continue_with';

/** El script de Google no cargó: bloqueador de anuncios, red caída o CSP. */
export class ScriptGoogleNoCargoError extends Error {
  constructor() {
    super('No se pudo cargar el script de Google Identity Services.');
    this.name = 'ScriptGoogleNoCargoError';
  }
}

const GOOGLE_GSI_SCRIPT_URL = 'https://accounts.google.com/gsi/client';
/** Google no pinta el botón más ancho que esto. */
const ANCHO_MAXIMO = 400;

/**
 * Botón «Iniciar sesión con Google». Solo entrega el ID token: quien lo usa decide qué
 * hacer con él (`AUTH_SERVICE.loginGoogle`).
 *
 * Sin `googleClientId` en `ENVIRONMENT` no carga nada ni ocupa espacio. Si el script no
 * carga (un bloqueador, por ejemplo) el botón simplemente no aparece: el login con
 * contraseña sigue disponible y no hay nada que la persona pueda hacer al respecto.
 *
 * El botón lo dibuja Google en un iframe, así que no se puede deshabilitar: quien lo usa
 * debe ignorar `credencial` mientras tenga una petición en vuelo.
 */
@Component({
  selector: 'lib-google-signin',
  standalone: true,
  template: `<div #contenedor class="flex min-h-10 w-full justify-center"></div>`,
  host: { class: 'block w-full', '[class.hidden]': '!clientId' },
})
export class GoogleSigninComponent {
  private readonly zone = inject(NgZone);
  private readonly lang = inject(I18nService).lang;
  readonly clientId = inject(ENVIRONMENT).googleClientId;

  readonly texto = input<GoogleSigninTexto>('signin_with');

  /** El ID token de Google, listo para `loginGoogle({ credencial })`. */
  readonly credencial = output<string>();

  private readonly contenedor = viewChild.required<ElementRef<HTMLElement>>('contenedor');
  private readonly listo = signal(false);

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
          this.listo.set(true);
        })
        .catch(() => {
          // Ver la cabecera: sin script no hay botón y el resto del login sigue igual.
        });
    });

    // Se vuelve a pintar al cambiar el idioma: el texto del botón lo pone Google.
    effect(() => {
      if (!this.listo()) return;
      const contenedor = this.contenedor().nativeElement;
      contenedor.replaceChildren();
      window.google?.accounts?.id?.renderButton(contenedor, {
        type: 'standard',
        theme: 'outline',
        size: 'large',
        shape: 'rectangular',
        logo_alignment: 'center',
        text: this.texto(),
        width: Math.min(contenedor.clientWidth || ANCHO_MAXIMO, ANCHO_MAXIMO),
        locale: this.lang(),
      });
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
