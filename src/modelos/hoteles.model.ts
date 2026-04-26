// src/app/modelos/hoteles.model.ts

export interface Hotel {
  id: number;
  nombre: string;
  ubicacion: string;
  ciudad?: string;
  direccion?: string;
  telefono?: string;
  email?: string;
  categoria?: number;
  precioMinimo: number;
  foto: string;
  descripcion: string;
  calificacion: number;
  servicios?: string[];
  politicas?: string;
  latitud?: number;
  longitud?: number;
  activo?: boolean;
  fechaCreacion?: Date | string;
  fechaActualizacion?: Date | string;
  esFavorito?: boolean; // Propiedad para UI
}

export interface Favorito {
  id: number;
  idUsuario: number;
  idHotel: number;
  fechaAgregado: Date | string;
  hotel?: Hotel;
}

export interface CrearHotelDTO {
  nombre: string;
  ubicacion: string;
  ciudad?: string;
  direccion?: string;
  telefono?: string;
  email?: string;
  categoria?: number;
  precioMinimo: number;
  foto: string;
  descripcion: string;
  calificacion: number;
  servicios?: string[];
}

export interface ActualizarHotelDTO {
  nombre?: string;
  ubicacion?: string;
  ciudad?: string;
  direccion?: string;
  telefono?: string;
  email?: string;
  categoria?: number;
  precioMinimo?: number;
  foto?: string;
  descripcion?: string;
  calificacion?: number;
  servicios?: string[];
  activo?: boolean;
}

export interface FiltroHoteles {
  termino?: string;
  ubicacion?: string;
  precioMaximo?: number;
  ciudad?: string;
  calificacionMinima?: number;
}