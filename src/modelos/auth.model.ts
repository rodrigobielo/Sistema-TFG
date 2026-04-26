// Modelo para credenciales de login
export interface LoginCredentials {
    email: string;
    contrasena: string;
}

// Modelo para la respuesta del login
export interface LoginResponse {
    success: boolean;
    message: string;
    token?: string;
    usuario?: UsuarioInfo;
}

// Modelo para la información del usuario autenticado
export interface UsuarioInfo {
    id: number;
    nombre: string;
    apellidos: string;
    telefono: string;
    email: string;
    rol: string;
    username: string;
}

// Modelo para verificar rol
export interface RolResponse {
    rol: string;
}

// Estado de la sesión
export interface SessionData {
    token: string;
    usuario: UsuarioInfo;
    fechaLogin: Date;
}