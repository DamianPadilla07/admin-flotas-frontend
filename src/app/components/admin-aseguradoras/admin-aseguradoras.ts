import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { VehiculoService } from '../../services/vehiculo';

@Component({
  selector: 'app-admin-aseguradoras',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-aseguradoras.html',
  styleUrl: './admin-aseguradoras.css',
})
export class AdminAseguradorasComponent implements OnInit {
  aseguradora: any = { nombre: '', telefonoContacto: '' };
  aseguradoras: any[] = [];
  cargando = false;
  mensajeExito = '';
  mensajeError = '';

  constructor(private vehiculoService: VehiculoService, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.cargarAseguradoras();
  }

  cargarAseguradoras(): void {
    this.vehiculoService.getAseguradoras().subscribe({
      next: (data: any) => {
        this.aseguradoras = data;
        this.cdr.detectChanges();
      },
    });
  }

  guardarAseguradora(): void {
    this.mensajeExito = '';
    this.mensajeError = '';

    if (!this.aseguradora.nombre) {
      this.mensajeError = 'Ingrese el nombre de la aseguradora.';
      return;
    }

    this.cargando = true;
    this.vehiculoService.crearAseguradora(this.aseguradora).subscribe({
      next: () => {
        this.aseguradora = { nombre: '', telefonoContacto: '' };
        this.cargando = false;
        this.mensajeExito = 'Aseguradora registrada con éxito.';
        this.cargarAseguradoras();
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        this.cargando = false;
        this.mensajeError = err.error?.message || 'Error al registrar la aseguradora.';
        this.cdr.detectChanges();
      },
    });
  }
}