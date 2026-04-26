import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

export interface Hotel {
  id: number;
  nombre: string;
  ubicacion: string;
  precioMinimo: number;
  foto: string;
  descripcion: string;
  calificacion: number;
}

@Component({
  selector: 'app-hoteles',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './hoteles.component.html',
  styleUrls: ['./hoteles.component.css']
})
export class HotelesComponent implements OnInit {
  hoteles: Hotel[] = [];
  hotelesFiltrados: Hotel[] = [];
  terminoBusqueda: string = '';
  precioMaximo: number = 1000;
  ubicacionFiltro: string = '';
  ubicaciones: string[] = [];

  ngOnInit(): void {
    this.cargarHoteles();
  }

  cargarHoteles(): void {
    this.hoteles = [
      {
        id: 1,
        nombre: 'Grand Plaza Hotel',
        ubicacion: 'Malabo, Guinea Ecuatorial',
        precioMinimo: 120,
        foto: 'assets/images/hotel1.jpg',
        descripcion: 'Hotel de lujo en el centro de Malabo con vistas espectaculares',
        calificacion: 4.8
      },
      {
        id: 2,
        nombre: 'Ocean View Resort',
        ubicacion: 'Bata, Guinea Ecuatorial',
        precioMinimo: 95,
        foto: 'assets/images/hotel2.jpg',
        descripcion: 'Resort frente al mar con piscina infinita',
        calificacion: 4.6
      },
      {
        id: 3,
        nombre: 'Mountain Paradise',
        ubicacion: 'Monte Alen, Guinea Ecuatorial',
        precioMinimo: 85,
        foto: 'assets/images/hotel3.jpg',
        descripcion: 'Rodeado de montañas, ideal para escapadas',
        calificacion: 4.4
      },
      {
        id: 4,
        nombre: 'City Central Hotel',
        ubicacion: 'Malabo, Guinea Ecuatorial',
        precioMinimo: 75,
        foto: 'assets/images/hotel4.jpg',
        descripcion: 'Moderno hotel en el distrito financiero',
        calificacion: 4.3
      },
      {
        id: 5,
        nombre: 'Beachfront Suites',
        ubicacion: 'Luba, Guinea Ecuatorial',
        precioMinimo: 110,
        foto: 'assets/images/hotel5.jpg',
        descripcion: 'Suites de lujo con vista al mar',
        calificacion: 4.7
      },
      {
        id: 6,
        nombre: 'Historic Downtown Inn',
        ubicacion: 'Mbini, Guinea Ecuatorial',
        precioMinimo: 90,
        foto: 'assets/images/hotel6.jpg',
        descripcion: 'Hotel boutique en el centro histórico',
        calificacion: 4.5
      }
    ];

    this.ubicaciones = [...new Set(this.hoteles.map(hotel => hotel.ubicacion))];
    this.filtrarHoteles();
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

  onBuscar(): void {
    this.filtrarHoteles();
  }

  limpiarFiltros(): void {
    this.terminoBusqueda = '';
    this.precioMaximo = 1000;
    this.ubicacionFiltro = '';
    this.filtrarHoteles();
  }

  reservarAhora(hotel: Hotel): void {
    console.log('Reservando hotel:', hotel);
    alert(`¡Gracias por tu interés! Pronto podrás reservar en ${hotel.nombre}`);
  }

  formatearPrecio(precio: number): string {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'XAF',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(precio);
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