import { Component, computed, inject, input, model } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CheckboxModule } from 'primeng/checkbox';
import { I18nService, type Aplicacion } from '@reddoc/core';
import type { AplicacionesSelectorTranslationsHost } from './i18n';
import { iconoDeGrupo } from './icono-de-grupo';

/**
 * Grilla de aplicaciones (módulos) con las que entra alguien a un contenedor.
 *
 * Es el bloque compartido entre las dos pantallas que invitan: la de usuarios
 * del contenedor activo (ERP · seguridad) y la de la lista de empresas
 * (`@reddoc/feature-contenedores`). Es tonto: el host carga el catálogo y arma
 * el payload (`aplicacion_ids`) con lo que quede marcado.
 */
@Component({
  selector: 'lib-aplicaciones-selector',
  standalone: true,
  imports: [FormsModule, CheckboxModule],
  templateUrl: './aplicaciones-selector.component.html',
})
export class AplicacionesSelectorComponent {
  private readonly i18n = inject<I18nService<AplicacionesSelectorTranslationsHost>>(I18nService);

  protected readonly t = this.i18n.t;

  /** Catálogo de aplicaciones (global, del schema público). */
  readonly aplicaciones = input<readonly Aplicacion[]>([]);
  readonly loading = input(false);

  /** Ids marcados. Arranca vacío en los dos hosts: se asigna lo que se marque. */
  readonly selected = model<readonly number[]>([]);

  /** Prefijo de los `id` del DOM, por si conviven dos grillas en una pantalla. */
  readonly inputIdPrefix = input('aplicaciones');

  protected readonly todos = computed(
    () => this.aplicaciones().length > 0 && this.selected().length === this.aplicaciones().length,
  );

  /** Mismo icono que la aplicación tiene en el topbar del ERP. */
  protected readonly icono = iconoDeGrupo;

  protected isSelected(id: number): boolean {
    return this.selected().includes(id);
  }

  protected toggle(id: number): void {
    this.selected.update((ids) =>
      ids.includes(id) ? ids.filter((actual) => actual !== id) : [...ids, id],
    );
  }

  /** Atajo del encabezado: marca todas las aplicaciones o las desmarca todas. */
  protected toggleTodos(): void {
    this.selected.set(this.todos() ? [] : this.aplicaciones().map((aplicacion) => aplicacion.id));
  }
}
