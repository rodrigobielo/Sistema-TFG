// src/app/servicios/registro.service.ts

import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError, of } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';
import { Reserva, Hotel, Habitacion, CrearReservaDTO, ActualizarReservaDTO } from '../modelos/registro.model';

@Injectable({
  providedIn: 'root'
})
export class RegistroService {
  // Base URL de tu backend en el puerto 3333
  private apiUrl = 'http://localhost:3333/Reservas';
  private hotelesUrl = 'http://localhost:3333/Hoteles';
  private habitacionesUrl = 'http://localhost:3333/Habitaciones';

  constructor(private http: HttpClient) { }

  // Configuración de headers
  private getHeaders(): HttpHeaders {
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    });
  }

  // Manejo de errores
  private handleError(error: HttpErrorResponse) {
    let errorMessage = 'Ocurrió un error en la operación';
    
    if (error.error instanceof ErrorEvent) {
      // Error del lado del cliente
      errorMessage = `Error: ${error.error.message}`;
    } else {
      // Error del lado del servidor
      errorMessage = `Código de error: ${error.status}, Mensaje: ${error.message}`;
    }
    
    console.error('Error en servicio:', errorMessage);
    return throwError(() => new Error(errorMessage));
  }

  // ==================== RESERVAS ====================

  /**
   * Obtiene todas las reservas
   */
  getReservas(): Observable<Reserva[]> {
    return this.http.get<Reserva[]>(`${this.apiUrl}/Listar`, { headers: this.getHeaders() })
      .pipe(
        tap(reservas => console.log('Reservas obtenidas:', reservas)),
        map(reservas => reservas.map(reserva => ({
          ...reserva,
          fechaReserva: new Date(reserva.fechaReserva),
          fechaEntrada: new Date(reserva.fechaEntrada),
          fechaSalida: new Date(reserva.fechaSalida)
        }))),
        catchError(this.handleError)
      );
  }

  /**
   * Obtiene una reserva por su ID
   */
  getReservaById(id: number): Observable<Reserva> {
    return this.http.get<Reserva>(`${this.apiUrl}/${id}`, { headers: this.getHeaders() })
      .pipe(
        map(reserva => ({
          ...reserva,
          fechaReserva: new Date(reserva.fechaReserva),
          fechaEntrada: new Date(reserva.fechaEntrada),
          fechaSalida: new Date(reserva.fechaSalida)
        })),
        catchError(this.handleError)
      );
  }

  /**
   * Crea una nueva reserva
   */
  crearReserva(reserva: CrearReservaDTO): Observable<Reserva> {
    const reservaParaEnviar = {
      ...reserva,
      fechaReserva: reserva.fechaReserva instanceof Date ? reserva.fechaReserva.toISOString() : reserva.fechaReserva,
      fechaEntrada: reserva.fechaEntrada instanceof Date ? reserva.fechaEntrada.toISOString() : reserva.fechaEntrada,
      fechaSalida: reserva.fechaSalida instanceof Date ? reserva.fechaSalida.toISOString() : reserva.fechaSalida
    };

    return this.http.post<Reserva>(`${this.apiUrl}/Crear`, reservaParaEnviar, { headers: this.getHeaders() })
      .pipe(
        tap(reservaCreada => console.log('Reserva creada:', reservaCreada)),
        map(reserva => ({
          ...reserva,
          fechaReserva: new Date(reserva.fechaReserva),
          fechaEntrada: new Date(reserva.fechaEntrada),
          fechaSalida: new Date(reserva.fechaSalida)
        })),
        catchError(this.handleError)
      );
  }

  /**
   * Actualiza una reserva existente
   */
  actualizarReserva(id: number, reserva: ActualizarReservaDTO): Observable<Reserva> {
    const reservaParaEnviar = {
      ...reserva,
      fechaReserva: reserva.fechaReserva instanceof Date ? reserva.fechaReserva.toISOString() : reserva.fechaReserva,
      fechaEntrada: reserva.fechaEntrada instanceof Date ? reserva.fechaEntrada.toISOString() : reserva.fechaEntrada,
      fechaSalida: reserva.fechaSalida instanceof Date ? reserva.fechaSalida.toISOString() : reserva.fechaSalida
    };

    return this.http.put<Reserva>(`${this.apiUrl}/${id}`, reservaParaEnviar, { headers: this.getHeaders() })
      .pipe(
        tap(reservaActualizada => console.log('Reserva actualizada:', reservaActualizada)),
        map(reserva => ({
          ...reserva,
          fechaReserva: new Date(reserva.fechaReserva),
          fechaEntrada: new Date(reserva.fechaEntrada),
          fechaSalida: new Date(reserva.fechaSalida)
        })),
        catchError(this.handleError)
      );
  }

  /**
   * Elimina una reserva
   */
  eliminarReserva(id: number): Observable<boolean> {
    return this.http.delete(`${this.apiUrl}/${id}`, { headers: this.getHeaders(), observe: 'response' })
      .pipe(
        tap(response => console.log('Eliminación exitosa:', response.status)),
        map(() => true),
        catchError((error) => {
          if (error.status === 404) {
            return of(false);
          }
          return throwError(() => error);
        })
      );
  }

  // ==================== HOTELES ====================

  /**
   * Obtiene todos los hoteles
   */
  getHoteles(): Observable<Hotel[]> {
    return this.http.get<Hotel[]>(`${this.hotelesUrl}/Listar`, { headers: this.getHeaders() })
      .pipe(
        tap(hoteles => console.log('Hoteles obtenidos:', hoteles)),
        catchError(this.handleError)
      );
  }

  /**
   * Obtiene un hotel por su ID
   */
  getHotelById(id: number): Observable<Hotel> {
    return this.http.get<Hotel>(`${this.hotelesUrl}/${id}`, { headers: this.getHeaders() })
      .pipe(
        catchError(this.handleError)
      );
  }

  // ==================== HABITACIONES ====================

  /**
   * Obtiene todas las habitaciones
   */
  getHabitaciones(): Observable<Habitacion[]> {
    return this.http.get<Habitacion[]>(`${this.habitacionesUrl}/Listar`, { headers: this.getHeaders() })
      .pipe(
        tap(habitaciones => console.log('Habitaciones obtenidas:', habitaciones)),
        catchError(this.handleError)
      );
  }

  /**
   * Obtiene habitaciones por hotel
   */
  getHabitacionesByHotel(idHotel: number): Observable<Habitacion[]> {
    return this.http.get<Habitacion[]>(`${this.habitacionesUrl}/Hotel/${idHotel}`, { headers: this.getHeaders() })
      .pipe(
        tap(habitaciones => console.log(`Habitaciones del hotel ${idHotel}:`, habitaciones)),
        catchError(this.handleError)
      );
  }

  /**
   * Obtiene una habitación por su ID
   */
  getHabitacionById(id: number): Observable<Habitacion> {
    return this.http.get<Habitacion>(`${this.habitacionesUrl}/${id}`, { headers: this.getHeaders() })
      .pipe(
        catchError(this.handleError)
      );
  }

  // ==================== MÉTODOS AUXILIARES ====================

  /**
   * Genera un código único para la reserva
   */
  generarCodigoReserva(): string {
    const fecha = new Date();
    const año = fecha.getFullYear();
    const mes = String(fecha.getMonth() + 1).padStart(2, '0');
    const dia = String(fecha.getDate()).padStart(2, '0');
    const hora = String(fecha.getHours()).padStart(2, '0');
    const minuto = String(fecha.getMinutes()).padStart(2, '0');
    const segundo = String(fecha.getSeconds()).padStart(2, '0');
    const aleatorio = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    return `RES-${año}${mes}${dia}${hora}${minuto}${segundo}-${aleatorio}`;
  }

  /**
   * Calcula el precio total basado en días y precio por noche
   */
  calcularPrecioTotal(fechaEntrada: Date, fechaSalida: Date, precioPorNoche: number): number {
    const entrada = new Date(fechaEntrada);
    const salida = new Date(fechaSalida);
    const diffTime = Math.abs(salida.getTime() - entrada.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays * precioPorNoche;
  }

  /**
   * Valida que las fechas sean correctas
   */
  validarFechas(fechaEntrada: Date, fechaSalida: Date): { valido: boolean; mensaje: string } {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    
    if (fechaEntrada < hoy) {
      return { valido: false, mensaje: 'La fecha de entrada no puede ser anterior al día actual' };
    }
    
    if (fechaSalida <= fechaEntrada) {
      return { valido: false, mensaje: 'La fecha de salida debe ser posterior a la fecha de entrada' };
    }
    
    return { valido: true, mensaje: '' };
  }
}