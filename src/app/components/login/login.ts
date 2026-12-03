import { ChangeDetectorRef, Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService, LoginPayload, RegistroPayload } from '../../services/auth';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class LoginComponent {
  @Output() loginExitoso = new EventEmitter<void>();

  modoRegistro = false;
  cargando = false;
  mensajeError = '';
  mensajeExito = '';

  credenciales: LoginPayload = {
    correo: '',
    contrasena: '',
  };

  nuevoUsuario: RegistroPayload = {
    correo: '',
    nombre: '',
    apellido: '',
    contrasena: '',
    rol: 'ADMINISTRADOR',
  };

  constructor(private authService: AuthService, private cdr: ChangeDetectorRef) {}

  iniciarSesion(): void {
    this.cargando = true;
    this.mensajeError = '';

    this.authService.login(this.credenciales).subscribe({
      next: () => {
        this.cargando = false;
        this.cdr.detectChanges();
        this.loginExitoso.emit();
      },
      error: () => {
        this.cargando = false;
        this.mensajeError = 'Correo o contraseña incorrectos.';
        this.cdr.detectChanges();
      },
    });
  }

  registrarUsuario(): void {
    this.cargando = true;
    this.mensajeError = '';
    this.mensajeExito = '';

    this.authService.registrar(this.nuevoUsuario).subscribe({
      next: () => {
        this.cargando = false;
        this.mensajeExito = 'Usuario registrado correctamente. Ahora puedes iniciar sesión.';
        this.credenciales.correo = this.nuevoUsuario.correo;
        this.credenciales.contrasena = '';
        this.modoRegistro = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.cargando = false;
        this.mensajeError = err.error?.message || 'No se pudo registrar el usuario.';
        this.cdr.detectChanges();
      },
    });
  }
}