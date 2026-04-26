import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError, of } from 'rxjs';
import { catchError, map, tap, retry } from 'rxjs/operators';
import { Usuario, UsuarioResponse, ROL_POR_DEFECTO } from '../modelos/usuario.model';

@Injectable({
  providedIn: 'root'
})
export class UsuarioService {
  
  // Base URL de tu gateway
  private baseUrl = 'http://localhost:3333';
  private usuariosEndpoint = `${this.baseUrl}/Usuarios`;
  
  constructor(private http: HttpClient) { }
  
  // Obtener headers con opciones
  private getHttpOptions() {
    return {
      headers: new HttpHeaders({
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      })
    };
  }
  
  /**
   * Preparar usuario para enviar al backend (agregar id_rol por defecto)
   * @param usuario Datos del usuario del formulario
   * @returns Usuario listo para enviar al backend
   */
  private prepararUsuarioParaBackend(usuario: Usuario): any {
    // Crear una copia del usuario para no modificar el original
    const usuarioParaEnviar = { ...usuario };
    
    // Si no tiene id_rol, asignar el rol por defecto (3)
    if (!usuarioParaEnviar.id_rol) {
      usuarioParaEnviar.id_rol = ROL_POR_DEFECTO;
    }
    
    console.log('Usuario preparado para backend (con rol 3 por defecto):', usuarioParaEnviar);
    return usuarioParaEnviar;
  }
  
  /**
   * Crear un nuevo usuario (registro)
   * @param usuario Datos del usuario a registrar
   * @returns Observable con el usuario creado
   */
  crearUsuario(usuario: Usuario): Observable<UsuarioResponse> {
    console.log('Enviando solicitud POST a:', `${this.usuariosEndpoint}/Crear`);
    console.log('Datos originales:', usuario);
    
    // Preparar usuario con rol por defecto
    const usuarioParaEnviar = this.prepararUsuarioParaBackend(usuario);
    
    return this.http.post<UsuarioResponse>(
      `${this.usuariosEndpoint}/Crear`, 
      usuarioParaEnviar, 
      this.getHttpOptions()
    ).pipe(
      tap(response => {
        console.log('Usuario creado exitosamente:', response);
      }),
      catchError(this.handleError)
    );
  }
  
  /**
   * Obtener todos los usuarios
   * @returns Observable con lista de usuarios
   */
  listarUsuarios(): Observable<UsuarioResponse[]> {
    console.log('Obteniendo lista de usuarios...');
    
    return this.http.get<UsuarioResponse[]>(
      `${this.usuariosEndpoint}/Listar`,
      this.getHttpOptions()
    ).pipe(
      tap(usuarios => {
        console.log(`${usuarios.length} usuarios encontrados`);
      }),
      catchError(this.handleError)
    );
  }
  
  /**
   * Obtener usuario por ID
   * @param id ID del usuario
   * @returns Observable con el usuario encontrado
   */
  obtenerUsuarioPorId(id: number): Observable<UsuarioResponse> {
    console.log(`Obteniendo usuario con ID: ${id}`);
    
    return this.http.get<UsuarioResponse>(
      `${this.usuariosEndpoint}/${id}`,
      this.getHttpOptions()
    ).pipe(
      tap(usuario => {
        console.log('Usuario encontrado:', usuario);
      }),
      catchError(this.handleError)
    );
  }
  
  /**
   * Actualizar usuario existente
   * @param id ID del usuario a actualizar
   * @param usuario Datos actualizados
   * @returns Observable con el usuario actualizado
   */
  actualizarUsuario(id: number, usuario: Usuario): Observable<UsuarioResponse> {
    console.log(`Actualizando usuario con ID: ${id}`);
    console.log('Datos actualizados:', usuario);
    
    // Si se actualiza, mantener el rol existente o asignar el por defecto
    const usuarioParaEnviar = { ...usuario };
    if (!usuarioParaEnviar.id_rol) {
      usuarioParaEnviar.id_rol = ROL_POR_DEFECTO;
    }
    
    return this.http.put<UsuarioResponse>(
      `${this.usuariosEndpoint}/${id}`,
      usuarioParaEnviar,
      this.getHttpOptions()
    ).pipe(
      tap(response => {
        console.log('Usuario actualizado:', response);
      }),
      catchError(this.handleError)
    );
  }
  
