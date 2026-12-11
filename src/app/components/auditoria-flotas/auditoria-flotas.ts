import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { catchError, forkJoin, of } from 'rxjs';
import {
  AuditoriaService,
  AuditoriaVehiculo,
  InstitucionItem,
  ResumenFlota,
} from '../../services/auditoria';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-auditoria-flotas',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './auditoria-flotas.html',
  styleUrl: './auditoria-flotas.css',
})
export class AuditoriaFlotas implements OnInit {
  pasoActual: 'configuracion' | 'resultados' | 'detalle' = 'configuracion';

  instituciones: InstitucionItem[] = [];
  institucionSeleccionada: number | null = null;
  fechaInicio = '2026-01-01';
  fechaFin = '2026-12-31';

  resumen: ResumenFlota | null = null;
  auditorias: AuditoriaVehiculo[] = [];
  reporteMarcas: any[] = [];
  vehiculoSeleccionado: AuditoriaVehiculo | null = null;
  tabDetalle: 'repuestos' | 'tecnicos' = 'repuestos';

  cargando = false;
  errorMensaje = '';

  constructor(
    private auditoriaService: AuditoriaService,
    public authService: AuthService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.auditoriaService.obtenerInstituciones().subscribe({
      next: (data) => {
        this.instituciones = data;
        this.cdr.detectChanges();
      },
      error: () => {
        this.errorMensaje = 'No se pudo cargar el catálogo de instituciones.';
        this.cdr.detectChanges();
      },
    });
  }

  ejecutarAuditoriaCore(): void {
    this.cargando = true;
    this.errorMensaje = '';

    forkJoin({
      resumen: this.auditoriaService.obtenerResumen(
        this.institucionSeleccionada,
        this.fechaInicio,
        this.fechaFin
      ),
      vehiculos: this.auditoriaService.auditarVehiculos(
        this.institucionSeleccionada,
        this.fechaInicio,
        this.fechaFin
      ),
      marcas: this.auditoriaService
        .getDepreciacionPorMarca(
          this.institucionSeleccionada,
          this.fechaInicio,
          this.fechaFin
        )
        .pipe(catchError(() => of(null))),
    }).subscribe({
      next: ({ resumen, vehiculos, marcas }) => {
        this.resumen = resumen;
        this.auditorias = vehiculos;
        this.reporteMarcas =
          marcas && marcas.length > 0
            ? marcas
            : this.calcularMarcasDesdeVehiculos(vehiculos);
        this.cargando = false;
        this.pasoActual = 'resultados';
        this.cdr.detectChanges();
      },
      error: () => {
        this.errorMensaje = 'Error al ejecutar el motor Core en el servidor.';
        this.cargando = false;
        this.cdr.detectChanges();
      },
    });
  }

  private calcularMarcasDesdeVehiculos(vehiculos: AuditoriaVehiculo[]): any[] {
    const mapa = new Map<
      string,
      {
        marca: string;
        cantidadVehiculos: number;
        cantidadReparaciones: number;
        umbralTotalMarca: number;
        costoDepreciacionAcumulado: number;
      }
    >();

    vehiculos.forEach((v: any) => {
      const modeloRaw = (v.modelo || '').trim();
      const marca = modeloRaw ? modeloRaw.split(/\s+/)[0].toUpperCase() : 'SIN_MARCA';
      const actual = mapa.get(marca) || {
        marca,
        cantidadVehiculos: 0,
        cantidadReparaciones: 0,
        umbralTotalMarca: 0,
        costoDepreciacionAcumulado: 0,
      };

      actual.cantidadVehiculos += 1;
      actual.cantidadReparaciones += Number(
        v.totalReparaciones || (v.detalles ? v.detalles.length : 0)
      );
      actual.umbralTotalMarca += Number(v.umbralDepreciacion ?? v.umbralMaximo ?? 0);

      const costoDetalles = Array.isArray(v.detalles)
        ? v.detalles.reduce(
            (acc: number, d: any) => acc + Number(d.costoBase || d.gastoRealInstitucion || 0),
            0
          )
        : 0;
      actual.costoDepreciacionAcumulado +=
        costoDetalles > 0 ? costoDetalles : Number(v.gastoNeto || 0);

      mapa.set(marca, actual);
    });

    return Array.from(mapa.values())
      .map((m) => {
        const umbral = Number(m.umbralTotalMarca.toFixed(2));
        const costo = Number(m.costoDepreciacionAcumulado.toFixed(2));
        const pct = umbral > 0 ? Number(((costo / umbral) * 100).toFixed(2)) : 0;
        const estadoMarca =
          pct >= 100 ? 'DAR DE BAJA' : pct >= 80 ? 'EN OBSERVACIÓN' : 'RENTABLE';
        return {
          ...m,
          umbralTotalMarca: umbral,
          costoDepreciacionAcumulado: costo,
          porcentajeDepreciacion: pct,
          estadoMarca,
        };
      })
      .sort((a, b) => b.costoDepreciacionAcumulado - a.costoDepreciacionAcumulado);
  }

  verDetalleVehiculo(vehiculo: AuditoriaVehiculo): void {
    this.vehiculoSeleccionado = vehiculo;
    this.tabDetalle = 'repuestos';
    this.pasoActual = 'detalle';
  }

  volverAConfiguracion(): void {
    this.pasoActual = 'configuracion';
  }

  volverAResultados(): void {
    this.vehiculoSeleccionado = null;
    this.pasoActual = 'resultados';
  }

  exportarPdf(): void {
    window.print();
  }
}