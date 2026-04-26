// src/app/modelos/registro.model.ts

export interface Hotel {
  id: number;
  nombre: string;
  ciudad: string;
  direccion?: string;
  telefono?: string;
  email?: string;
  categoria?: number;
}

export interface Habitacion {
  id: number;
  idHotel: number;
  nombre: string;
  tipo: string;
  precioPorNoche: number;
  capacidad: number;
  disponible: boolean;
  descripcion?: string;
}

export interface Reserva {
  id: number;
  fechaReserva: Date | string;
  fechaEntrada: Date | string;
  fechaSalida: Date | string;
  numeroHuespedes: number;
  precioTotal: number;
  pedidoEspecial: string;
  estadoReserva: 'pendiente' | 'confirmada' | 'cancelada';
  codigo: string;
  idHotel?: number;
  nombreHotel?: string;
  idHabitacion?: number;
  nombreHabitacion?: string;
  nombreCliente?: string;
}

export interface CrearReservaDTO {
  fechaReserva: Date | string;
  fechaEntrada: Date | string;
  fechaSalida: Date | string;
  numeroHuespedes: number;
  precioTotal: number;
  pedidoEspecial: string;
  estadoReserva: string;
  codigo: string;
  idHotel: number;
  idHabitacion: number;
  nombreCliente: string;
}

export interface ActualizarReservaDTO {
  id?: number;
  fechaReserva?: Date | string;
  fechaEntrada?: Date | string;
  fechaSalida?: Date | string;
  numeroHuespedes?: number;
  precioTotal?: number;
  pedidoEspecial?: string;
  estadoReserva?: string;
  codigo?: string;
  idHotel?: number;
  idHabitacion?: number;
  nombreCliente?: string;
}