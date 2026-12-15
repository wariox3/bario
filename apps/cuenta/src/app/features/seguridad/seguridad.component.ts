import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { ToastService, cuentaSinClave } from '@reddoc/core';
import { CrearClaveDialogComponent } from '@reddoc/ui';
import { AuthService } from '../auth/services/auth.service';
import { AccesosCardComponent } from './components/accesos-card/accesos-card.component';
import { CambiarPasswordDialogComponent } from './components/cambiar-password-dialog/cambiar-password-dialog.component';
import { MfaMetodosCardComponent } from './components/mfa-metodos-card/mfa-metodos-card.component';
import { MfaMetodoFila } from './models/mfa-metodo.model';

@Component({
  selector: 'app-seguridad',
  standalone: true,
  imports: [
    ButtonModule,
    AccesosCardComponent,
    CambiarPasswordDialogComponent,
    CrearClaveDialogComponent,
    MfaMetodosCardComponent,
  ],
  templateUrl: './seguridad.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SeguridadComponent {
  private readonly toast = inject(ToastService);
  private readonly authService = inject(AuthService);

  readonly dialogVisible = signal(false);
  readonly crearClaveVisible = signal(false);

  /** Cuenta registrada con Google: no hay clave que cambiar, hay que crearla. */
  readonly sinClave = computed(() => cuentaSinClave(this.authService.currentUser()));

  /** «Cambiar contraseña», o «Crear contraseña» si la cuenta todavía no tiene. */
  openDialog(): void {
    if (this.sinClave()) {
      this.crearClaveVisible.set(true);
      return;
    }
    this.dialogVisible.set(true);
  }

  onMfaActivado(fila: MfaMetodoFila): void {
    this.toast.success(
      'Verificación activada',
      `A partir de ahora te pediremos un código de ${fila.nombre.toLowerCase()} al iniciar sesión.`,
    );
  }

  onMfaDesactivado(fila: MfaMetodoFila): void {
    this.toast.success(
      'Verificación desactivada',
      `Ya no te pediremos el código de ${fila.nombre.toLowerCase()} al iniciar sesión.`,
    );
  }
}
