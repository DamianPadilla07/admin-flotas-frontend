import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { VehiculoService } from '../../services/vehiculo';

@Component({
  selector: 'app-admin-instituciones',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-instituciones.html',
  styleUrl: './admin-instituciones.css',
})
export class AdminInstitucionesComponent implements OnInit {
  institucion: any = { ruc: '', razonSocial: '' };
  instituciones: any[] = [];
  cargando = false;
  mensajeExito = '';
  mensajeError = '';

  constructor(private vehiculoService: VehiculoService, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.cargarInstituciones();
  }

  cargarInstituciones(): void {
    this.vehiculoService.getInstituciones().subscribe({
      next: (data: any) => {
        this.instituciones = data;
        this.cdr.detectChanges();
      },
    });
  }

  guardarInstitucion(): void {
    this.mensajeExito = '';
    this.mensajeError = '';

    if (!this.institucion.ruc || !this.institucion.razonSocial) {
      this.mensajeError = 'Complete el RUC y la Razón Social.';
      return;
    }

    this.cargando = true;
    this.vehiculoService.crearInstitucion(this.institucion).subscribe({
      next: () => {
        this.institucion = { ruc: '', razonSocial: '' };
        this.cargando = false;
        this.mensajeExito = 'Institución registrada correctamente.';
        this.cargarInstituciones();
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        this.cargando = false;
        this.mensajeError = err.error?.message || 'No se pudo registrar la institución (verifica que el RUC no esté repetido).';
        this.cdr.detectChanges();
      },
    });
  }
}