  /**
   * Eliminar usuario por ID
   * @param id ID del usuario a eliminar
   * @returns Observable con void
   */
  eliminarUsuario(id: number): Observable<void> {
    console.log(`Eliminando usuario con ID: ${id}`);
    
    return this.http.delete<void>(
      `${this.usuariosEndpoint}/${id}`,
      this.getHttpOptions()
    ).pipe(
      tap(() => {
        console.log(`Usuario con ID ${id} eliminado exitosamente`);
      }),
      catchError(this.handleError)
    );
  }
  
  /**
   * Verificar si un nombre de usuario ya existe
   * @param username Nombre de usuario a verificar
   * @returns Observable con boolean indicando si existe
   */
  verificarUsernameExistente(username: string): Observable<boolean> {
    return this.listarUsuarios().pipe(
      map(usuarios => {
        const existe = usuarios.some(user => user.usuario === username);
        console.log(`Verificando username "${username}": ${existe ? 'Ya existe' : 'Disponible'}`);
        return existe;
      }),
      catchError(error => {
        console.error('Error al verificar username:', error);
        return of(false);
      })
    );
  }
  
  /**
   * Verificar si un email ya existe
   * @param email Email a verificar
   * @returns Observable con boolean indicando si existe
   */
  verificarEmailExistente(email: string): Observable<boolean> {
    return this.listarUsuarios().pipe(
      map(usuarios => {
        const existe = usuarios.some(user => user.email === email);
        console.log(`Verificando email "${email}": ${existe ? 'Ya existe' : 'Disponible'}`);
        return existe;
      }),
      catchError(error => {
        console.error('Error al verificar email:', error);
        return of(false);
      })
    );
  }
  
  /**
   * Obtener hotel asociado a un usuario
   * @param id ID del usuario
   * @returns Observable con información del hotel
   */
  obtenerHotelPorUsuario(id: number): Observable<any> {
    console.log(`Obteniendo hotel del usuario con ID: ${id}`);
    
    return this.http.get(
      `${this.usuariosEndpoint}/${id}/hotel`,
      this.getHttpOptions()
    ).pipe(
      tap(response => {
        console.log('Hotel del usuario:', response);
      }),
      catchError(this.handleError)
    );
  }
  
  /**
   * Manejo de errores HTTP
   * @param error Error HTTP
   * @returns Observable con mensaje de error
   */
  private handleError(error: HttpErrorResponse): Observable<never> {
    let errorMessage = 'Ha ocurrido un error en la operación';
    
    if (error.error instanceof ErrorEvent) {
      // Error del lado del cliente
      errorMessage = `Error: ${error.error.message}`;
      console.error('Error del cliente:', error.error);
    } else {
      // Error del lado del servidor
      errorMessage = `Código: ${error.status}\nMensaje: ${error.message}`;
      console.error('Error del servidor:', {
        status: error.status,
        statusText: error.statusText,
        message: error.message,
        error: error.error
      });
      
      // Mensajes específicos según el código de estado
      if (error.status === 0) {
        errorMessage = 'No se pudo conectar al servidor. Verifica que el gateway esté corriendo en el puerto 8765';
      } else if (error.status === 400) {
        errorMessage = 'Datos inválidos. Verifica la información ingresada';
      } else if (error.status === 401) {
        errorMessage = 'No autorizado. Inicia sesión nuevamente';
      } else if (error.status === 403) {
        errorMessage = 'No tienes permisos para realizar esta acción';
      } else if (error.status === 404) {
        errorMessage = 'Recurso no encontrado';
      } else if (error.status === 409) {
        errorMessage = 'Conflicto: El nombre de usuario o email ya existe';
      } else if (error.status === 415) {
        errorMessage = 'Tipo de contenido no soportado. Asegúrate de enviar JSON';
      } else if (error.status === 500) {
        errorMessage = 'Error interno del servidor. Intenta más tarde';
      }
    }
    
    console.error('Error en UsuarioService:', errorMessage);
    return throwError(() => new Error(errorMessage));
  }
}