import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../servicios/auth.service';
import { LoginCredentials, LoginResponse, UsuarioInfo } from '../../modelos/auth.model';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent implements OnInit {
  @Output() cancel = new EventEmitter<void>();
  @Output() loginSuccess = new EventEmitter<UsuarioInfo>();
  @Output() registerClick = new EventEmitter<void>();
  @Output() forgotPasswordClick = new EventEmitter<void>();

  mostrarLogin = false;
  mostrarPassword = false;
  recordarSesion = false;
  isLoading = false;
  errorMessage = '';

  credenciales: LoginCredentials = {
    email: '',
    contrasena: ''
  };

  constructor(private authService: AuthService) { }

  ngOnInit(): void {
    this.mostrarLogin = false;
    this.cargarSesionGuardada();
  }

  // Alternar visibilidad del formulario
  toggleFormulario(): void {
    console.log('Toggle login - estado actual:', this.mostrarLogin);
    this.mostrarLogin = !this.mostrarLogin;
    if (!this.mostrarLogin) {
      this.resetForm();
    }
  }

  onSubmit(): void {
    if (this.isLoading) return;
    
    this.isLoading = true;
    this.errorMessage = '';

    console.log('Intentando login con:', { email: this.credenciales.email });

    this.authService.login(this.credenciales).subscribe({
      next: (response: LoginResponse) => {
        console.log('Login exitoso:', response);
        
        // Guardar sesión si el usuario seleccionó "Recordarme"
        if (this.recordarSesion && response.usuario) {
          this.guardarSesion(response.usuario.email);
        }
        
        // Emitir evento de éxito
        this.loginSuccess.emit(response.usuario);
        
        // Cerrar el modal de login
        this.mostrarLogin = false;
        this.resetForm();
        this.isLoading = false;
        
        // Mostrar mensaje de bienvenida
        if (response.usuario) {
          console.log(`Bienvenido ${response.usuario.nombre} ${response.usuario.apellidos}`);
          // Puedes agregar un toast o notificación aquí
          alert(`¡Bienvenido ${response.usuario.nombre}!`);
        }
      },
      error: (error: Error) => {
        console.error('Error en login:', error);
        this.errorMessage = error.message || 'Error al iniciar sesión. Verifica tus credenciales.';
        this.isLoading = false;
      }
    });
  }

  togglePasswordVisibility(): void {
    this.mostrarPassword = !this.mostrarPassword;
  }

  onCancel(): void {
    this.mostrarLogin = false;
    this.resetForm();
    this.cancel.emit();
  }

  onRegister(event: Event): void {
    event.preventDefault();
    this.mostrarLogin = false; // Cerrar login antes de abrir registro
    this.registerClick.emit();
  }

  onForgotPassword(event: Event): void {
    event.preventDefault();
    this.forgotPasswordClick.emit();
  }

  clearErrorMessage(): void {
    this.errorMessage = '';
  }

  guardarSesion(email: string): void {
    localStorage.setItem('userSession', JSON.stringify({
      email: email,
      fecha: new Date(),
      recordado: true
    }));
  }

  cargarSesionGuardada(): void {
    const sessionGuardada = localStorage.getItem('userSession');
    if (sessionGuardada) {
      try {
        const session = JSON.parse(sessionGuardada);
        if (session.recordado && session.email) {
          this.credenciales.email = session.email;
          this.recordarSesion = true;
        }
      } catch (e) {
        console.error('Error al cargar sesión guardada:', e);
      }
    }
  }

  resetForm(): void {
    this.credenciales = {
      email: '',
      contrasena: ''
    };
    this.errorMessage = '';
    this.mostrarPassword = false;
    this.isLoading = false;
  }
}