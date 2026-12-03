import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import {
  ItemRepuestoRequest,
  ReparacionRequest,
  ReparacionResponse,
  Repuesto,
  TallerService,
} from '../../services/taller';
import { AuthService } from '../../services/auth';

interface VehiculoOption {
  id: number;
  placa: string;
  modelo: string;
}

@Component({
  selector: 'app-taller-gestion',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './taller-gestion.html',
  styleUrl: './taller-gestion.css',
})
export class TallerGestionComponent implements OnInit {
  vehiculos: VehiculoOption[] = [];
  repuestos: Repuesto[] = [];
  reparaciones: ReparacionResponse[] = [];

  nuevoRepuesto: Repuesto = {
    codigo: '',
    nombre: '',
    precioBase: 0,
  };

  nuevaOrden: ReparacionRequest = {
    vehiculoId: 0,
    jefeTallerId: 0,
    fechaIngreso: this.obtenerFechaLocal(),
    estado: 'EN_PROGRESO',
    detalles: [],
  };

  itemTemp: ItemRepuestoRequest = {
    repuestoId: 0,
    cantidad: 1,
    precioUnitario: 0,
    cubiertoPorSeguro: false,
  };

  guardandoOrden = false;
  mensaje = '';
  error = '';

  constructor(
    private tallerService: TallerService,
    private authService: AuthService,
    private http: HttpClient,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    const usuario = this.authService.obtenerUsuarioActual();
    if (usuario) {
      this.nuevaOrden.jefeTallerId = usuario.id;
    }
    this.cargarTodo();
  }

  private obtenerFechaLocal(): string {
    const hoy = new Date();
    const anio = hoy.getFullYear();
    const mes = String(hoy.getMonth() + 1).padStart(2, '0');
    const dia = String(hoy.getDate()).padStart(2, '0');
    return `${anio}-${mes}-${dia}`;
  }

  cargarTodo(): void {
    this.http
      .get<VehiculoOption[]>('https://core-flotas.onrender.com/api/vehiculos')
      .subscribe((data) => {
        this.vehiculos = data;
        this.cdr.detectChanges();
      });

    this.tallerService.listarRepuestos().subscribe((data) => {
      this.repuestos = data;
      this.cdr.detectChanges();
    });

    this.tallerService.listarReparaciones().subscribe((data) => {
      this.reparaciones = data;
      this.cdr.detectChanges();
    });
  }

  guardarRepuesto(): void {
    this.error = '';
    this.mensaje = '';
    this.tallerService.crearRepuesto(this.nuevoRepuesto).subscribe({
      next: () => {
        this.mensaje = 'Repuesto agregado al inventario.';
        this.nuevoRepuesto = { codigo: '', nombre: '', precioBase: 0 };
        this.tallerService.listarRepuestos().subscribe((data) => {
          this.repuestos = data;
          this.cdr.detectChanges();
        });
      },
      error: (err: any) => {
        this.error =
          err.error?.message || 'Error al registrar el repuesto. Verifica que el código sea único.';
        this.cdr.detectChanges();
      },
    });
  }

  alSeleccionarRepuesto(): void {
    const encontrado = this.repuestos.find((r) => r.id === Number(this.itemTemp.repuestoId));
    if (encontrado) {
      this.itemTemp.precioUnitario = encontrado.precioBase;
    }
  }

  agregarDetalle(): void {
    if (!this.itemTemp.repuestoId || this.itemTemp.cantidad < 1) return;
    this.nuevaOrden.detalles.push({
      repuestoId: Number(this.itemTemp.repuestoId),
      cantidad: Number(this.itemTemp.cantidad),
      precioUnitario: Number(this.itemTemp.precioUnitario),
      cubiertoPorSeguro: this.itemTemp.cubiertoPorSeguro,
    });
    this.itemTemp = { repuestoId: 0, cantidad: 1, precioUnitario: 0, cubiertoPorSeguro: false };
  }

  quitarDetalle(index: number): void {
    this.nuevaOrden.detalles.splice(index, 1);
  }

  nombreRepuesto(id: number): string {
    return this.repuestos.find((r) => r.id === id)?.nombre || 'Repuesto #' + id;
  }

  guardarOrden(): void {
    this.error = '';
    this.mensaje = '';

    if (!this.nuevaOrden.vehiculoId || this.nuevaOrden.detalles.length === 0) {
      this.error = 'Selecciona un vehículo y agrega al menos un repuesto.';
      return;
    }

    const usuario = this.authService.obtenerUsuarioActual();
    const payload: ReparacionRequest = {
      vehiculoId: Number(this.nuevaOrden.vehiculoId),
      jefeTallerId: this.nuevaOrden.jefeTallerId || usuario?.id || 1,
      fechaIngreso: this.nuevaOrden.fechaIngreso,
      estado: this.nuevaOrden.estado,
      detalles: this.nuevaOrden.detalles,
    };

    this.guardandoOrden = true;
    this.tallerService.registrarReparacion(payload).subscribe({
      next: () => {
        this.guardandoOrden = false;
        this.mensaje = 'Orden de reparación registrada en el historial.';
        this.nuevaOrden.detalles = [];
        this.tallerService.listarReparaciones().subscribe((data) => {
          this.reparaciones = data;
          this.cdr.detectChanges();
        });
      },
      error: (err: any) => {
        this.guardandoOrden = false;
        console.error('Error taller:', err);
        const detalleValidacion = err.error?.errors?.[0]?.defaultMessage;
        this.error =
          detalleValidacion ||
          err.error?.message ||
          err.error?.error ||
          `Error ${err.status} al guardar la orden.`;
        this.cdr.detectChanges();
      },
    });
  }

  completarOrden(id: number): void {
    this.tallerService.cambiarEstado(id, 'COMPLETADO').subscribe(() => {
      this.tallerService.listarReparaciones().subscribe((data) => {
        this.reparaciones = data;
        this.cdr.detectChanges();
      });
    });
  }
}