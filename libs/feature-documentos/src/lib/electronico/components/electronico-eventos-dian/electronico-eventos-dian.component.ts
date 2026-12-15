import { Component, DestroyRef, type OnInit, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ButtonModule } from 'primeng/button';
import { extractErrorMessage, I18nService } from '@reddoc/core';
import type { FichaDocumentoTranslationsHost } from '../../../i18n';
import { ElectronicoLogService } from '../../electronico-log.service';
import type { EventoDian, EventosDianResponse } from '../../electronico-log.model';

/** Reclamo del cliente: el único evento que frena la factura. */
const EVENTO_RECLAMO = '031';

/**
 * Pestaña **Eventos** de la información electrónica: lo que el cliente registró
 * ante la DIAN sobre la factura (acuse, recibo del bien o servicio, aceptación o
 * reclamo). Consulta al crearse y la DIAN responde en el momento, así que puede
 * tardar: carga, error y reintento son propios.
 */
@Component({
  selector: 'lib-electronico-eventos-dian',
  standalone: true,
  imports: [ButtonModule],
  templateUrl: './electronico-eventos-dian.component.html',
})
export class ElectronicoEventosDianComponent implements OnInit {
  private readonly service = inject(ElectronicoLogService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly i18n = inject<I18nService<FichaDocumentoTranslationsHost>>(I18nService);
  protected readonly t = this.i18n.t;

  readonly documentoId = input.required<number | null>();

  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly respuesta = signal<EventosDianResponse | null>(null);

  ngOnInit(): void {
    this.load();
  }

  /** Nombre corto del evento; un código que el dict no conoce cae al texto de la DIAN. */
  protected nombre(evento: EventoDian): string {
    return (
      this.t().fichaDocumento.electronicoLog.eventosDian.nombres[evento.codigo] ??
      evento.descripcion
    );
  }

  protected esReclamo(evento: EventoDian): boolean {
    return evento.codigo === EVENTO_RECLAMO;
  }

  protected load(): void {
    const id = this.documentoId();
    if (id == null || this.loading()) return;
    this.loading.set(true);
    this.error.set(null);
    this.service
      .consultarEventosDian(id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (respuesta) => {
          this.respuesta.set(respuesta);
          this.loading.set(false);
        },
        error: (err: unknown) => {
          this.loading.set(false);
          this.error.set(
            extractErrorMessage(
              err,
              this.t().fichaDocumento.electronicoLog.eventosDian.loadError.desc,
            ),
          );
        },
      });
  }
}
