// src/componentes/otros.componentes/otros.componentes.ts
import { Component, ElementRef, ViewChild, AfterViewInit, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

interface LugarTuristico {
  id: number;
  nombre: string;
  imagen: string;
  ubicacion: string;
  likes: number;
  liked: boolean;
  descripcion: string;
  destacado: boolean;
}

@Component({
  selector: 'app-otros-componentes',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './otros.componentes.html',
  styleUrls: ['./otros.componentes.css']
})
export class OtrosComponentesComponent implements AfterViewInit, OnInit {
  
  @ViewChild('scrollContainer') scrollContainer!: ElementRef;
  
  // Control de desplazamiento
  canScrollLeft = false;
  canScrollRight = true;
  
  // Lista de lugares turísticos
  lugares: LugarTuristico[] = [
    {
      id: 1,
      nombre: 'Paseo Marítimo de Malabo',
      imagen: '../Turismo/Paseo Marítimo de Malabo.png',
      ubicacion: 'Malabo, Guinea Ecuatorial',
      likes: 1247,
      liked: false,
      descripcion: 'Hermoso paseo costero con vistas espectaculares al Golfo de Guinea.',
      destacado: true
    },
    {
      id: 2,
      nombre: 'Cascada de Ureka',
      imagen: '../Turismo/Cascada de Ureka.png',
      ubicacion: 'Ureka, Bioko Sur',
      likes: 892,
      liked: false,
      descripcion: 'Impresionante cascada en medio de la selva tropical.',
      destacado: true
    },
    {
      id: 3,
      nombre: 'Playa de Arena Blanca',
      imagen: '../Turismo/Arena blanca.png',
      ubicacion: 'Costa, Guinea Ecuatorial',
      likes: 2156,
      liked: false,
      descripcion: 'Playas de arena blanca y aguas cristalinas.',
      destacado: true
    },
    {
      id: 4,
      nombre: 'Catedral de Malabo',
      imagen: '../Turismo/Catedral de Malabo.png',
      ubicacion: 'Malabo, Guinea Ecuatorial',
      likes: 756,
      liked: false,
      descripcion: 'Impresionante catedral neogótica del siglo XIX.',
      destacado: false
    },
    {
      id: 5,
      nombre: 'Palacio del pueblo',
      imagen: '../Turismo/Palacio del pueblo de Malabo.png',
      ubicacion: 'Bioko Norte',
      likes: 643,
      liked: false,
      descripcion: 'Palacio del pueblo de Malabo.',
      destacado: false
    },
    {
      id: 6,
      nombre: 'Islote de Sipopo',
      imagen: '../Turismo/Islote de Sipop.png',
      ubicacion: 'Región Insular',
      likes: 923,
      liked: false,
      descripcion: 'Paraíso tropical con playas vírgenes y aguas turquesas.',
      destacado: false
    },
    {
      id: 7,
      nombre: 'Playa de Annobón',
      imagen: '../Turismo/Playa de Annobón.png',
      ubicacion: 'Annobón, Guinea Ecuatorial',
      likes: 534,
      liked: false,
      descripcion: 'Colección de arte africano contemporáneo.',
      destacado: false
    },
    {
      id: 8,
      nombre: 'Lago Biao',
      imagen: '../Turismo/Lago Biaó de Moka.png',
      ubicacion: 'Bioko Sur',
      likes: 478,
      liked: false,
      descripcion: 'Crater volcánico convertido en lago.',
      destacado: false
    },
    {
      id: 9,
      nombre: 'Basílica Inmaculada Concepción',
      imagen: '../Turismo/Basílica.png',
      ubicacion: 'Mongomo, Guinea Ecuatorial',
      likes: 678,
      liked: false,
      descripcion: 'Mercado vibrante con artesanía local.',
      destacado: false
    },
    {
      id: 10,
      nombre: 'Reserva Natural de Río Muni',
      imagen: '/turismo/rio-muni.png',
      ubicacion: 'Río Muni',
      likes: 567,
      liked: false,
      descripcion: 'Reserva natural con gran biodiversidad.',
      destacado: false
    }
  ];

  // Propiedad computada para el total de likes
  get totalLikes(): number {
    return this.lugares.reduce((total, lugar) => total + lugar.likes, 0);
  }

  ngOnInit(): void {
    this.cargarLikesDesdeLocalStorage();
  }

  ngAfterViewInit() {
    this.checkScrollButtons();
  }

  // Formatear el número de likes
  formatLikes(likes: number): string {
    if (likes >= 1000000) {
      return (likes / 1000000).toFixed(1) + 'M';
    }
    if (likes >= 1000) {
      return (likes / 1000).toFixed(1) + 'K';
    }
    return likes.toString();
  }

  // Toggle like/unlike
  toggleLike(lugar: LugarTuristico): void {
    if (lugar.liked) {
      lugar.likes--;
      lugar.liked = false;
    } else {
      lugar.likes++;
      lugar.liked = true;
    }
    this.guardarLikesEnLocalStorage();
  }

  // Guardar estado de likes en localStorage
  guardarLikesEnLocalStorage(): void {
    const likesState = this.lugares.map(lugar => ({
      id: lugar.id,
      likes: lugar.likes,
      liked: lugar.liked
    }));
    localStorage.setItem('lugares_likes', JSON.stringify(likesState));
  }

  // Cargar estado de likes desde localStorage
  cargarLikesDesdeLocalStorage(): void {
    const savedState = localStorage.getItem('lugares_likes');
    if (savedState) {
      try {
        const likesState = JSON.parse(savedState);
        likesState.forEach((saved: any) => {
          const lugar = this.lugares.find(l => l.id === saved.id);
          if (lugar) {
            lugar.likes = saved.likes;
            lugar.liked = saved.liked;
          }
        });
      } catch (e) {
        console.error('Error al cargar likes:', e);
      }
    }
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
    const container = this.scrollContainer?.nativeElement;
    if (!container) return;
    
    this.canScrollLeft = container.scrollLeft > 10;
    this.canScrollRight = container.scrollLeft + container.clientWidth < container.scrollWidth - 10;
  }

  // Manejar evento de scroll
  onScroll(): void {
    this.checkScrollButtons();
  }

  // Calcular porcentaje de desplazamiento (para la barra de progreso)
  getScrollProgress(): number {
    const container = this.scrollContainer?.nativeElement;
    if (!container) return 0;
    
    const scrollLeft = container.scrollLeft;
    const scrollWidth = container.scrollWidth - container.clientWidth;
    
    if (scrollWidth <= 0) return 0;
    
    return (scrollLeft / scrollWidth) * 100;
  }

  // Acción del botón visitar
  visitarLugar(lugar: LugarTuristico): void {
    console.log(`Visitando lugar: ${lugar.nombre}`);
    alert(`📍 Explorando: ${lugar.nombre}\n🗺️ Ubicación: ${lugar.ubicacion}\n\n🔄 Redirigiendo a información detallada...`);
  }
}