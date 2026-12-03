import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Repuesto {
  id?: number;
  codigo: string;
  nombre: string;
  precioBase: number;
}

export interface ItemRepuestoRequest {
  repuestoId: number;
  cantidad: number;
  precioUnitario: number;
  cubiertoPorSeguro: boolean;
}

export interface ReparacionRequest {
  vehiculoId: number;
  jefeTallerId: number;
  fechaIngreso: string;
  estado: 'PENDIENTE' | 'EN_PROGRESO' | 'COMPLETADO';
  detalles: ItemRepuestoRequest[];
}

export interface ReparacionResponse {
  id: number;
  vehiculo: { id: number; placa: string; modelo: string };
  jefeTaller: { id: number; nombre: string; apellido: string };
  fechaIngreso: string;
  estado: 'PENDIENTE' | 'EN_PROGRESO' | 'COMPLETADO' | 'CANCELADO';
  detalles: {
    id: number;
    cantidad: number;
    precioUnitario: number;
    cubiertoPorSeguro: boolean;
    repuesto: Repuesto;
  }[];
}

@Injectable({
  providedIn: 'root',
})
export class TallerService {
  private readonly apiUrl = 'https://core-flotas.onrender.com/api/taller';

  constructor(private http: HttpClient) {}

  listarRepuestos(): Observable<Repuesto[]> {
    return this.http.get<Repuesto[]>(`${this.apiUrl}/repuestos`);
  }

  crearRepuesto(repuesto: Repuesto): Observable<Repuesto> {
    return this.http.post<Repuesto>(`${this.apiUrl}/repuestos`, repuesto);
  }

  listarReparaciones(): Observable<ReparacionResponse[]> {
    return this.http.get<ReparacionResponse[]>(`${this.apiUrl}/reparaciones`);
  }

  registrarReparacion(payload: ReparacionRequest): Observable<ReparacionResponse> {
    return this.http.post<ReparacionResponse>(`${this.apiUrl}/reparaciones`, payload);
  }

  cambiarEstado(id: number, estado: string): Observable<ReparacionResponse> {
    return this.http.patch<ReparacionResponse>(`${this.apiUrl}/reparaciones/${id}/estado`, {
      estado,
    });
  }
}