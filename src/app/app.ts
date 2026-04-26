import { Component, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { NavbarComponent } from '../componentes/navbar.component/navbar.component';
import { CarruselComponent } from '../componentes/carrusel.component/carrusel.component';
import { DestinosComponent } from '../componentes/destinos.component/destinos.component';
import { OtrosComponentesComponent } from '../componentes/otros.componentes/otros.componentes';
import { FooterComponent } from '../componentes/footer.component/footer.component';
import { RegistroComponent } from '../componentes/registro.component/registro.component';
import { LoginComponent } from '../componentes/login.component/login.component';
import { HotelesComponent } from '../componentes/hoteles.component/hoteles.component';
import { ReservasComponent } from '../componentes/reservas.component/reservas.component';
import { AuthService } from '../servicios/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    NavbarComponent,
    CarruselComponent,
    DestinosComponent,
    OtrosComponentesComponent,
    FooterComponent,
    RegistroComponent,
    LoginComponent,
    HotelesComponent,
    ReservasComponent
  ],
  templateUrl: './app.html',
  styles: [`
    .main-content {
      min-height: 100vh;
    }
    
    /* Estilos para notificaciones toast */
    .toast-notification {
      position: fixed;
      top: 80px;
      right: 20px;
      z-index: 9999;
      animation: slideInRight 0.3s ease-out;
    }
    
    @keyframes slideInRight {
      from {
        transform: translateX(100%);
        opacity: 0;
      }
      to {
        transform: translateX(0);
        opacity: 1;
      }
    }
    
    /* Estilos para el componente de reservas */
    app-reservas {
      display: block;
      min-height: calc(100vh - 200px);
    }
  `]
})
export class App {
  title = 'ecua-turismo';
  
  // Flags para controlar qué contenido mostrar
  mostrarHotelesFlag = false;
  mostrarContenidoPrincipalFlag = true;
  mostrarReservasFlag = false;
  
  // Notificaciones
  mostrarNotificacion = false;
  mensajeNotificacion = '';
  tipoNotificacion: 'success' | 'error' | 'info' | 'warning' = 'success';
  
  @ViewChild('registroComponent') registroComponent!: RegistroComponent;
  @ViewChild('loginComponent') loginComponent!: LoginComponent;
  @ViewChild('navbarComponent') navbarComponent!: NavbarComponent;
  
  constructor(private authService: AuthService) {}
  
  // Método para abrir el formulario de registro
  abrirRegistro() {
    console.log('Abriendo formulario de registro');
    if (this.registroComponent) {
      this.registroComponent.toggleFormulario();
    }
  }
  
  // Método para abrir el formulario de login
  abrirLogin() {
    console.log('Abriendo formulario de login');
    if (this.loginComponent) {
      this.loginComponent.toggleFormulario();
    }
  }
  
  // Método para mostrar el componente de hoteles
  mostrarComponenteHoteles() {
    this.resetearFlags();
    this.mostrarHotelesFlag = true;
    this.mostrarContenidoPrincipalFlag = false;
    this.mostrarReservasFlag = false;
  }
  
  // Método para mostrar el componente de reservas
  mostrarComponenteReservas() {
    // Verificar si el usuario está autenticado
    if (!this.authService.isAuthenticated()) {
      this.mostrarNotificacionTemporal('Debes iniciar sesión para ver tus reservas', 'warning');
      this.abrirLogin();
      return;
    }
    
    this.resetearFlags();
    this.mostrarReservasFlag = true;
    this.mostrarHotelesFlag = false;
    this.mostrarContenidoPrincipalFlag = false;
    this.mostrarNotificacionTemporal('Cargando tus reservas...', 'info');
  }
  
  // Método para mostrar el contenido principal (carrusel, destinos, otros)
  mostrarContenidoPrincipal() {
    this.resetearFlags();
    this.mostrarContenidoPrincipalFlag = true;
    this.mostrarHotelesFlag = false;
    this.mostrarReservasFlag = false;
  }
  
  // Resetear todos los flags
  private resetearFlags() {
    this.mostrarHotelesFlag = false;
    this.mostrarContenidoPrincipalFlag = false;
    this.mostrarReservasFlag = false;
  }
  
  // ========== MÉTODOS PARA EL NAVBAR AUTENTICADO ==========
  
  // Manejar cierre de sesión
  onLogout() {
    console.log('Usuario cerró sesión');
    this.authService.logout();
    this.mostrarNotificacionTemporal('Sesión cerrada correctamente', 'success');
    // Reiniciar a la vista principal
    this.mostrarContenidoPrincipal();
  }
  
  // Manejar clic en perfil
  onPerfilClick() {
    console.log('Navegando al perfil del usuario');
    this.mostrarNotificacionTemporal('Redirigiendo a tu perfil...', 'info');
    // Aquí puedes implementar la navegación al perfil
  }
  
  // Manejar clic en notificaciones
  onNotificacionesClick() {
    console.log('Abriendo panel de notificaciones');
    this.mostrarNotificacionTemporal('Tienes 3 notificaciones nuevas', 'info');
  }
  
  // Manejar clic en favoritos
  onFavoritosClick() {
    console.log('Navegando a hoteles favoritos');
    this.mostrarNotificacionTemporal('Cargando tus hoteles favoritos...', 'info');
  }
  
  // Método para login exitoso
  onLoginSuccess(usuario: any) {
    console.log('Login exitoso en App component:', usuario);
    this.mostrarNotificacionTemporal(`¡Bienvenido ${usuario.nombre}!`, 'success');
    
    // Si el usuario hizo clic en "Mis reservas" antes de loguearse,
    // podrías redirigirlo automáticamente a reservas
    if (this.mostrarReservasFlag) {
      setTimeout(() => {
        this.mostrarComponenteReservas();
      }, 1000);
    }
  }
  
  // Método para mostrar notificaciones temporales
  mostrarNotificacionTemporal(mensaje: string, tipo: 'success' | 'error' | 'info' | 'warning') {
    this.mensajeNotificacion = mensaje;
    this.tipoNotificacion = tipo;
    this.mostrarNotificacion = true;
    
    // Ocultar la notificación después de 3 segundos
    setTimeout(() => {
      this.mostrarNotificacion = false;
    }, 3000);
  }
  
  // Método para obtener la clase CSS según el tipo de notificación
  getNotificacionClass(): string {
    const baseClass = 'toast-notification shadow-lg rounded';
    switch (this.tipoNotificacion) {
      case 'success':
        return `${baseClass} bg-success text-white`;
      case 'error':
        return `${baseClass} bg-danger text-white`;
      case 'warning':
        return `${baseClass} bg-warning text-dark`;
      case 'info':
        return `${baseClass} bg-info text-white`;
      default:
        return `${baseClass} bg-primary text-white`;
    }
  }
  
  // Método para cerrar la notificación manualmente
  cerrarNotificacion() {
    this.mostrarNotificacion = false;
  }
}