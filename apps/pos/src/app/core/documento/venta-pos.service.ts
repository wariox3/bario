import { Injectable, inject } from '@angular/core';
import { type Observable, map } from 'rxjs';
import {
  BaseHttpService,
  FileDownloadService,
  type FileDownloadOptions,
  toFiniteNumber,
  type PosDocumentoPayload,
} from '@reddoc/core';

const DOCUMENTO = '/general/documento/';

/** El documento tal como quedó en el backend: su total y si ya está aprobado. */
export interface DocumentoGuardado {
  readonly total: number;
  readonly aprobado: boolean;
}

/**
 * Las operaciones del documento POS que hace la caja: crearlo con sus líneas,
 * aprobarlo, descartarlo si el cobro quedó a medias e imprimirlo.
 *
 * Los pagos van aparte, por `DocumentoPagoService` (`documento-pago/`).
 */
@Injectable({ providedIn: 'root' })
export class VentaPosService extends BaseHttpService {
  private readonly descargas = inject(FileDownloadService);

  /** Crea el documento con sus líneas embebidas y devuelve su id. */
  crear(payload: PosDocumentoPayload): Observable<number> {
    return this.post<{ readonly id: number }>(DOCUMENTO, payload).pipe(map((r) => r.id));
  }

  /** Aprueba el documento. El backend rechaza si los pagos superan el total. */
  aprobar(id: number): Observable<void> {
    return this.post<unknown>(`${DOCUMENTO}aprobar/`, { id }).pipe(map(() => undefined));
  }

  /**
   * Lee el documento guardado. El total es el que calculó el backend: contra ese
   * se paga y se aprueba, no contra el que mostró el carrito.
   */
  leer(id: number): Observable<DocumentoGuardado> {
    return this.get<{ readonly total: string | null; readonly estado_aprobado: boolean }>(
      `${DOCUMENTO}${id}/`,
    ).pipe(map((d) => ({ total: toFiniteNumber(d.total) ?? 0, aprobado: d.estado_aprobado })));
  }

  /** Lee si el documento ya quedó aprobado (para retomar un cobro sin aprobarlo dos veces). */
  estaAprobado(id: number): Observable<boolean> {
    return this.leer(id).pipe(map((d) => d.aprobado));
  }

  /** Borra un documento sin aprobar (el de un cobro que se descarta). */
  eliminar(id: number): Observable<void> {
    return this.delete(`${DOCUMENTO}${id}/`);
  }

  /**
   * Abre el diálogo de impresión con el PDF que arma el backend según el formato
   * del tipo de documento, sin sacar a la persona de la caja.
   */
  imprimir(id: number): Observable<void> {
    return this.descargas.print(`${DOCUMENTO}imprimir/`, opcionesPdf(id));
  }

  /** Descarga ese mismo PDF, para guardarlo o enviarlo. */
  descargar(id: number): Observable<void> {
    return this.descargas.download(`${DOCUMENTO}imprimir/`, opcionesPdf(id));
  }
}

/** Sin toast del interceptor: quien imprime o descarga avisa el error. */
function opcionesPdf(id: number): FileDownloadOptions {
  return {
    method: 'POST',
    body: { filtros: [{ propiedad: 'id', operador: '=', valor: id }] },
    fallbackFilename: `venta-${id}.pdf`,
    errorToast: false,
  };
}
