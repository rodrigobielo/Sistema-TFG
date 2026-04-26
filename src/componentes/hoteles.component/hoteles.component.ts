// src/app/components/hoteles/hoteles.component.ts

import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { HotelesService } from '../../servicios/hoteles.service';
import { Hotel } from '../../modelos/hoteles.model';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-hoteles',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './hoteles.component.html',
  styleUrls: ['./hoteles.component.css']
})
export class HotelesComponent implements OnInit, OnDestroy {
  hoteles: Hotel[] = [];
  hotelesFiltrados: Hotel[] = [];
  terminoBusqueda: string = '';
  precioMaximo: number = 200; // Cambiado a 200 para que coincida con el slider del HTML
  ubicacionFiltro: string = '';
  ubicaciones: string[] = [];
  cargando: boolean = false;
  private subscriptions: Subscription = new Subscription();

  constructor(
    private hotelesService: HotelesService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.cargarHoteles();
    this.cargarUbicaciones();
    
    // Suscribirse a cambios en favoritos
    this.subscriptions.add(
      this.hotelesService.favoritos$.subscribe(() => {
        this.actualizarEstadoFavoritos();
      })
    );
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  cargarHoteles(): void {
    this.cargando = true;
    this.subscriptions.add(
      this.hotelesService.getHoteles().subscribe({
        next: (hoteles) => {
          this.hoteles = hoteles;
          this.filtrarHoteles();
          this.cargando = false;
        },
        error: (error) => {
          console.error('Error al cargar hoteles:', error);
          alert('No se pudieron cargar los hoteles. Verifique la conexión con el servidor.');
          this.cargando = false;
        }
      })
    );
  }

  cargarUbicaciones(): void {
    this.subscriptions.add(
      this.hotelesService.getUbicaciones().subscribe({
        next: (ubicaciones) => {
          this.ubicaciones = ubicaciones;
        },
        error: (error) => {
          console.error('Error al cargar ubicaciones:', error);
          // Si no funciona el endpoint, extraer de hoteles
          this.ubicaciones = [...new Set(this.hoteles.map(hotel => hotel.ubicacion))];
        }
      })
    );
  }

  filtrarHoteles(): void {
    this.hotelesFiltrados = this.hoteles.filter(hotel => {
      const coincideBusqueda = hotel.nombre.toLowerCase().includes(this.terminoBusqueda.toLowerCase()) ||
                              hotel.ubicacion.toLowerCase().includes(this.terminoBusqueda.toLowerCase()) ||
                              hotel.descripcion.toLowerCase().includes(this.terminoBusqueda.toLowerCase());
      
      const coincidePrecio = hotel.precioMinimo <= this.precioMaximo;
      const coincideUbicacion = this.ubicacionFiltro === '' || hotel.ubicacion === this.ubicacionFiltro;
      
      return coincideBusqueda && coincidePrecio && coincideUbicacion;
    });
  }

  actualizarEstadoFavoritos(): void {
    this.hoteles = this.hoteles.map(hotel => ({
      ...hotel,
      esFavorito: this.hotelesService.esFavorito(hotel.id)
    }));
    this.filtrarHoteles();
  }

  onBuscar(): void {
    this.filtrarHoteles();
  }

  limpiarFiltros(): void {
    this.terminoBusqueda = '';
    this.precioMaximo = 200;
    this.ubicacionFiltro = '';
    this.filtrarHoteles();
  }

  reservarAhora(hotel: Hotel): void {
    // Navegar a la página de reserva con el hotel seleccionado
    this.router.navigate(['/reservas', hotel.id], { state: { hotel } });
  }

  toggleFavorito(event: Event, hotel: Hotel): void {
    event.stopPropagation(); // Evitar que el click propague al botón de reserva
    
    if (!this.hotelesService['getUsuarioId']()) {
      alert('Por favor inicie sesión para agregar hoteles a favoritos');
      return;
    }
    
    this.subscriptions.add(
      this.hotelesService.toggleFavorito(hotel.id).subscribe({
        next: () => {
          hotel.esFavorito = !hotel.esFavorito;
          const mensaje = hotel.esFavorito 
            ? `${hotel.nombre} agregado a favoritos` 
            : `${hotel.nombre} eliminado de favoritos`;
          console.log(mensaje);
        },
        error: (error) => {
          console.error('Error al modificar favorito:', error);
          alert('Error al modificar favoritos. Intente nuevamente.');
        }
      })
    );
  }

  formatearPrecio(precio: number): string {
    return this.hotelesService.formatearPrecio(precio);
  }

  obtenerEstrellas(calificacion: number): string[] {
    const estrellasLlenas = Math.floor(calificacion);
    const tieneMediaEstrella = calificacion % 1 >= 0.5;
    const estrellasVacias = 5 - estrellasLlenas - (tieneMediaEstrella ? 1 : 0);
    
    return [
      ...Array(estrellasLlenas).fill('full'),
      ...(tieneMediaEstrella ? ['half'] : []),
      ...Array(estrellasVacias).fill('empty')
    ];
  }
}