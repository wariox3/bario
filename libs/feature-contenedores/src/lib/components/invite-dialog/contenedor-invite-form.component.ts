import {
  Component,
  DestroyRef,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subject, of } from 'rxjs';
import { catchError, switchMap, tap } from 'rxjs/operators';
import {
  AutoComplete,
  AutoCompleteCompleteEvent,
  AutoCompleteSelectEvent,
  AutoCompleteModule,
} from 'primeng/autocomplete';
import { ButtonModule } from 'primeng/button';
import {
  Contenedor,
  ContenedorService,
  extractErrorMessage,
  getInitials,
  I18nService,
  type Aplicacion,
  ToastService,
  UserSearchResult,
} from '@reddoc/core';
import { AplicacionesSelectorComponent } from '@reddoc/ui';
import type { ContenedoresTranslationsHost } from '../../i18n';

@Component({
  selector: 'lib-contenedor-invite-form',
  standalone: true,
  imports: [FormsModule, ButtonModule, AutoCompleteModule, AplicacionesSelectorComponent],
  templateUrl: './contenedor-invite-form.component.html',
})
export class ContenedorInviteFormComponent {
  private readonly contenedorService = inject(ContenedorService);
  private readonly toastService = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly i18n = inject<I18nService<ContenedoresTranslationsHost>>(I18nService);

  protected readonly t = this.i18n.t;

  readonly contenedor = input<Contenedor | null>(null);
  readonly invited = output<void>();

  private readonly autocomplete = viewChild.required(AutoComplete);

  readonly autocompleteValue = signal<UserSearchResult | string>('');
  readonly selectedUser = computed(() => {
    const v = this.autocompleteValue();
    return typeof v === 'object' && v !== null ? v : null;
  });

  readonly userSuggestions = signal<UserSearchResult[]>([]);
  readonly isSearching = signal(false);
  readonly isSending = signal(false);

  readonly aplicaciones = signal<readonly Aplicacion[]>([]);
  /** Aplicaciones con las que entra la persona. Arranca vacío: se asigna lo que se marque. */
  readonly selectedAplicacionIds = signal<readonly number[]>([]);
  readonly isLoadingAplicaciones = signal(false);

  /** Términos tecleados; la última consulta gana. */
  private readonly search$ = new Subject<string>();

  constructor() {
    // `switchMap` cancela la búsqueda en vuelo al llegar un término nuevo: sin él,
    // la respuesta de un prefijo corto puede llegar tarde y pisar la del completo.
    this.search$
      .pipe(
        tap(() => this.isSearching.set(true)),
        switchMap((query) =>
          this.contenedorService
            .searchUsers(query)
            .pipe(catchError(() => of<UserSearchResult[]>([]))),
        ),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((results) => {
        this.userSuggestions.set([...results]);
        this.isSearching.set(false);
      });

    // Las aplicaciones son un catálogo global del schema público: se cargan una
    // sola vez. Al cambiar de contenedor se descarta lo elegido.
    effect(() => {
      this.contenedor();
      this.selectedAplicacionIds.set([]);
    });

    // Si falla, el interceptor ya avisó: la grilla queda vacía y se puede invitar sin aplicaciones.
    this.isLoadingAplicaciones.set(true);
    this.contenedorService
      .getAplicaciones()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (aplicaciones) => {
          this.aplicaciones.set(aplicaciones);
          this.isLoadingAplicaciones.set(false);
        },
        error: () => {
          this.aplicaciones.set([]);
          this.isLoadingAplicaciones.set(false);
        },
      });
  }

  userInitials(user: UserSearchResult): string {
    return getInitials(user.nombre_corto || user.email);
  }

  searchUsers(event: AutoCompleteCompleteEvent): void {
    if (event.query.length < 3) {
      this.userSuggestions.set([]);
      return;
    }
    this.search$.next(event.query);
  }

  onUserSelected(event: AutoCompleteSelectEvent): void {
    this.autocompleteValue.set(event.value as UserSearchResult);
  }

  onSubmit(): void {
    const c = this.contenedor();
    const user = this.selectedUser();
    if (!c || !user || this.isSending()) return;

    this.isSending.set(true);
    const aplicacionIds = this.selectedAplicacionIds();
    this.contenedorService
      .sendInvitation({
        cliente_id: c.cliente_id,
        usuario_id: user.id,
        ...(aplicacionIds.length > 0 ? { aplicacion_ids: aplicacionIds } : {}),
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.isSending.set(false);
          const toasts = this.t().contenedores.invite.toasts.sent;
          this.toastService.success(toasts.title, toasts.desc);
          this.autocompleteValue.set('');
          this.userSuggestions.set([]);
          this.selectedAplicacionIds.set([]);
          this.autocomplete().clear();
          this.invited.emit();
        },
        error: (err) => {
          this.isSending.set(false);
          const toasts = this.t().contenedores.invite.toasts.sendError;
          this.toastService.error(toasts.title, extractErrorMessage(err, toasts.desc));
        },
      });
  }
}
