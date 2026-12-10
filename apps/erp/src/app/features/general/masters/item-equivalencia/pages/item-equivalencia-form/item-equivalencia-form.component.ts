import { Component, DestroyRef, type OnInit, computed, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import {
  ErpContactoSelectComponent,
  FieldErrorComponent,
  FocusInvalidDirective,
  PageActionsComponent,
} from '@reddoc/ui';
import {
  FormErrorService,
  I18nService,
  ToastService,
  type ErpSelectOption,
  type ItemOption,
} from '@reddoc/core';
import { BreadcrumbComponent, type BreadcrumbItem } from '@reddoc/feature-base';
import { ErpItemAutocompleteComponent } from '@erp/core/components/item-autocomplete/erp-item-autocomplete.component';
import { masterNav } from '@erp/core/erp-modules';
import type { AppDict } from '@erp/i18n';
import { ItemEquivalenciaService } from '../../item-equivalencia.service';
import { ITEM_EQUIVALENCIA_SEGMENT, PROVEEDOR_PARAMS } from '../../item-equivalencia.constants';
import { formValueToPayload, itemEquivalenciaToFormValue } from '../../item-equivalencia.mapper';

/**
 * Formulario de alta/edición de una equivalencia de ítem.
 *
 * La misma página cubre crear y editar: sin `:id` → alta; con `:id` → edición
 * (el id llega por `withComponentInputBinding`). El par proveedor + código es
 * único y el ítem no puede estar inactivo: lo valida el backend y lo devuelve
 * como `detail`, que `FormErrorService` avisa en toast.
 */
@Component({
  selector: 'app-item-equivalencia-form',
  standalone: true,
  imports: [
    FocusInvalidDirective,
    ReactiveFormsModule,
    BreadcrumbComponent,
    ButtonModule,
    InputTextModule,
    FieldErrorComponent,
    PageActionsComponent,
    ErpContactoSelectComponent,
    ErpItemAutocompleteComponent,
  ],
  templateUrl: './item-equivalencia-form.component.html',
  styleUrl: './item-equivalencia-form.component.scss',
})
export class ItemEquivalenciaFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly service = inject(ItemEquivalenciaService);
  private readonly toast = inject(ToastService);
  private readonly formErrors = inject(FormErrorService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly i18n = inject<I18nService<AppDict>>(I18nService);

  protected readonly t = this.i18n.t;

  private readonly nav = masterNav(ITEM_EQUIVALENCIA_SEGMENT);

  /** Id de la equivalencia a editar (route param `:id`). Ausente en modo alta. */
  readonly id = input<string>();

  protected readonly isEditMode = computed(() => !!this.id());
  protected readonly isSaving = signal(false);

  protected readonly proveedorParams = PROVEEDOR_PARAMS;

  protected readonly breadcrumbItems = computed<readonly BreadcrumbItem[]>(() =>
    this.nav.crumbs(this.t().entities.itemEquivalencia.name, {
      label: this.isEditMode() ? this.t().common.actions.edit : this.t().common.actions.new,
    }),
  );

  protected readonly form = this.fb.group({
    contacto: this.fb.control<ErpSelectOption | null>(null, Validators.required),
    codigo: this.fb.control<string>('', [Validators.required, Validators.maxLength(100)]),
    descripcion: this.fb.control<string>('', [Validators.maxLength(300)]),
    item: this.fb.control<ItemOption | null>(null, Validators.required),
  });

  ngOnInit(): void {
    const id = this.id();
    if (id) this.loadEquivalencia(Number(id));
  }

  protected onSubmit(): void {
    if (this.form.invalid || this.form.pending || this.isSaving()) return;
    this.isSaving.set(true);

    const toasts = this.t().entities.itemEquivalencia.form.toasts;
    const id = this.id();
    const payload = formValueToPayload(this.form.getRawValue());
    const operation = id ? this.service.update(Number(id), payload) : this.service.create(payload);

    operation.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (saved) => {
        this.isSaving.set(false);
        const ok = id ? toasts.editSuccess : toasts.createSuccess;
        this.toast.success(ok.title, ok.desc);
        // Guardar termina en la ficha, para revisar lo que quedó almacenado. En alta
        // el id sale de la respuesta del backend; si no viniera, se cae a la lista.
        const savedId = id ? Number(id) : saved?.id;
        if (savedId == null) {
          this.nav.ir();
          return;
        }
        this.nav.ir('detalle', savedId);
      },
      error: (err: unknown) => {
        this.isSaving.set(false);
        const fail = id ? toasts.editError : toasts.createError;
        this.formErrors.handle(this.form, err, fail.title);
      },
    });
  }

  protected onCancel(): void {
    this.nav.ir();
  }

  private loadEquivalencia(id: number): void {
    this.service
      .getById(id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (e) => this.form.patchValue(itemEquivalenciaToFormValue(e)),
        error: () => {
          const toasts = this.t().entities.itemEquivalencia.form.toasts;
          this.toast.error(toasts.loadError.title, toasts.loadError.desc);
        },
      });
  }
}
