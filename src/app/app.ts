import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminVehiculosComponent } from './components/admin-vehiculos/admin-vehiculos';
import { AdminAseguradorasComponent } from './components/admin-aseguradoras/admin-aseguradoras';
import { AdminPolizasComponent } from './components/admin-polizas/admin-polizas';
import { AdminInstitucionesComponent } from './components/admin-instituciones/admin-instituciones';
import { AuditoriaFlotasComponent } from './components/auditoria-flotas/auditoria-flotas';
import { LoginComponent } from './components/login/login';
import { TallerGestionComponent } from './components/taller-gestion/taller-gestion';
import { AuthService, UsuarioSesion } from './services/auth';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    LoginComponent,
    AdminVehiculosComponent,
    AdminAseguradorasComponent,
    AdminPolizasComponent,
    AdminInstitucionesComponent,
    AuditoriaFlotasComponent,
    TallerGestionComponent,
  ],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class AppComponent implements OnInit {
  usuario: UsuarioSesion | null = null;
  vistaActual = 'core';
  subVistaFlotas = 'instituciones';

  constructor(public authService: AuthService) {}

  ngOnInit(): void {
    this.sincronizarSesion();
  }

  sincronizarSesion(): void {
    this.usuario = this.authService.obtenerUsuarioActual();
    if (this.usuario) {
      this.vistaActual = this.authService.esAdministrador() ? 'core' : 'taller';
    }
  }

  cambiarVista(vista: string): void {
    if (vista === 'flotas' && !this.authService.esAdministrador()) return;
    this.vistaActual = vista;
  }

  salir(): void {
    this.authService.cerrarSesion();
    this.usuario = null;
  }
}