import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { VehiculoService } from '../../services/vehiculo';

@Component({
  selector: 'app-admin-polizas',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-polizas.html',
  styleUrl: './admin-polizas.css',
})
export class AdminPolizasComponent implements OnInit {
  aseguradoras: any[] = [];
  polizas: any[] = [];
  poliza: any = {
    numeroPoliza: '',
    montoCobertura: null,
    fechaExpiracion: '',
    aseguradora: { id: null },
  };

  cargando = false;
  mensajeExito = '';
  mensajeError = '';

  constructor(private vehiculoService: VehiculoService, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.vehiculoService.getAseguradoras().subscribe((data: any) => {
      this.aseguradoras = data;
      this.cargarPolizas();
      this.cdr.detectChanges();
    });
  }

  cargarPolizas(): void {
    if (!this.aseguradoras.length) {
      this.polizas = [];
      return;
    }

    const peticiones = this.aseguradoras.map((a) =>
      this.vehiculoService.getPolizasByAseguradora(a.id).pipe(catchError(() => of([])))
    );

    forkJoin(peticiones).subscribe((listas: any[]) => {
      this.polizas = listas.flat();
      this.cdr.detectChanges();
    });
  }

  guardarPoliza(): void {
    this.mensajeExito = '';
    this.mensajeError = '';

    if (!this.poliza.aseguradora.id) {
      this.mensajeError = 'Seleccione a qué aseguradora pertenece esta póliza.';
      return;
    }

    this.cargando = true;
    this.vehiculoService.crearPoliza(this.poliza).subscribe({
      next: () => {
        this.poliza = {
          numeroPoliza: '',
          montoCobertura: null,
          fechaExpiracion: '',
          aseguradora: { id: null },
        };
        this.cargando = false;
        this.mensajeExito = 'Póliza registrada con éxito.';
        this.cargarPolizas();
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        this.cargando = false;
        this.mensajeError = err.error?.message || 'Error al registrar la póliza.';
        this.cdr.detectChanges();
      },
    });
  }
}