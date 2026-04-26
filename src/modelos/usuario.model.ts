export interface Usuario {
    id?: number;
    nombre: string;
    apellidos: string;
    usuario: string;
    email: string;
    telefono: string;
    nacionalidad: string;
    numPasaporte: string;
    contrasena: string;
    id_rol?: number;  
    fechaRegistro?: Date;
    activo?: boolean;
    hoteles?: any[];
}

// Para las respuestas del backend
export interface UsuarioResponse {
    id: number;
    nombre: string;
    apellidos: string;
    usuario: string;
    email: string;
    telefono: string;
    nacionalidad: string;
    numPasaporte: string;
    id_rol?: number;
    fechaRegistro?: string;
    activo?: boolean;
}

// Para login/autenticación
export interface LoginRequest {
    usuario: string;
    contrasena: string;
}

export interface AuthResponse {
    token: string;
    usuario: UsuarioResponse;
}

// Constante para el rol por defecto
export const ROL_POR_DEFECTO = 3; // Rol de usuario normal/cliente