import { Component, HostListener, Output, EventEmitter, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../servicios/auth.service';
import { UsuarioInfo } from '../../modelos/auth.model';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css']
})
export class NavbarComponent implements OnInit, OnDestroy {
  isScrolled = false;
  isAuthenticated = false;
  currentUser: UsuarioInfo | null = null;
  notificacionesNoLeidas = 3; // Contador de notificaciones no leídas
  private authSubscription: Subscription | null = null;
  
  // Outputs para comunicación con el componente padre
  @Output() registerClick = new EventEmitter<void>();
  @Output() loginClick = new EventEmitter<void>();
  @Output() hotelesClick = new EventEmitter<void>();
  @Output() inicioClick = new EventEmitter<void>();
  @Output() logoutClick = new EventEmitter<void>();
  @Output() perfilClick = new EventEmitter<void>();
  @Output() notificacionesClick = new EventEmitter<void>();
  @Output() misReservasClick = new EventEmitter<void>();
  @Output() favoritosClick = new EventEmitter<void>();
  
  // Output para login exitoso (opcional)
  @Output() loginSuccess = new EventEmitter<UsuarioInfo>();

  constructor(private authService: AuthService) {}

  ngOnInit() {
    // Suscribirse a los cambios de autenticación
    this.authSubscription = this.authService.currentUser$.subscribe(usuario => {
      this.currentUser = usuario;
      this.isAuthenticated = !!usuario;
      console.log('Estado de autenticación cambiado en Navbar:', { 
        isAuthenticated: this.isAuthenticated, 
        usuario: usuario?.email 
      });
    });
  }

  ngOnDestroy() {
    if (this.authSubscription) {
      this.authSubscription.unsubscribe();
    }
  }

  @HostListener('window:scroll', [])
  onWindowScroll() {
    this.isScrolled = window.scrollY > 50;
  }

  /**
   * Abrir formulario de inicio de sesión
   */
  onLogin() {
    console.log('[Navbar] Abriendo formulario de inicio de sesión');
    this.loginClick.emit();
  }

  /**
   * Abrir formulario de registro
   */
  onRegister() {
    console.log('[Navbar] Abriendo formulario de registro');
    this.registerClick.emit();
  }
  
  /**
   * Mostrar componente de hoteles
   */
  onHotelesClick() {
    console.log('[Navbar] Mostrando componente de hoteles');
    this.hotelesClick.emit();
  }
  
  /**
   * Mostrar contenido principal (inicio)
   */
  onInicioClick() {
    console.log('[Navbar] Mostrando contenido principal');
    this.inicioClick.emit();
  }

  /**
   * Cerrar sesión
   */
  onLogout() {
    console.log('[Navbar] Cerrando sesión');
    this.authService.logout();
    this.logoutClick.emit();
  }

  /**
   * Navegar al perfil del usuario
   */
  onPerfil() {
    console.log('[Navbar] Navegando al perfil');
    this.perfilClick.emit();
  }

  /**
   * Abrir panel de notificaciones
   */
  onNotificaciones() {
    console.log('[Navbar] Abriendo notificaciones');
    this.notificacionesClick.emit();
    // Opcional: resetear contador al abrir
    // this.notificacionesNoLeidas = 0;
  }

  /**
   * Navegar a mis reservas
   */
  onMisReservas() {
    console.log('[Navbar] Navegando a mis reservas');
    this.misReservasClick.emit();
  }

  /**
   * Navegar a favoritos
   */
  onFavoritos() {
    console.log('[Navbar] Navegando a favoritos');
    this.favoritosClick.emit();
  }

  /**
   * Obtener nombre completo del usuario
   */
  getNombreCompleto(): string {
    if (!this.currentUser) return '';
    return `${this.currentUser.nombre} ${this.currentUser.apellidos}`;
  }

  /**
   * Obtener iniciales para el avatar
   */
  getIniciales(): string {
    if (!this.currentUser) return 'U';
    const nombreInicial = this.currentUser.nombre?.charAt(0) || '';
    const apellidoInicial = this.currentUser.apellidos?.charAt(0) || '';
    return `${nombreInicial}${apellidoInicial}`.toUpperCase();
  }

  /**
   * Verificar si el usuario es administrador
   */
  isAdmin(): boolean {
    return this.currentUser?.rol === 'admin';
  }

  /**
   * Verificar si el usuario es cliente
   */
  isCliente(): boolean {
    return this.currentUser?.rol === 'cliente';
  }

  /**
   * Marcar notificaciones como leídas
   */
  marcarNotificacionesLeidas() {
    this.notificacionesNoLeidas = 0;
  }
}