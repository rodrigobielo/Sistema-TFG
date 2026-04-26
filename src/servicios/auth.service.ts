import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError, BehaviorSubject } from 'rxjs';
import { catchError, tap, map } from 'rxjs/operators';
import { LoginCredentials, LoginResponse, SessionData, UsuarioInfo } from '../modelos/auth.model';

@Injectable({
    providedIn: 'root'
})
export class AuthService {
    
    // URL del gateway
    private baseUrl = 'http://localhost:3333';
    private authEndpoint = `${this.baseUrl}/auth`;
    
    // Subject para manejar el estado de autenticación
    private currentUserSubject = new BehaviorSubject<UsuarioInfo | null>(null);
    public currentUser$ = this.currentUserSubject.asObservable();
    
    constructor(private http: HttpClient) {
        // Cargar sesión al iniciar el servicio
        this.cargarSesion();
    }
    
    private getHttpOptions() {
        const token = this.getToken();
        let headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        });
        
        if (token) {
            headers = headers.set('Authorization', `Bearer ${token}`);
        }
        
        return { headers };
    }
    
    /**
     * Iniciar sesión con email y contraseña
     */
    login(credentials: LoginCredentials): Observable<LoginResponse> {
        console.log('[AuthService] Enviando solicitud de login a:', `${this.authEndpoint}/login`);
        console.log('[AuthService] Credenciales:', { email: credentials.email, contrasena: '***' });
        
        return this.http.post<LoginResponse>(
            `${this.authEndpoint}/login`,
            credentials,
            this.getHttpOptions()
        ).pipe(
            tap(response => {
                console.log('[AuthService] Respuesta del login:', response);
                if (response.success && response.token && response.usuario) {
                    this.guardarSesion(response.token, response.usuario);
                }
            }),
            catchError(this.handleError)
        );
    }
    
    /**
     * Registrar nuevo usuario
     */
    register(userData: any): Observable<any> {
        console.log('[AuthService] Enviando solicitud de registro a:', `${this.authEndpoint}/register`);
        
        return this.http.post(
            `${this.authEndpoint}/register`,
            userData,
            this.getHttpOptions()
        ).pipe(
            tap(response => {
                console.log('[AuthService] Respuesta del registro:', response);
            }),
            catchError(this.handleError)
        );
    }
    
    /**
     * Cerrar sesión
     */
    logout(): void {
        localStorage.removeItem('authToken');
        localStorage.removeItem('userData');
        this.currentUserSubject.next(null);
        console.log('[AuthService] Sesión cerrada correctamente');
    }
    
    /**
     * Guardar sesión en localStorage
     */
    private guardarSesion(token: string, usuario: UsuarioInfo): void {
        const sessionData: SessionData = {
            token: token,
            usuario: usuario,
            fechaLogin: new Date()
        };
        
        localStorage.setItem('authToken', token);
        localStorage.setItem('userData', JSON.stringify(sessionData));
        this.currentUserSubject.next(usuario);
        console.log('[AuthService] Sesión guardada para usuario:', usuario.email);
    }
    
    /**
     * Cargar sesión guardada
     */
    private cargarSesion(): void {
        const userDataStr = localStorage.getItem('userData');
        const token = localStorage.getItem('authToken');
        
        if (userDataStr && token) {
            try {
                const sessionData: SessionData = JSON.parse(userDataStr);
                if (sessionData.usuario && sessionData.token) {
                    this.currentUserSubject.next(sessionData.usuario);
                    console.log('[AuthService] Sesión cargada para usuario:', sessionData.usuario.email);
                } else {
                    this.logout();
                }
            } catch (e) {
                console.error('[AuthService] Error al cargar sesión:', e);
                this.logout();
            }
        } else {
            console.log('[AuthService] No hay sesión guardada');
        }
    }
    
    /**
     * Verificar si el usuario está autenticado
     */
    isAuthenticated(): boolean {
        const token = localStorage.getItem('authToken');
        const isValid = !!token;
        console.log('[AuthService] Verificando autenticación:', isValid);
        return isValid;
    }
    
    /**
     * Obtener el token actual
     */
    getToken(): string | null {
        return localStorage.getItem('authToken');
    }
    
    /**
     * Obtener el usuario actual
     */
    getCurrentUser(): UsuarioInfo | null {
        return this.currentUserSubject.value;
    }
    
    /**
     * Verificar el rol del usuario
     */
    checkUserRole(userId: number): Observable<string> {
        return this.http.get<{ rol: string }>(
            `${this.authEndpoint}/check-role/${userId}`,
            this.getHttpOptions()
        ).pipe(
            map(response => response.rol),
            catchError(this.handleError)
        );
    }
    
    /**
     * Verificar si el usuario tiene un rol específico
     */
    hasRole(role: string): boolean {
        const user = this.getCurrentUser();
        const hasRole = user !== null && user.rol === role;
        console.log(`[AuthService] Verificando rol ${role}:`, hasRole);
        return hasRole;
    }
    
    /**
     * Actualizar perfil de usuario
     */
    updateProfile(userData: Partial<UsuarioInfo>): Observable<any> {
        const userId = this.getCurrentUser()?.id;
        if (!userId) {
            return throwError(() => new Error('Usuario no autenticado'));
        }
        
        return this.http.put(
            `${this.authEndpoint}/users/${userId}`,
            userData,
            this.getHttpOptions()
        ).pipe(
            tap(response => {
                console.log('[AuthService] Perfil actualizado:', response);
                // Actualizar usuario en sesión
                const currentUser = this.getCurrentUser();
                if (currentUser) {
                    const updatedUser = { ...currentUser, ...userData };
                    const token = this.getToken();
                    if (token) {
                        this.guardarSesion(token, updatedUser);
                    }
                }
            }),
            catchError(this.handleError)
        );
    }
    
    /**
     * Manejo de errores
     */
    private handleError(error: HttpErrorResponse): Observable<never> {
        let errorMessage = 'Ha ocurrido un error en la operación';
        
        if (error.error instanceof ErrorEvent) {
            errorMessage = `Error: ${error.error.message}`;
            console.error('[AuthService] Error del cliente:', error.error);
        } else {
            console.error('[AuthService] Error del servidor:', {
                status: error.status,
                statusText: error.statusText,
                message: error.message,
                error: error.error
            });
            
            if (error.status === 0) {
                errorMessage = 'No se pudo conectar al servidor. Verifica que el gateway esté corriendo en el puerto 3333';
            } else if (error.status === 401) {
                errorMessage = error.error?.message || 'Email o contraseña incorrectos';
            } else if (error.status === 404) {
                errorMessage = 'Endpoint no encontrado. Verifica la URL del gateway';
            } else if (error.status === 500) {
                errorMessage = 'Error interno del servidor. Intenta más tarde';
            } else {
                errorMessage = error.error?.message || `Error: ${error.status} - ${error.message}`;
            }
        }
        
        console.error('[AuthService] Error final:', errorMessage);
        return throwError(() => new Error(errorMessage));
    }
}