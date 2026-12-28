import { Injectable } from '@angular/core';
import { HttpContext, HttpStatusCode } from '@angular/common/http';
import { map, type Observable } from 'rxjs';
import { BaseHttpService, ERROR_TOAST, TENANT_SCOPED } from '@reddoc/core';
import type {
  DocumentoRecibido,
  DocumentoRecibidoDetalle,
  DocumentoRecibidoPagina,
  DocumentoRecibidoQuery,
} from './documento-recibido.model';
import type {
  AceptarFacturaPayload,
  AceptarFacturaRespuesta,
  EventoRadian,
  RegistrarEventoPayload,
} from './evento-radian.model';
import type { CufeCargado, CufesEncolados } from './cargar-cufe.model';
import type { CompraCreada, CompraPreparada, CrearCompraPayload } from './recepcion-compra.model';

const BASE = '/compra/utilidad/recepcion/';

/** La carga por CUFE respondió bien pero sin el documento. */
export class CufeSinDocumentoError extends Error {
  constructor() {
    super('La carga por CUFE no devolvió el documento');
    this.name = 'CufeSinDocumentoError';
  }
}

/**
 * Recepción de documentos de proveedores en RedEDoc: la bandeja y la carga a
 * mano de un archivo que no llegó por el buzón.
 */
@Injectable({ providedIn: 'root' })
export class DocumentoRecibidoService extends BaseHttpService {
  listar(query: DocumentoRecibidoQuery = {}): Observable<DocumentoRecibidoPagina> {
    return this.get<DocumentoRecibidoPagina>(
      `${BASE}documento/`,
      { ...query },
      { pageContent: true },
    );
  }

  /**
   * Un documento con sus eventos RADIAN y sus adjuntos, en una sola petición
   * (lo que pinta la ficha). 404 si no existe o es de otra empresa. Sin toast:
   * la ficha muestra el 404 como «no encontrado» y avisa los demás status.
   */
  detalle(id: string): Observable<DocumentoRecibidoDetalle> {
    return this.get<DocumentoRecibidoDetalle>(
      `${BASE}documento-detalle/`,
      { id },
      {
        errorToast: false,
      },
    );
  }

  /**
   * Marca el documento como descartado: queda intacto, pero ya no admite
   * eventos RADIAN (tampoco el acuse automático). Responde el documento.
   *
   * Las acciones directas (descartar, restaurar, eliminar, aceptar de contado)
   * van sin toast: quien las ejecuta avisa cualquier status, incluido el 400
   * con el motivo, que el interceptor no avisa.
   */
  descartar(id: string): Observable<DocumentoRecibido> {
    return this.post<DocumentoRecibido>(`${BASE}documento-descartar/`, { id }, undefined, {
      errorToast: false,
    });
  }

  /**
   * Quita el descarte: el documento vuelve a admitir eventos RADIAN, salvo una
   * factura de contado verificada como válida, que queda terminada. El acuse
   * automático omitido no se pide solo. Responde el documento.
   */
  restaurar(id: string): Observable<DocumentoRecibido> {
    return this.post<DocumentoRecibido>(`${BASE}documento-restaurar/`, { id }, undefined, {
      errorToast: false,
    });
  }

  /**
   * Acepta una factura: RedEDoc envía lo que falte de 030 → 032 → 033, uno tras
   * otro en la misma petición, y se detiene en el primero que no quede
   * registrado. Puede tardar hasta un minuto (unos 20 s por evento). Responde
   * 200 también si uno quedó rechazado o en error: hay que leer `completa` y el
   * `estado` de cada evento. 400 si se detuvo sin enviar ninguno. Sin toast:
   * el diálogo muestra cualquier status.
   */
  aceptar(payload: AceptarFacturaPayload): Observable<AceptarFacturaRespuesta> {
    return this.post<AceptarFacturaRespuesta>(`${BASE}documento-aceptar/`, payload, undefined, {
      errorToast: false,
    });
  }

