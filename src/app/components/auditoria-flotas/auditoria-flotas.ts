import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';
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
export class AuditoriaFlotasComponent implements OnInit {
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
      marcas: this.auditoriaService.getDepreciacionPorMarca(
        this.institucionSeleccionada,
        this.fechaInicio,
        this.fechaFin
      ),
    }).subscribe({
      next: ({ resumen, vehiculos, marcas }) => {
        this.resumen = resumen;
        this.auditorias = vehiculos;
        this.reporteMarcas = marcas;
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