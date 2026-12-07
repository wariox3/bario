import { Injectable } from '@angular/core';
import { map, type Observable } from 'rxjs';
import { BaseHttpService } from '@reddoc/core';
import type {
  DocumentoRecibido,
  DocumentoRecibidoPagina,
  DocumentoRecibidoQuery,
} from './documento-recibido.model';
import type { EventoRadian, RegistrarEventoPayload } from './evento-radian.model';

const BASE = '/general/electronico/recepcion/';

/**
 * Recepción de documentos de proveedores en RedEDoc: la bandeja y la carga a
 * mano de un archivo que no llegó por el buzón.
 */
@Injectable({ providedIn: 'root' })
export class DocumentoRecibidoService extends BaseHttpService {
  listar(query: DocumentoRecibidoQuery = {}): Observable<DocumentoRecibidoPagina> {
    return this.get<DocumentoRecibidoPagina>(`${BASE}documento/`, { ...query });
  }

  /**
   * Un documento de la bandeja. El backend no tiene `GET` por id: se busca por
   * su CUE el día de emisión (el filtro de fechas es obligatorio en la práctica,
   * sin él consulta el mes en curso) y se toma el que coincide en id.
   */
  obtener(id: string, cue: string, fecha: string): Observable<DocumentoRecibido | null> {
    return this.listar({ search: cue, desde: fecha, hasta: fecha, page_size: 100 }).pipe(
      map((res) => res.results.find((doc) => doc.id === id) ?? null),
    );
  }

  /**
   * Marca el documento como descartado: queda intacto, pero ya no admite
   * eventos RADIAN (tampoco el acuse automático). Responde el documento.
   */
  descartar(id: string): Observable<DocumentoRecibido> {
    return this.post<DocumentoRecibido>(`${BASE}documento-descartar/`, { id });
  }

  /**
   * Quita el descarte: el documento vuelve a admitir eventos RADIAN, salvo una
   * factura de contado verificada como válida, que queda terminada. El acuse
   * automático omitido no se pide solo. Responde el documento.
   */
  restaurar(id: string): Observable<DocumentoRecibido> {
    return this.post<DocumentoRecibido>(`${BASE}documento-restaurar/`, { id });
  }

  /**
   * Registra un evento RADIAN. RedEDoc lo envía a la DIAN en la misma petición
   * (hasta unos 20 s) y responde 201 con el evento ya resuelto: `registrado`,
   * `rechazado` (motivo en `respuesta_descripcion`) o `error` si la DIAN no
   * respondió, que se reenvía con `reenviarEvento`. Un rechazo no es un error
   * HTTP: hay que leer `estado`. Sin toast: el diálogo muestra el 400 (orden,
   * plazos, persona sin configurar…) junto al formulario.
   */
  registrarEvento(payload: RegistrarEventoPayload): Observable<EventoRadian> {
    return this.post<EventoRadian>(`${BASE}documento-evento/`, payload, undefined, {
      errorToast: false,
    });
  }

  /**
   * Reenvía a la DIAN un evento en `error`, con el mismo XML y CUDE, en la misma
   * petición. Responde el evento como quedó: si vuelve a fallar, sigue en
   * `error`. 400 si el evento ya no está en `error`. Sin toast: la ficha avisa
   * cualquier status.
   */
  reenviarEvento(id: string): Observable<EventoRadian> {
    return this.post<EventoRadian>(`${BASE}evento-enviar/`, { id }, undefined, {
      errorToast: false,
    });
  }

  /** Elimina el documento y sus archivos; solo si no tiene eventos RADIAN. */
  eliminar(id: string): Observable<void> {
    return this.post<void>(`${BASE}documento-eliminar/`, { id });
  }

  /**
   * Sube un archivo del proveedor (multipart, campo `archivo`). Sin toast: la
   * ventana de carga muestra el error junto al archivo.
   */
  cargar(archivo: File): Observable<unknown> {
    return this.postFile<unknown>(`${BASE}documento-cargar/`, archivo, undefined, 'archivo', {
      errorToast: false,
    });
  }
}
