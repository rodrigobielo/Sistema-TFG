// src/componentes/destinos.component/destinos.component.ts
import { Component, ElementRef, ViewChild, AfterViewInit, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';

interface Hotel {
  id: number;
  nombre: string;
  imagen: string;
  precioMinimo: number;
  ubicacion: string;
  rating: number;
  descripcion: string;
  amenities: string[];
}

@Component({
  selector: 'app-destinos',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './destinos.component.html',
  styleUrls: ['./destinos.component.css']
})
export class DestinosComponent implements AfterViewInit {
  @ViewChild('scrollContainer') scrollContainer!: ElementRef;
  
  // Control de desplazamiento
  canScrollLeft = false;
  canScrollRight = true;
  
  // Lista de hoteles más visitados
  hoteles: Hotel[] = [
    {
      id: 1,
      nombre: 'Hotel 3 de Agosto',
      imagen: '/tres de agosto.png',
      precioMinimo: 85000,
      ubicacion: 'Malabo, Guinea Ecuatorial',
      rating: 4.8,
      descripcion: 'Hotel de lujo en el corazón de Malabo con vistas espectaculares al mar.',
      amenities: ['WiFi Gratis', 'Piscina', 'Spa', 'Restaurante']
    },
    {
      id: 2,
      nombre: 'GRAND HOTEL DJIBLOHO',
      imagen: '/hotel djibloho.png',
      precioMinimo: 125000,
      ubicacion: 'Djibloho, Guinea Ecuatorial',
      rating: 4.9,
      descripcion: 'Experiencia de lujo en la nueva capital administrativa. Confort y elegancia.',
      amenities: ['WiFi Gratis', 'Piscina', 'Gimnasio', 'Bar']
    },
    {
      id: 3,
      nombre: 'PANAFRICA HOTEL BOUTIQUE & SPA',
      imagen: '/panafrica.png',
      precioMinimo: 95000,
      ubicacion: 'Bata, Guinea Ecuatorial',
      rating: 4.7,
      descripcion: 'Hotel boutique con spa exclusivo. Relax y bienestar garantizados.',
      amenities: ['WiFi Gratis', 'Spa', 'Restaurante', 'Terraza']
    },
    {
      id: 4,
      nombre: 'Hotel Sofitel Malabo',
      imagen: '/sofitel.png',
      precioMinimo: 150000,
      ubicacion: 'Malabo, Guinea Ecuatorial',
      rating: 4.9,
      descripcion: 'Lujo francés en el corazón de África. Servicio excepcional.',
      amenities: ['WiFi Gratis', 'Piscina', 'Spa', 'Gimnasio', 'Restaurante']
    },
    {
      id: 5,
      nombre: 'Hotel Bahía',
      imagen: 'https://via.placeholder.com/400x300?text=Hotel+Bahia',
      precioMinimo: 65000,
      ubicacion: 'Bata, Guinea Ecuatorial',
      rating: 4.5,
      descripcion: 'Frente al mar con vistas impresionantes. Ideal para negocios y placer.',
      amenities: ['WiFi Gratis', 'Restaurante', 'Estacionamiento']
    },
    {
      id: 6,
      nombre: 'Resort Annobón',
      imagen: 'https://via.placeholder.com/400x300?text=Resort+Annobon',
      precioMinimo: 110000,
      ubicacion: 'Annobón, Guinea Ecuatorial',
      rating: 4.8,
      descripcion: 'Paraíso tropical con playas vírgenes. Escapada perfecta.',
      amenities: ['WiFi Gratis', 'Piscina', 'Spa', 'Deportes Acuáticos']
    },
    {
      id: 7,
      nombre: 'Hotel Continental',
      imagen: 'https://via.placeholder.com/400x300?text=Hotel+Continental',
      precioMinimo: 55000,
      ubicacion: 'Bata, Guinea Ecuatorial',
      rating: 4.3,
      descripcion: 'Excelente ubicación en el centro de la ciudad. Ideal para viajes de negocios.',
      amenities: ['WiFi Gratis', 'Restaurante', 'Salas de Reuniones']
    },
    {
      id: 8,
      nombre: 'Resort Arena Blanca',
      imagen: 'https://via.placeholder.com/400x300?text=Arena+Blanca',
      precioMinimo: 180000,
      ubicacion: 'Costa, Guinea Ecuatorial',
      rating: 5.0,
      descripcion: 'Resort de playa con todo incluido. Experiencia única de lujo.',
      amenities: ['Todo Incluido', 'Piscina', 'Spa', 'Deportes Acuáticos', 'Kids Club']
    }
  ];

  ngAfterViewInit() {
    this.checkScrollButtons();
  }

  // Formatear precio en Francos CFA
  formatPrecio(precio: number): string {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'XOF',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(precio);
  }

  // Generar estrellas según rating
  getStars(rating: number): string[] {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    const stars = [];
    
    for (let i = 0; i < fullStars; i++) {
      stars.push('full');
    }
    
    if (hasHalfStar) {
      stars.push('half');
    }
    
    const emptyStars = 5 - stars.length;
    for (let i = 0; i < emptyStars; i++) {
      stars.push('empty');
    }
    
    return stars;
  }

  // ✅ NUEVO MÉTODO: Calcular porcentaje de desplazamiento
  getScrollProgress(): number {
    const container = this.scrollContainer?.nativeElement;
    if (!container) return 0;
    
    const scrollLeft = container.scrollLeft;
    const scrollWidth = container.scrollWidth - container.clientWidth;
    
    if (scrollWidth <= 0) return 0;
    
    return (scrollLeft / scrollWidth) * 100;
  }

  // Desplazar hacia la izquierda
  scrollLeft(): void {
    const container = this.scrollContainer.nativeElement;
    const scrollAmount = container.clientWidth * 0.8;
    container.scrollBy({
      left: -scrollAmount,
      behavior: 'smooth'
    });
    setTimeout(() => this.checkScrollButtons(), 300);
  }

  // Desplazar hacia la derecha
  scrollRight(): void {
    const container = this.scrollContainer.nativeElement;
    const scrollAmount = container.clientWidth * 0.8;
    container.scrollBy({
      left: scrollAmount,
      behavior: 'smooth'
    });
    setTimeout(() => this.checkScrollButtons(), 300);
  }

  // Verificar si se pueden desplazar los botones
  checkScrollButtons(): void {
    const container = this.scrollContainer.nativeElement;
    this.canScrollLeft = container.scrollLeft > 10;
    this.canScrollRight = container.scrollLeft + container.clientWidth < container.scrollWidth - 10;
  }

  // Manejar evento de scroll
  onScroll(): void {
    this.checkScrollButtons();
  }

  // Manejar clic en botón reservar
  reservarHotel(hotel: Hotel): void {
    console.log(`Reservando hotel: ${hotel.nombre} - Precio: ${this.formatPrecio(hotel.precioMinimo)}`);
    alert(`🛎️ Iniciando reserva en ${hotel.nombre}\n📍 ${hotel.ubicacion}\n💰 Desde ${this.formatPrecio(hotel.precioMinimo)} por noche`);
  }
}