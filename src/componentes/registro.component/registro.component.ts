import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { UsuarioService } from '../../servicios/usuario.service';
import { Usuario, ROL_POR_DEFECTO } from '../../modelos/usuario.model';

@Component({
  selector: 'app-registro',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './registro.component.html',
  styleUrls: ['./registro.component.css']
})
export class RegistroComponent {
  mostrarFormulario = false;
  cargando = false;
  errorMessage = '';
  
  usuario: Usuario = {
    nombre: '',
    apellidos: '',
    telefono: '',
    nacionalidad: '',
    numPasaporte: '',
    contrasena: '',
    usuario: '',
    email: '',
    id_rol: ROL_POR_DEFECTO  // Asignar rol 3 por defecto
  };

  mostrarPassword = false;

  constructor(
    private router: Router,
    private usuarioService: UsuarioService
  ) {}

  toggleFormulario() {
    console.log('Toggle formulario - estado actual:', this.mostrarFormulario);
    this.mostrarFormulario = !this.mostrarFormulario;
    if (!this.mostrarFormulario) {
      this.resetFormulario();
      this.errorMessage = '';
    }
  }

  resetFormulario() {
    this.usuario = {
      nombre: '',
      apellidos: '',
      telefono: '',
      nacionalidad: '',
      numPasaporte: '',
      contrasena: '',
      usuario: '',
      email: '',
      id_rol: ROL_POR_DEFECTO  // Mantener el rol por defecto
    };
  }

  async onSubmit() {
    // Limpiar mensaje de error previo
    this.errorMessage = '';
    this.cargando = true;
    
    try {
      // Verificar si el username ya existe
      const usernameExiste = await this.usuarioService.verificarUsernameExistente(this.usuario.usuario).toPromise();
      if (usernameExiste) {
        this.errorMessage = 'El nombre de usuario ya está en uso. Por favor, elige otro.';
        this.cargando = false;
        return;
      }
      
      // Verificar si el email ya existe
      const emailExiste = await this.usuarioService.verificarEmailExistente(this.usuario.email).toPromise();
      if (emailExiste) {
        this.errorMessage = 'El correo electrónico ya está registrado.';
        this.cargando = false;
        return;
      }
      
      // Crear el usuario (el servicio agregará el rol si no existe)
      console.log('Intentando registrar usuario con rol por defecto:', this.usuario);
      
      this.usuarioService.crearUsuario(this.usuario).subscribe({
        next: (response) => {
          console.log('Registro exitoso:', response);
          alert(`¡Registro exitoso! Bienvenido ${this.usuario.nombre}`);
          this.toggleFormulario();
          this.cargando = false;
        },
        error: (error) => {
          console.error('Error en registro:', error);
          this.errorMessage = error.message || 'Error al crear la cuenta. Intenta nuevamente.';
          this.cargando = false;
        }
      });
      
    } catch (error) {
      console.error('Error en verificación:', error);
      this.errorMessage = 'Error al verificar los datos. Intenta nuevamente.';
      this.cargando = false;
    }
  }

  onCancel() {
    console.log('Registro cancelado');
    this.toggleFormulario();
  }

  togglePasswordVisibility() {
    this.mostrarPassword = !this.mostrarPassword;
  }

  irALogin() {
    console.log('Redirigiendo al login...');
    this.mostrarFormulario = false;
    this.resetFormulario();
    this.errorMessage = '';
    this.router.navigate(['/login']);
  }
}