  /**
   * Da por aceptada una factura de contado, que no admite eventos RADIAN: pone
   * `estado_recepcion` en `true` sin enviar nada a la DIAN. 400 si no es de
   * contado, si la DIAN no la confirmó como válida, si está descartada o si su
   * recepción ya terminó. Responde el documento.
   */
  aceptarContado(id: string): Observable<DocumentoRecibido> {
    return this.post<DocumentoRecibido>(`${BASE}documento-aceptar-contado/`, { id }, undefined, {
      errorToast: false,
    });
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

  /**
   * Elimina un evento `rechazado` con su XML y la respuesta de la DIAN: no quedó
   * en RADIAN y, mientras exista, el documento no se puede descartar ni
   * eliminar. Su número no se vuelve a usar. 400 si no está rechazado; 502 si
   * falló el almacenamiento (queda todo como estaba y basta con repetir). Sin
   * toast: la ficha avisa cualquier status.
   */
  eliminarEvento(id: string): Observable<void> {
    return this.post<void>(`${BASE}evento-eliminar/`, { id }, undefined, {
      errorToast: false,
    });
  }

  /**
   * Quita la marca de compra de la factura en RedEDoc: vuelve a quedar sin
   * registrar. Es manual (anular o eliminar la compra no la quita). 400 si la
   * factura sigue amarrada a una compra vigente. Sin toast: la ficha avisa
   * cualquier status.
   */
  desvincularCompra(id: string): Observable<unknown> {
    return this.post<unknown>(`${BASE}documento-desvincular-compra/`, { id }, undefined, {
      errorToast: false,
    });
  }

  /**
   * Propone la compra de una factura leyendo su XML; no graba nada. 400 si no
   * es una factura, la DIAN no la validó, está descartada o ya se registró. Sin
   * toast: el modal muestra cualquier status.
   */
  prepararCompra(id: string): Observable<CompraPreparada> {
    return this.get<CompraPreparada>(
      `${BASE}documento-preparar/`,
      { id },
      {
        errorToast: false,
      },
    );
  }

  /**
   * Graba la compra en borrador, amarrada a la factura; en la misma transacción
   * marca al contacto como proveedor, aprende las equivalencias de las líneas y
   * marca la factura en RedEDoc. Responde 201 con la compra. Sin toast: el modal
   * muestra cualquier status.
   */
  crearCompra(payload: CrearCompraPayload): Observable<CompraCreada> {
    return this.post<CompraCreada>(`${BASE}documento-compra-crear/`, payload, undefined, {
      errorToast: false,
    });
  }

  /** Elimina el documento y sus archivos; solo si no tiene eventos RADIAN. */
  eliminar(id: string): Observable<void> {
    return this.post<void>(`${BASE}documento-eliminar/`, { id }, undefined, {
      errorToast: false,
    });
  }

  /**
   * Registra un documento solo con su CUFE, en el momento: RedEDoc le pide el XML
   * a la DIAN (hasta 30 s) y queda sin PDF. 201 si lo creó, 200 si ya estaba. 400
   * con el motivo si no se puede registrar, 429 si se pasa del límite de RedEDoc
   * (compartido por todas las empresas) y 502 si la DIAN no responde; reintentar no
   * duplica. Sin toast: el diálogo muestra cualquier status.
   */
  cargarPorCufe(cufe: string): Observable<CufeCargado> {
    // Directo con `http`: solo el status distingue el creado del que ya estaba.
    return this.http
      .post<DocumentoRecibido>(
        `${this.baseUrl}${BASE}documento-cargar-cufe/`,
        { cufe },
        {
          observe: 'response',
          context: new HttpContext().set(TENANT_SCOPED, true).set(ERROR_TOAST, false),
        },
      )
      .pipe(
        map(({ status, body }) => {
          if (!body) throw new CufeSinDocumentoError();
          return { creado: status === HttpStatusCode.Created, documento: body };
        }),
      );
  }

  /**
   * Encola el registro de varios documentos por su CUFE (hasta `CUFES_MAXIMO`).
   * Responde 202 con cantidades: los que no se puedan registrar se descartan sin
   * avisar. 400 si alguno está mal formado (no encola ninguno), 429 si se pasa del
   * límite (pocos envíos por hora, compartidos por todas las empresas) y 502 si la
   * cola no responde; reenviar no duplica. Sin toast: lo muestra el diálogo.
   */
  cargarPorCufes(cufes: readonly string[]): Observable<CufesEncolados> {
    return this.post<CufesEncolados>(`${BASE}documento-cargar-cufes/`, { cufes }, undefined, {
      errorToast: false,
    });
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
