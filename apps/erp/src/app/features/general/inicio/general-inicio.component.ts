import { Component, computed, DestroyRef, effect, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import type { Observable } from 'rxjs';
import { ButtonModule } from 'primeng/button';
import { I18nService, TenantService } from '@reddoc/core';
import { InicioSinTarjetasComponent } from '@erp/core/components/inicio-sin-tarjetas/inicio-sin-tarjetas.component';
import { PermisosUsuarioService, TARJETA } from '@erp/core/permissions';
import { InicioInvitacionComponent } from '@erp/core/components/inicio-invitacion/inicio-invitacion.component';
import { ParametroService } from '@erp/core/services/parametro.service';
import type { AppDict } from '@erp/i18n';
import { PlantillaCargadaDialogComponent } from './components/plantilla-cargada-dialog/plantilla-cargada-dialog.component';
import {
  CarteraResumenComponent,
  type CarteraResumenDatos,
} from '@erp/features/documentos/cartera-resumen/cartera-resumen.component';
import type { ResumenPeriodo } from '@erp/features/documentos/resumen-periodo/resumen-periodo';
import { PlantillaService, type PlantillaCargarResponse } from './plantilla.service';
import {
  ResultadoResumenComponent,
  type ResultadoResumenEstado,
} from './resultado-resumen/resultado-resumen.component';
import type { ResumenNegocio } from './resumen-negocio.model';
import { ResumenNegocioService } from './resumen-negocio.service';

/** Qué botón está en vuelo — para bloquear el otro sin apagar toda la tira. */
type AccionEnVuelo = 'cargar' | 'descartar' | null;

/**
 * Inicio del módulo General: el resumen del negocio.
 *
 * Arriba, cuando corresponde y solo para el propietario, la tira del asistente
 * de datos iniciales —la misma de `venta-inicio`—; debajo, la grilla de fichas: las de cartera
 * (cobrar y pagar, compartidas con sus inicios) y la gráfica de ingresos
 * contra egresos. Las tres salen de una sola petición,
 * `general/tarjeta/resumen-negocio/`, que se repite al cambiar el período.
 *
 * El acuse de lo que se cargó **no** vive acá sino en un modal: pasa una sola
 * vez en la vida del contenedor y merece que se lo mire una vez, no que se lo
 * confunda con el contenido de la página (ver `PlantillaCargadaDialogComponent`).
 */
@Component({
  selector: 'app-general-inicio',
  standalone: true,
  imports: [
    ButtonModule,
    CarteraResumenComponent,
    InicioInvitacionComponent,
    InicioSinTarjetasComponent,
    PlantillaCargadaDialogComponent,
    ResultadoResumenComponent,
  ],
  templateUrl: './general-inicio.component.html',
  // Mismo ancho acotado que los demás inicios.
  host: { class: 'mx-auto flex w-full max-w-[1200px] flex-col gap-4' },
})
export class GeneralInicioComponent {
  private readonly i18n = inject<I18nService<AppDict>>(I18nService);
  private readonly parametro = inject(ParametroService);
  private readonly plantilla = inject(PlantillaService);
  private readonly resumenNegocio = inject(ResumenNegocioService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly tenant = inject(TenantService);

  protected readonly t = this.i18n.t;

  /**
   * `null` = todavía no sabemos (petición en vuelo o fallida).
   *
   * Espejo invertido de la invitación de Venta: allá se ofrece cuando el
   * parámetro es `false`, acá cuando es `true`. Los tres estados importan igual
   * — si arrancara en `true`, la tira parpadearía al entrar a General en todo
   * contenedor, incluso en los que ya cargaron sus datos hace meses.
   */
  private readonly pendiente = signal<boolean | null>(null);

  /** Lo que devolvió `cargar/`. Mientras no sea `null`, el modal está abierto. */
  protected readonly resultado = signal<PlantillaCargarResponse | null>(null);

  /**
   * Solo con un `true` confirmado del contenedor, y solo al propietario: la
   * puesta a punto de la empresa no le toca a quien fue invitado a ella.
   */
  protected readonly mostrarAsistente = computed(
    () => this.tenant.currentContenedor()?.propietario === true && this.pendiente() === true,
  );

  protected readonly enVuelo = signal<AccionEnVuelo>(null);

  /**
   * Las tres fichas salen de la misma tarjeta, `resumen_negocio`: sin su
   * permiso no se pide nada y en su lugar va el aviso.
   */
  protected readonly verResumen = inject(PermisosUsuarioService).puedeVerTarjeta(
    TARJETA.resumenNegocio,
  );

  /** Período de la gráfica de resultado; arranca en el mes, lo que se mira a diario. */
  protected readonly periodo = signal<ResumenPeriodo>('mes');
  protected readonly estadoNegocio = signal<ResultadoResumenEstado>('cargando');
  protected readonly negocio = signal<ResumenNegocio | null>(null);

  /**
   * Las carteras son a hoy y no dependen del período: mientras se recarga por
   * un cambio de período siguen mostrando lo que ya tenían.
   */
  protected readonly cartera = computed(() => this.datosCartera('cartera'));
  protected readonly tesoreria = computed(() => this.datosCartera('tesoreria'));

  constructor() {
    effect((onCleanup) => {
      const periodo = this.periodo();
      if (!this.verResumen()) return;
      this.estadoNegocio.set('cargando');
      const sub = this.resumenNegocio.obtener(periodo).subscribe({
        next: (res) => {
          this.negocio.set(res);
          this.estadoNegocio.set('listo');
        },
        // Lo pintado es de otro período: mostrarlo bajo el selector nuevo mentiría.
        error: () => {
          this.negocio.set(null);
          this.estadoNegocio.set('error');
        },
      });
      onCleanup(() => sub.unsubscribe());
    });

    this.parametro
      .asistenteDatosIniciales()
      .pipe(takeUntilDestroyed())
      .subscribe({
        next: (asistente) => this.pendiente.set(asistente),
        // Sin dato no hay asistente: preferimos no ofrecer nada antes que
        // ofrecerle sembrar datos a quien ya tiene los suyos.
        error: () => this.pendiente.set(null),
      });
  }

  /**
   * Siembra el contenedor desde la plantilla general.
   *
   * A diferencia de omitir, esto **no** se resuelve en silencio: cargar cientos
   * de registros de un clic es un cambio grande y sin acuse la persona no tiene
   * cómo saber qué pasó. El parámetro recalculado sale de la propia respuesta,
   * así que no hace falta releer `/general/parametro/`.
   */
  protected onCargar(): void {
    this.ejecutar('cargar', this.plantilla.cargar(), (respuesta) => {
      this.resultado.set(respuesta);
      this.pendiente.set(respuesta.gen_asistente_datos_iniciales);
    });
  }

  private datosCartera(lado: 'cartera' | 'tesoreria'): CarteraResumenDatos {
    const negocio = this.negocio();
    return negocio
      ? { estado: 'listo', resumen: negocio[lado] }
      : { estado: this.estadoNegocio(), resumen: null };
  }

  /** Arranca en blanco: el contenedor renuncia a la plantilla. */
  protected onOmitir(): void {
    this.ejecutar('descartar', this.plantilla.descartar(), () => this.pendiente.set(false));
  }

  /** Cierra el acuse. No vuelve: el parámetro ya quedó apagado en el backend. */
  protected onCerrarResultado(): void {
    this.resultado.set(null);
  }

  /**
   * Las dos salidas son terminales y se despachan igual; lo único que cambia es
   * qué hacen con la respuesta.
   *
   * Si falla, el `errorInterceptor` ya avisó; acá solo liberamos los botones
   * para que se pueda reintentar.
   */
  private ejecutar<T>(
    accion: Exclude<AccionEnVuelo, null>,
    peticion: Observable<T>,
    alResolver: (respuesta: T) => void,
  ): void {
    if (this.enVuelo()) return;
    this.enVuelo.set(accion);
    peticion.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (respuesta) => {
        alResolver(respuesta);
        this.enVuelo.set(null);
      },
      error: () => this.enVuelo.set(null),
    });
  }
}
