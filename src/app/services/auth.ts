import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

export interface RolUsuario {
  id: number;
  nombre: string;
  descripcion: string;
}

export interface UsuarioSesion {
  id: number;
  correo: string;
  nombre: string;
  apellido: string;
  rol: RolUsuario;
}

export interface LoginPayload {
  correo: string;
  contrasena: string;
}

export interface RegistroPayload {
  correo: string;
  nombre: string;
  apellido: string;
  contrasena: string;
  rol: 'ADMINISTRADOR' | 'JEFE_TALLER';
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly apiUrl = 'https://core-flotas.onrender.com/api/auth';
  private readonly storageKey = 'core_flotas_usuario';

  constructor(private http: HttpClient) {}

  login(credenciales: LoginPayload): Observable<UsuarioSesion> {
    return this.http.post<UsuarioSesion>(`${this.apiUrl}/login`, credenciales).pipe(
      tap((usuario) => {
        if (typeof window !== 'undefined') {
          sessionStorage.setItem(this.storageKey, JSON.stringify(usuario));
        }
      })
    );
  }

  registrar(datos: RegistroPayload): Observable<UsuarioSesion> {
    return this.http.post<UsuarioSesion>(`${this.apiUrl}/registro`, datos);
  }

  cerrarSesion(): void {
    if (typeof window !== 'undefined') {
      sessionStorage.removeItem(this.storageKey);
    }
  }

  obtenerUsuarioActual(): UsuarioSesion | null {
    if (typeof window === 'undefined') return null;
    const raw = sessionStorage.getItem(this.storageKey);
    return raw ? (JSON.parse(raw) as UsuarioSesion) : null;
  }

  estaAutenticado(): boolean {
    return this.obtenerUsuarioActual() !== null;
  }

  esAdministrador(): boolean {
    return this.obtenerUsuarioActual()?.rol?.nombre === 'ADMINISTRADOR';
  }

  esJefeTaller(): boolean {
    return this.obtenerUsuarioActual()?.rol?.nombre === 'JEFE_TALLER';
  }
}