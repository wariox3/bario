import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { AUTH_SERVICE, I18nService, enmascararEmail, extractErrorMessage } from '@reddoc/core';
import { TurnstileComponent } from '../../turnstile/turnstile.component';
import type { AuthTranslationsHost } from '../i18n';

/**
 * «Crear contraseña» para las cuentas que entran con Google y no tienen una
 * (`tiene_clave: false` en `/seguridad/me/`).
 *
 * Manda el enlace de `recuperar-clave` al correo de la propia sesión: la persona no
 * teclea nada, y crearla exige controlar ese correo, igual que recuperarla. El
 * enlace abre la página de restablecer clave que ya existe.
 *
 * `motivo` dice por qué se abre (desactivar el MFA, transferir…); sin él, es la
 * entrada directa desde la página de seguridad.
 *
 * Errores: la validación (400, el captcha) se pinta en el diálogo; el resto lo avisa
 * el interceptor con su toast, así que no se repite acá.
 */
@Component({
  selector: 'lib-crear-clave-dialog',
  standalone: true,
  imports: [DialogModule, ButtonModule, TurnstileComponent],
  templateUrl: './crear-clave-dialog.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CrearClaveDialogComponent {
  private readonly authService = inject(AUTH_SERVICE);
  private readonly turnstile = viewChild(TurnstileComponent);
  protected readonly t = inject<I18nService<AuthTranslationsHost>>(I18nService).t;

  readonly visible = input(false);
  /** Por qué se pide la clave; se muestra antes de la explicación. */
  readonly motivo = input<string | null>(null);
  readonly visibleChange = output<boolean>();

  protected readonly captchaToken = signal<string | null>(null);
  protected readonly isSending = signal(false);
  protected readonly enviado = signal(false);
  protected readonly errorMessage = signal<string | null>(null);

  private readonly email = computed(() => this.authService.currentUser()?.email ?? null);
  protected readonly destino = computed(() => {
    const email = this.email();
    return email ? enmascararEmail(email) : null;
  });

  constructor() {
    // Cada apertura empieza de cero: un «Revisa tu correo» viejo no debe reaparecer.
    effect(() => {
      if (!this.visible()) return;
      this.enviado.set(false);
      this.errorMessage.set(null);
    });
  }

  protected enviar(): void {
    const email = this.email();
    const captcha = this.captchaToken();
    if (!email || !captcha || this.isSending()) return;

    this.isSending.set(true);
    this.errorMessage.set(null);

    this.authService.forgotPassword(email, captcha).subscribe({
      next: () => {
        this.isSending.set(false);
        this.enviado.set(true);
        this.reiniciarCaptcha();
      },
      error: (err: unknown) => {
        this.isSending.set(false);
        this.reiniciarCaptcha();
        const status = err instanceof HttpErrorResponse ? err.status : 0;
        if (status === 400 || status === 422) {
          this.errorMessage.set(extractErrorMessage(err, this.t().auth.crearClave.errors.generic));
        }
      },
    });
  }

  protected cerrar(): void {
    if (this.isSending()) return;
    this.visibleChange.emit(false);
  }

  /** El token de Turnstile es de un solo uso: tras cada intento hay que pedir otro. */
  private reiniciarCaptcha(): void {
    this.captchaToken.set(null);
    this.turnstile()?.reset();
  }
}
