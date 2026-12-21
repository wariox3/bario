import { Injectable, inject } from '@angular/core';
import * as Sentry from '@sentry/angular';
import {
  type Observable,
  forkJoin,
  concat,
  concatMap,
  defer,
  from,
  ignoreElements,
  map,
  of,
  switchMap,
  tap,
  throwError,
  toArray,
  catchError,
} from 'rxjs';
import {
  DocumentoPagoService,
  LoteService,
  startOfToday,
  type LoteOpcion,
  type PagoRead,
} from '@reddoc/core';
import { CatalogosCobroService } from './catalogos-cobro.service';
import {
  ajustarPagos,
  pagosFaltantes,
  pagosToPayload,
  solicitudToPayload,
  totalPagos,
  totalRegistrado,
} from './cobro.mapper';
import {
  CobroError,
  PagosDistintosError,
  TotalDescuadradoError,
  type EventoCobro,
  type FaseCobro,
  type SolicitudCobro,
} from './cobro.model';
import type { PagoCobro } from './pago-cobro.model';
import { VentaPosService } from '../../../core/documento/venta-pos.service';
import { asignarLotesFefo, pideLotes } from './lotes-cobro';

/**
 * Cobra una venta: crea el documento, registra sus pagos y lo aprueba.
 *
 * Emite la fase en curso y, al terminar, el id del documento. Si un paso falla,
 * el error es un `CobroError` con la fase y el documento si ya existía, para que
 * la venta quede marcada y el siguiente intento **retome** en vez de crear otra
 * factura. Al retomar se verifica lo que ya quedó hecho en el backend: no se
 * registra un pago que ya está ni se aprueba un documento ya aprobado. Con varios
 * pagos se registran solo los que faltan: el backend aprueba un documento a medio
 * pagar sin quejarse y deja el resto en cartera, así que nadie más lo detecta.
 *
 * Los pagos se registran por el total con que el backend **guardó** el
 * documento, no por el del carrito: si los dos difirieran (un centavo por
 * redondeo), pagar el del carrito dejaba el documento sin poder aprobarse.
 */
@Injectable({ providedIn: 'root' })
export class CobroService {
  private readonly ventas = inject(VentaPosService);
  private readonly pagos = inject(DocumentoPagoService);
  private readonly catalogos = inject(CatalogosCobroService);
  private readonly lotes = inject(LoteService);

  cobrar(solicitud: SolicitudCobro): Observable<EventoCobro> {
    const retomado = solicitud.venta.cobro;
    let documentoId: number | null = retomado?.documentoId ?? null;
    let pagado = retomado?.pagado ?? false;
    let totalDocumento: number | null = null;
    let fase: FaseCobro = 'preparando';

    const paso = (
      siguiente: FaseCobro,
      trabajo: () => Observable<unknown>,
    ): Observable<EventoCobro> =>
      defer(() => {
        fase = siguiente;
        return concat(
          of<EventoCobro>({ tipo: 'fase', fase: siguiente }),
          trabajo().pipe(ignoreElements()),
        );
      });

    const idDocumento = (): number => {
      if (documentoId === null) throw new CobroError(fase, null, pagado, null);
      return documentoId;
    };

    const crear = paso('guardando', () =>
      documentoId !== null
        ? of(null)
        : forkJoin([this.catalogos.plazoContado(), this.conLotes(solicitud)]).pipe(
            switchMap(([plazo, conLotes]) =>
              this.ventas.crear(solicitudToPayload(conLotes, plazo, startOfToday())),
            ),
            tap((id) => (documentoId = id)),
          ),
    );

    const pagar = paso('pagando', () => {
      if (pagado) return of(null);
      const id = idDocumento();
      return this.ventas.leer(id).pipe(
        switchMap(({ total, aprobado }) => {
          totalDocumento = total;
          // Aprobado por fuera de la caja: ya no admite pagos y no hay más que hacer.
          if (aprobado) return of(null);
          const pagos = this.pagosContra(id, solicitud.pagos, total);
          if (!retomado) return this.registrar(id, pagos);
          return this.pagos
            .listarPorDocumento(id)
            .pipe(switchMap((ya) => this.registrar(id, this.porRegistrar(id, pagos, ya, total))));
        }),
        tap(() => (pagado = true)),
      );
    });

    const aprobar = paso('aprobando', () => {
      const id = idDocumento();
      // Al retomar, la aprobación pudo haber quedado aunque su respuesta se perdiera.
      const yaAprobado = retomado ? this.ventas.estaAprobado(id) : of(false);
      return yaAprobado.pipe(
        switchMap((aprobado) => (aprobado ? of(null) : this.ventas.aprobar(id))),
      );
    });

    const listo = defer(() =>
      of<EventoCobro>({ tipo: 'listo', documentoId: idDocumento(), total: totalDocumento }),
    );

    return concat(crear, pagar, aprobar, listo).pipe(
      catchError((causa: unknown) =>
        throwError(() =>
          causa instanceof CobroError ? causa : new CobroError(fase, documentoId, pagado, causa),
        ),
      ),
    );
  }

  /** Registra los pagos uno tras otro: si uno falla, los siguientes no quedan en el aire. */
  private registrar(documentoId: number, pagos: readonly PagoCobro[]): Observable<unknown> {
    return from(pagosToPayload(documentoId, pagos)).pipe(
      concatMap((pago) => this.pagos.crear(pago)),
      toArray(),
    );
  }

  /** Al retomar: los pagos que faltan, dado lo que el documento ya tiene. */
  private porRegistrar(
    documentoId: number,
    pagos: readonly PagoCobro[],
    registrados: readonly PagoRead[],
    total: number,
  ): readonly PagoCobro[] {
    // Ya cubierto, aunque sea por otras cuentas (se corrigió en Documentos).
    if (total > 0 && totalRegistrado(registrados) === total) return [];
    const faltan = pagosFaltantes(pagos, registrados);
    if (faltan === null) throw new PagosDistintosError(documentoId);
    return faltan;
  }

  /**
   * Los pagos del cobro ajustados al total del documento guardado. Si no
   * coinciden con lo que sumaba el carrito, se reporta: es un descuadre de
   * cálculo entre front y backend que no debería pasar.
   */
  private pagosContra(
    documentoId: number,
    pagos: readonly PagoCobro[],
    total: number,
  ): readonly PagoCobro[] {
    const totalCarrito = totalPagos(pagos);
    if (totalCarrito !== total) {
      Sentry.captureException(new TotalDescuadradoError(documentoId, totalCarrito, total));
    }
    return ajustarPagos(pagos, total);
  }

  /**
   * La solicitud con los lotes de cada línea de ítem con lote: los que tienen
   * disponible en el almacén de la caja, primero el que vence antes. Si no
   * alcanzan, falla con `LotesInsuficientesError` antes de crear la factura.
   */
  private conLotes(solicitud: SolicitudCobro): Observable<SolicitudCobro> {
    const { venta, almacen } = solicitud;
    const itemIds = [...new Set(venta.lineas.filter(pideLotes).map((l) => l.item.id))];
    if (itemIds.length === 0) return of(solicitud);
    return forkJoin(itemIds.map((id) => this.lotes.disponibles(id, almacen.id))).pipe(
      map((porItem) => {
        const disponibles = new Map<number, readonly LoteOpcion[]>(
          itemIds.map((id, i) => [id, porItem[i]]),
        );
        const lineas = asignarLotesFefo(venta.lineas, disponibles);
        return { ...solicitud, venta: { ...venta, lineas } };
      }),
    );
  }
}
