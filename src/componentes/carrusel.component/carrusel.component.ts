// src/componentes/carrusel.component/carrusel.component.ts
import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';

interface Slide {
  id: number;
  imageUrl: string;
  title: string;
  subtitle?: string;
  description?: string;
  buttonText?: string;
}

@Component({
  selector: 'app-carrusel',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './carrusel.component.html',
  styleUrls: ['./carrusel.component.css']
})
export class CarruselComponent implements OnInit, OnDestroy {
  slides: Slide[] = [
    {
      id: 1,
      imageUrl: '/sofitel.png',
      title: 'HOTEL SOFITEL',
      subtitle: 'TOYOTA',
      description: 'Disfruta de una experiencia única en nuestro hotel. Confort, elegancia y servicio excepcional te esperan.',
      buttonText: 'Reservar Ahora'
    },
    {
      id: 2,
      imageUrl: '/hotel djibloho.png',
      title: 'GRAND HOTEL DJIBLOHO',
      subtitle: 'Lujo y Confort',
      description: 'Descubre la excelencia en hospitalidad. Habitaciones de lujo con vistas espectaculares.',
      buttonText: 'Ver Habitaciones'
    },
    {
      id: 3,
      imageUrl: '/panafrica.png',
      title: 'PANAFRICA',
      subtitle: 'HOTEL BOUTIQUE & SPA',
      description: 'Relájate y rejuvenece en nuestro exclusivo spa. Un oasis de tranquilidad en el corazón de la ciudad.',
      buttonText: 'Conocer Más'
    },

    {
      id: 4,
      imageUrl: '/hotel Moka.jpeg',
      title: 'HOTEL MOKA',
      subtitle: 'HOTEL BOUTIQUE & SPA',
      description: 'Relájate y rejuvenece en nuestro exclusivo spa. Un oasis de tranquilidad en el corazón de la ciudad.',
      buttonText: 'Conocer Más'
    },

    {
      id: 5,
      imageUrl: '/grand hotel Bata.jpeg',
      title: 'GRAND HOTEL BATA',
      subtitle: 'HOTEL BOUTIQUE & SPA',
      description: 'Relájate y rejuvenece en nuestro exclusivo spa. Un oasis de tranquilidad en el corazón de la ciudad.',
      buttonText: 'Conocer Más'
    },

    {
      id: 6,
      imageUrl: '/anda china.png',
      title: 'HOTEL ANDA CHINA',
      subtitle: 'HOTEL BOUTIQUE & SPA',
      description: 'Relájate y rejuvenece en nuestro exclusivo spa. Un oasis de tranquilidad en el corazón de la ciudad.',
      buttonText: 'Conocer Más'
    },

        {
      id: 7,
      imageUrl: '/tres de agosto.png',
      title: 'HOTEL TRES DE AGOSTO',
      subtitle: 'HOTEL BOUTIQUE & SPA',
      description: 'Relájate y rejuvenece en nuestro exclusivo spa. Un oasis de tranquilidad en el corazón de la ciudad.',
      buttonText: 'Conocer Más'
    }

  ];

  currentSlide = 0;
  intervalId: any; // ← Cambiado de private a public
  private readonly SLIDE_INTERVAL = 6000; // 6 segundos
  private touchStartX = 0;
  private touchEndX = 0;

  ngOnInit(): void {
    this.startAutoSlide();
  }

  ngOnDestroy(): void {
    this.stopAutoSlide();
  }

  startAutoSlide(): void {
    this.intervalId = setInterval(() => {
      this.nextSlide();
    }, this.SLIDE_INTERVAL);
  }

  stopAutoSlide(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
    }
  }

  resetAutoSlide(): void {
    this.stopAutoSlide();
    this.startAutoSlide();
  }

  nextSlide(): void {
    this.currentSlide = (this.currentSlide + 1) % this.slides.length;
  }

  previousSlide(): void {
    this.currentSlide = (this.currentSlide - 1 + this.slides.length) % this.slides.length;
  }

  goToSlide(index: number): void {
    this.currentSlide = index;
    this.resetAutoSlide();
  }

  // ✅ Método agregado para manejar clics en botones
  handleButtonClick(slide: Slide): void {
    console.log('Botón clickeado para:', slide.title);
    // Aquí puedes agregar la lógica de navegación
    // Ejemplo: this.router.navigate(['/reservas', slide.id]);
    
    // Puedes mostrar un mensaje o redirigir según el hotel
    switch(slide.id) {
      case 1:
        alert(`Reservar en ${slide.title}`);
        break;
      case 2:
        alert(`Ver habitaciones en ${slide.title}`);
        break;
      case 3:
        alert(`Conocer más sobre ${slide.title}`);
        break;
    }
  }

  // Manejo de eventos táctiles para móviles
  onTouchStart(event: TouchEvent): void {
    this.touchStartX = event.touches[0].clientX;
  }

  onTouchEnd(event: TouchEvent): void {
    this.touchEndX = event.changedTouches[0].clientX;
    this.handleSwipe();
  }

  private handleSwipe(): void {
    const swipeThreshold = 50;
    const diff = this.touchEndX - this.touchStartX;

    if (Math.abs(diff) > swipeThreshold) {
      if (diff > 0) {
        this.previousSlide(); // Swipe derecha -> anterior
      } else {
        this.nextSlide(); // Swipe izquierda -> siguiente
      }
      this.resetAutoSlide();
    }
  }

  // Manejo de eventos de teclado para accesibilidad
  onKeydown(event: KeyboardEvent): void {
    switch (event.key) {
      case 'ArrowLeft':
        this.previousSlide();
        this.resetAutoSlide();
        break;
      case 'ArrowRight':
        this.nextSlide();
        this.resetAutoSlide();
        break;
      default:
        break;
    }
  }
}