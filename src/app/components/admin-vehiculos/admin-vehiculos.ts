import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { VehiculoService } from '../../services/vehiculo';

@Component({
  selector: 'app-admin-vehiculos',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-vehiculos.html',
  styleUrls: ['./admin-vehiculos.css'],
})
export class AdminVehiculosComponent implements OnInit {
  aseguradoras: any[] = [];
  polizas: any[] = [];
  instituciones: any[] = [];
  vehiculos: any[] = [];

  vehiculo: any = {
    placa: '',
    modelo: '',
    umbralDepreciacion: null,
    presupuestoAnual: null,
    idAseguradora: null,
    poliza: { id: null },
    institucion: { id: null },
  };

  cargando = false;
  mensajeExito = '';
  mensajeError = '';

  constructor(
    private vehiculoService: VehiculoService,
    private http: HttpClient,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.vehiculoService.getAseguradoras().subscribe((data: any) => {
      this.aseguradoras = data;
      this.cdr.detectChanges();
    });
    this.vehiculoService.getInstituciones().subscribe((data: any) => {
      this.instituciones = data;
      this.cdr.detectChanges();
    });
    this.cargarVehiculos();
  }

  cargarVehiculos(): void {
    this.http.get<any[]>('https://core-flotas.onrender.com/api/vehiculos').subscribe({
      next: (data) => {
        this.vehiculos = data;
        this.cdr.detectChanges();
      },
    });
  }

  onAseguradoraChange(idAseguradora: any): void {
    this.vehiculo.poliza.id = null;
    if (idAseguradora) {
      this.vehiculoService.getPolizasByAseguradora(idAseguradora).subscribe((data: any) => {
        this.polizas = data;
        this.cdr.detectChanges();
      });
    } else {
      this.polizas = [];
    }
  }

  guardarVehiculo(): void {
    this.mensajeExito = '';
    this.mensajeError = '';

    if (!this.vehiculo.institucion?.id || !this.vehiculo.poliza?.id) {
      this.mensajeError = 'Seleccione una institución y una póliza válida.';
      return;
    }

    const payload = {
      placa: this.vehiculo.placa,
      modelo: this.vehiculo.modelo,
      umbralDepreciacion: this.vehiculo.umbralDepreciacion,
      presupuestoAnual: this.vehiculo.presupuestoAnual,
      poliza: { id: this.vehiculo.poliza.id },
      institucion: { id: this.vehiculo.institucion.id },
    };

    this.cargando = true;
    this.vehiculoService.crearVehiculo(payload).subscribe({
      next: () => {
        this.limpiarFormulario();
        this.cargando = false;
        this.mensajeExito = 'Vehículo registrado con éxito en el Core.';
        this.cargarVehiculos();
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        this.cargando = false;
        this.mensajeError =
          err.error?.message || 'Error al guardar: verifica que la placa no exista y el umbral sea ≥ $1,000.';
        this.cdr.detectChanges();
      },
    });
  }

  limpiarFormulario(): void {
    this.vehiculo = {
      placa: '',
      modelo: '',
      umbralDepreciacion: null,
      presupuestoAnual: null,
      idAseguradora: null,
      poliza: { id: null },
      institucion: { id: null },
    };
    this.polizas = [];
  }
}