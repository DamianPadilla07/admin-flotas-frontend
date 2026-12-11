import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface DetalleAuditoriaItem {
  fecha: string;
  repuesto: string;
  cantidad: number;
  costoBase: number;
  coberturaSeguro: number;
  porcentajeCobertura: number;
  penalizacionReincidencia: number;
  gastoRealInstitucion: number;
}

export interface AuditoriaVehiculo {
  vehiculoId: number;
  placa: string;
  modelo: string;
  institucion?: string;
  institucionNombre?: string;
  numeroPoliza: string;
  aseguradora?: string;
  aseguradoraNombre?: string;
  umbralMaximo?: number;
  umbralDepreciacion?: number;
  presupuestoAnual?: number;
  balancePresupuesto?: number;
  hallazgoComparativo?: string;
  ahorroSeguros: number;
  gastoNeto: number;
  porcentajeRiesgo: number;
  estadoSugerido: 'RENTABLE' | 'EN OBSERVACIÓN' | 'DAR DE BAJA';
  totalReparaciones: number;
  detalles: DetalleAuditoriaItem[];
}
export interface ResumenFlota {
  institucionNombre: string;
  vehiculosEvaluados: number;
  ahorroPorSeguros: number;
  perdidasOperativas: number;
  cantidadRentables: number;
  cantidadObservacion: number;
  cantidadDarDeBaja: number;
}

export interface InstitucionItem {
  id: number;
  ruc: string;
  razonSocial: string;
}

@Injectable({
  providedIn: 'root',
})
export class AuditoriaService {
  private readonly apiUrl = 'https://core-flotas.onrender.com/api';

  constructor(private http: HttpClient) {}

  obtenerInstituciones(): Observable<InstitucionItem[]> {
    return this.http.get<InstitucionItem[]>(`${this.apiUrl}/instituciones`);
  }

  auditarVehiculos(
    institucionId?: number | null,
    fechaInicio?: string,
    fechaFin?: string
  ): Observable<AuditoriaVehiculo[]> {
    const params = this.construirParams(institucionId, fechaInicio, fechaFin);
    return this.http.get<AuditoriaVehiculo[]>(`${this.apiUrl}/auditoria/vehiculos`, { params });
  }

  obtenerResumen(
    institucionId?: number | null,
    fechaInicio?: string,
    fechaFin?: string
  ): Observable<ResumenFlota> {
    const params = this.construirParams(institucionId, fechaInicio, fechaFin);
    return this.http.get<ResumenFlota>(`${this.apiUrl}/auditoria/resumen`, { params });
  }

  private construirParams(
    institucionId?: number | null,
    fechaInicio?: string,
    fechaFin?: string
  ): HttpParams {
    let params = new HttpParams();
    if (institucionId != null) {
      params = params.set('institucionId', institucionId.toString());
    }
    if (fechaInicio) {
      params = params.set('fechaInicio', fechaInicio);
    }
    if (fechaFin) {
      params = params.set('fechaFin', fechaFin);
    }
    return params;
  }

 getDepreciacionPorMarca(institucionId?: number | null, fechaInicio?: string, fechaFin?: string): Observable<any[]> {
  let params: any = {};
  if (institucionId) params.institucionId = institucionId;
  if (fechaInicio) params.fechaInicio = fechaInicio;
  if (fechaFin) params.fechaFin = fechaFin;

  return this.http.get<any[]>(`${this.apiUrl}/depreciacion-marcas`, { params });
}
}