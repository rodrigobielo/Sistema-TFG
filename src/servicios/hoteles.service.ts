// src/app/servicios/hoteles.service.ts

import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError, of, BehaviorSubject } from 'rxjs';
import { catchError, map, tap, shareReplay } from 'rxjs/operators';
import { Hotel, CrearHotelDTO, ActualizarHotelDTO, FiltroHoteles, Favorito } from '../modelos/hoteles.model';

@Injectable({
  providedIn: 'root'
})
export class HotelesService {
  // Base URL del gateway en el puerto 3333
  private apiUrl = 'http://localhost:3333/Hoteles';
  private favoritosUrl = 'http://localhost:3333/Favoritos';
  
  // Cache para hoteles
  private hotelesCache$: Observable<Hotel[]> | null = null;
  private favoritosSubject = new BehaviorSubject<number[]>([]);
  public favoritos$ = this.favoritosSubject.asObservable();

  constructor(private http: HttpClient) { 
    this.cargarFavoritosIniciales();
  }

  // Configuración de headers
  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token'); // Si usas autenticación
    let headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    });
    
    if (token) {
      headers = headers.set('Authorization', `Bearer ${token}`);
    }
    
    return headers;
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
      
      if (error.status === 401) {
        errorMessage = 'No autorizado. Por favor inicie sesión nuevamente.';
      } else if (error.status === 403) {
        errorMessage = 'No tiene permisos para realizar esta operación.';
      } else if (error.status === 404) {
        errorMessage = 'El recurso solicitado no existe.';
      }
    }
    
    console.error('Error en servicio de hoteles:', errorMessage);
    return throwError(() => new Error(errorMessage));
  }

  // ==================== HOTELES ====================

  /**
   * Obtiene todos los hoteles con caché
   */
  getHoteles(ignorarCache: boolean = false): Observable<Hotel[]> {
    if (!ignorarCache && this.hotelesCache$) {
      return this.hotelesCache$;
    }
    
    this.hotelesCache$ = this.http.get<Hotel[]>(`${this.apiUrl}/Listar`, { headers: this.getHeaders() })
      .pipe(
        tap(hoteles => console.log('Hoteles obtenidos:', hoteles.length)),
        map(hoteles => hoteles.map(hotel => ({
          ...hotel,
          esFavorito: this.esFavorito(hotel.id)
        }))),
        shareReplay(1),
        catchError(this.handleError)
      );
    
    return this.hotelesCache$;
  }

  /**
   * Obtiene un hotel por su ID
   */
  getHotelById(id: number): Observable<Hotel> {
    return this.http.get<Hotel>(`${this.apiUrl}/${id}`, { headers: this.getHeaders() })
      .pipe(
        map(hotel => ({
          ...hotel,
          esFavorito: this.esFavorito(hotel.id)
        })),
        catchError(this.handleError)
      );
  }

  /**
   * Crea un nuevo hotel
   */
  crearHotel(hotel: CrearHotelDTO): Observable<Hotel> {
    return this.http.post<Hotel>(`${this.apiUrl}/Crear`, hotel, { headers: this.getHeaders() })
      .pipe(
        tap(nuevoHotel => {
          console.log('Hotel creado:', nuevoHotel);
          this.limpiarCache();
        }),
        catchError(this.handleError)
      );
  }

  /**
   * Actualiza un hotel existente
   */
  actualizarHotel(id: number, hotel: ActualizarHotelDTO): Observable<Hotel> {
    return this.http.put<Hotel>(`${this.apiUrl}/${id}`, hotel, { headers: this.getHeaders() })
      .pipe(
        tap(hotelActualizado => {
          console.log('Hotel actualizado:', hotelActualizado);
          this.limpiarCache();
        }),
        catchError(this.handleError)
      );
  }

  /**
   * Elimina un hotel
   */
  eliminarHotel(id: number): Observable<boolean> {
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

  /**
   * Busca hoteles por filtros
   */
  buscarHoteles(filtros: FiltroHoteles): Observable<Hotel[]> {
    let params = new HttpParams();
    
    if (filtros.termino) {
      params = params.set('termino', filtros.termino);
    }
    if (filtros.ubicacion) {
      params = params.set('ubicacion', filtros.ubicacion);
    }
    if (filtros.precioMaximo) {
      params = params.set('precioMaximo', filtros.precioMaximo.toString());
    }
    if (filtros.ciudad) {
      params = params.set('ciudad', filtros.ciudad);
    }
    if (filtros.calificacionMinima) {
      params = params.set('calificacionMinima', filtros.calificacionMinima.toString());
    }
    
    return this.http.get<Hotel[]>(`${this.apiUrl}/Buscar`, { headers: this.getHeaders(), params })
      .pipe(
        map(hoteles => hoteles.map(hotel => ({
          ...hotel,
          esFavorito: this.esFavorito(hotel.id)
        }))),
        catchError(this.handleError)
      );
  }

  /**
   * Obtiene hoteles por ubicación
   */
  getHotelesByUbicacion(ubicacion: string): Observable<Hotel[]> {
    return this.http.get<Hotel[]>(`${this.apiUrl}/Ubicacion/${ubicacion}`, { headers: this.getHeaders() })
      .pipe(
        catchError(this.handleError)
      );
  }

  /**
   * Obtiene todas las ubicaciones disponibles
   */
  getUbicaciones(): Observable<string[]> {
    return this.http.get<string[]>(`${this.apiUrl}/Ubicaciones`, { headers: this.getHeaders() })
      .pipe(
        catchError(this.handleError)
      );
  }

  // ==================== FAVORITOS ====================

  /**
   * Carga los favoritos iniciales del usuario
   */
  private cargarFavoritosIniciales(): void {
    const usuarioId = this.getUsuarioId();
    if (usuarioId) {
      this.getFavoritos(usuarioId).subscribe({
        next: (favoritos) => {
          const ids = favoritos.map(f => f.idHotel);
          this.favoritosSubject.next(ids);
        },
        error: (error) => console.error('Error cargando favoritos:', error)
      });
    }
  }

  /**
   * Obtiene el ID del usuario actual (ajusta según tu autenticación)
   */
  private getUsuarioId(): number | null {
    const usuario = localStorage.getItem('usuario');
    if (usuario) {
      try {
        return JSON.parse(usuario).id;
      } catch {
        return null;
      }
    }
    return null;
  }

  /**
   * Obtiene todos los favoritos de un usuario
   */
  getFavoritos(usuarioId: number): Observable<Favorito[]> {
    return this.http.get<Favorito[]>(`${this.favoritosUrl}/Usuario/${usuarioId}`, { headers: this.getHeaders() })
      .pipe(
        catchError(this.handleError)
      );
  }

  /**
   * Verifica si un hotel es favorito
   */
  esFavorito(hotelId: number): boolean {
    return this.favoritosSubject.value.includes(hotelId);
  }

  /**
   * Agrega un hotel a favoritos
   */
  agregarFavorito(hotelId: number): Observable<Favorito> {
    const usuarioId = this.getUsuarioId();
    
    if (!usuarioId) {
      alert('Debes iniciar sesión para agregar favoritos');
      return throwError(() => new Error('Usuario no autenticado'));
    }
    
    const favorito = {
      idUsuario: usuarioId,
      idHotel: hotelId,
      fechaAgregado: new Date()
    };
    
    return this.http.post<Favorito>(`${this.favoritosUrl}/Agregar`, favorito, { headers: this.getHeaders() })
      .pipe(
        tap(() => {
          const idsActuales = this.favoritosSubject.value;
          this.favoritosSubject.next([...idsActuales, hotelId]);
          this.actualizarEstadoFavoritoEnCache(hotelId, true);
          console.log('Hotel agregado a favoritos:', hotelId);
        }),
        catchError(this.handleError)
      );
  }

  /**
   * Elimina un hotel de favoritos
   */
  eliminarFavorito(hotelId: number): Observable<boolean> {
    const usuarioId = this.getUsuarioId();
    
    if (!usuarioId) {
      return throwError(() => new Error('Usuario no autenticado'));
    }
    
    return this.http.delete(`${this.favoritosUrl}/Eliminar/${usuarioId}/${hotelId}`, { headers: this.getHeaders(), observe: 'response' })
      .pipe(
        tap(() => {
          const idsActuales = this.favoritosSubject.value;
          this.favoritosSubject.next(idsActuales.filter(id => id !== hotelId));
          this.actualizarEstadoFavoritoEnCache(hotelId, false);
          console.log('Hotel eliminado de favoritos:', hotelId);
        }),
        map(() => true),
        catchError((error) => {
          if (error.status === 404) {
            return of(false);
          }
          return throwError(() => error);
        })
      );
  }

  /**
   * Alterna el estado de favorito
   */
  toggleFavorito(hotelId: number): Observable<boolean | Favorito> {
    if (this.esFavorito(hotelId)) {
      return this.eliminarFavorito(hotelId);
    } else {
      return this.agregarFavorito(hotelId);
    }
  }

  /**
   * Obtiene los hoteles favoritos del usuario
   */
  getHotelesFavoritos(): Observable<Hotel[]> {
    const usuarioId = this.getUsuarioId();
    
    if (!usuarioId) {
      return of([]);
    }
    
    return this.http.get<Hotel[]>(`${this.favoritosUrl}/Hoteles/${usuarioId}`, { headers: this.getHeaders() })
      .pipe(
        map(hoteles => hoteles.map(hotel => ({
          ...hotel,
          esFavorito: true
        }))),
        catchError(this.handleError)
      );
  }

  // ==================== MÉTODOS AUXILIARES ====================

  /**
   * Limpia la caché de hoteles
   */
  limpiarCache(): void {
    this.hotelesCache$ = null;
  }

  /**
   * Actualiza el estado de favorito en la caché
   */
  private actualizarEstadoFavoritoEnCache(hotelId: number, esFavorito: boolean): void {
    if (this.hotelesCache$) {
      this.hotelesCache$.subscribe(hoteles => {
        const hotelActualizado = hoteles.find(h => h.id === hotelId);
        if (hotelActualizado) {
          hotelActualizado.esFavorito = esFavorito;
        }
      }).unsubscribe();
    }
  }

  /**
   * Formatea el precio en moneda local
   */
  formatearPrecio(precio: number): string {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'XAF',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(precio);
  }
}