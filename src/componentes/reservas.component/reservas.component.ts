import { Component, OnInit, signal, computed, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule, DatePipe } from '@angular/common';
import { Router } from '@angular/router';

export interface Reserva {
  id: number;
  fechaReserva: Date;
  fechaEntrada: Date;
  fechaSalida: Date;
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

@Component({
  selector: 'app-reservas',
  standalone: true,
  imports: [CommonModule, FormsModule, DatePipe],
  templateUrl: './reservas.component.html',
  styleUrls: ['./reservas.component.css']
})
export class ReservasComponent implements OnInit {
  private router = inject(Router);
  
  reservas = signal<Reserva[]>([]);
  mostrarModal = signal<boolean>(false);
  editando = signal<boolean>(false);
  reservaEditando = signal<Reserva | null>(null);
  
  // Computed signals para las reservas filtradas
  reservasPendientes = computed(() => 
    this.reservas().filter(r => r.estadoReserva === 'pendiente')
  );
  
  reservasConfirmadas = computed(() => 
    this.reservas().filter(r => r.estadoReserva === 'confirmada')
  );
  
  // Formulario de nueva reserva
  nuevaReserva: Reserva = this.crearReservaVacia();
  
  // Lista de hoteles disponibles (simulada, debería venir de API)
  hotelesDisponibles = [
    { id: 1, nombre: 'Hotel Marriot', ciudad: 'Quito' },
    { id: 2, nombre: 'Hilton Colon', ciudad: 'Guayaquil' },
    { id: 3, nombre: 'Swissotel', ciudad: 'Quito' },
    { id: 4, nombre: 'Sheraton', ciudad: 'Cuenca' }
  ];
  
  // Lista de habitaciones disponibles por hotel (simulada)
  habitacionesDisponibles = [
    { id: 1, idHotel: 1, nombre: 'Suite Presidencial', precioPorNoche: 250, capacidad: 2 },
    { id: 2, idHotel: 1, nombre: 'Habitación Deluxe', precioPorNoche: 150, capacidad: 2 },
    { id: 3, idHotel: 2, nombre: 'Habitación Doble', precioPorNoche: 120, capacidad: 4 },
    { id: 4, idHotel: 2, nombre: 'Habitación Simple', precioPorNoche: 80, capacidad: 1 },
    { id: 5, idHotel: 3, nombre: 'Suite Ejecutiva', precioPorNoche: 300, capacidad: 2 },
    { id: 6, idHotel: 3, nombre: 'Habitación Estándar', precioPorNoche: 100, capacidad: 2 },
    { id: 7, idHotel: 4, nombre: 'Habitación Familiar', precioPorNoche: 180, capacidad: 5 }
  ];
  
  // Habitaciones filtradas por hotel seleccionado
  habitacionesFiltradas = signal<typeof this.habitacionesDisponibles>([]);

  constructor() { }

  ngOnInit(): void {
    this.cargarReservas();
  }

  cargarReservas(): void {
    // Reservas de ejemplo con estado pendiente siempre
    this.reservas.set([
      {
        id: 1,
        fechaReserva: new Date(2024, 5, 10, 10, 30),
        fechaEntrada: new Date(2024, 5, 15, 14, 0),
        fechaSalida: new Date(2024, 5, 18, 11, 0),
        numeroHuespedes: 2,
        precioTotal: 750,
        pedidoEspecial: 'Cama king size, vista al mar',
        estadoReserva: 'pendiente',
        codigo: 'RES-001-2024',
        idHotel: 1,
        nombreHotel: 'Hotel Marriot',
        idHabitacion: 1,
        nombreHabitacion: 'Suite Presidencial',
        nombreCliente: 'Juan Pérez'
      },
      {
        id: 2,
        fechaReserva: new Date(2024, 5, 11, 15, 45),
        fechaEntrada: new Date(2024, 5, 16, 15, 0),
        fechaSalida: new Date(2024, 5, 18, 12, 0),
        numeroHuespedes: 1,
        precioTotal: 160,
        pedidoEspecial: 'Necesito escritorio para trabajar',
        estadoReserva: 'confirmada',
        codigo: 'RES-002-2024',
        idHotel: 2,
        nombreHotel: 'Hilton Colon',
        idHabitacion: 4,
        nombreHabitacion: 'Habitación Simple',
        nombreCliente: 'María García'
      },
      {
        id: 3,
        fechaReserva: new Date(2024, 5, 12, 9, 0),
        fechaEntrada: new Date(2024, 5, 20, 14, 0),
        fechaSalida: new Date(2024, 5, 25, 11, 0),
        numeroHuespedes: 4,
        precioTotal: 600,
        pedidoEspecial: 'Dos camas, habitaciones contiguas',
        estadoReserva: 'pendiente',
        codigo: 'RES-003-2024',
        idHotel: 2,
        nombreHotel: 'Hilton Colon',
        idHabitacion: 3,
        nombreHabitacion: 'Habitación Doble',
        nombreCliente: 'Carlos Rodríguez'
      }
    ]);
  }

  crearReservaVacia(): Reserva {
    return {
      id: 0,
      fechaReserva: new Date(),
      fechaEntrada: new Date(),
      fechaSalida: new Date(new Date().setDate(new Date().getDate() + 1)),
      numeroHuespedes: 1,
      precioTotal: 0,
      pedidoEspecial: '',
      estadoReserva: 'pendiente', // Siempre pendiente
      codigo: '',
      idHotel: undefined,
      nombreHotel: '',
      idHabitacion: undefined,
      nombreHabitacion: '',
      nombreCliente: ''
    };
  }

  abrirModalNuevaReserva(): void {
    this.nuevaReserva = this.crearReservaVacia();
    this.nuevaReserva.fechaReserva = new Date();
    this.nuevaReserva.estadoReserva = 'pendiente'; // Siempre pendiente
    this.generarCodigoReserva();
    this.habitacionesFiltradas.set([]);
    this.editando.set(false);
    this.reservaEditando.set(null);
    this.mostrarModal.set(true);
  }

  abrirModalEditar(reserva: Reserva): void {
    // Al editar, el estado se mantiene igual (no se puede cambiar)
    this.reservaEditando.set({ ...reserva });
    this.nuevaReserva = { ...reserva };
    this.editando.set(true);
    this.mostrarModal.set(true);
    // Filtrar habitaciones del hotel seleccionado
    if (this.nuevaReserva.idHotel) {
      this.onHotelChange();
    }
  }

  abrirModalVer(reserva: Reserva): void {
    alert(`Detalles de la reserva:
    
Código: ${reserva.codigo}
Cliente: ${reserva.nombreCliente}
Hotel: ${reserva.nombreHotel}
Habitación: ${reserva.nombreHabitacion}
Fecha de reserva: ${this.formatearFecha(reserva.fechaReserva)}
Check-in: ${this.formatearFecha(reserva.fechaEntrada)}
Check-out: ${this.formatearFecha(reserva.fechaSalida)}
Huéspedes: ${reserva.numeroHuespedes}
Precio total: $${reserva.precioTotal}
Estado: ${reserva.estadoReserva === 'pendiente' ? 'Pendiente' : 'Confirmada'}
Pedido especial: ${reserva.pedidoEspecial || 'Ninguno'}`);
  }

  onHotelChange(): void {
    // Filtrar habitaciones según el hotel seleccionado
    const habitaciones = this.habitacionesDisponibles.filter(
      h => h.idHotel === this.nuevaReserva.idHotel
    );
    this.habitacionesFiltradas.set(habitaciones);
    // Resetear habitación seleccionada
    this.nuevaReserva.idHabitacion = undefined;
    this.nuevaReserva.nombreHabitacion = '';
    this.nuevaReserva.precioTotal = 0;
  }

  calcularPrecioTotal(): void {
    if (this.nuevaReserva.fechaEntrada && this.nuevaReserva.fechaSalida && this.nuevaReserva.idHabitacion) {
      const entrada = new Date(this.nuevaReserva.fechaEntrada);
      const salida = new Date(this.nuevaReserva.fechaSalida);
      const diffTime = Math.abs(salida.getTime() - entrada.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      const habitacion = this.habitacionesDisponibles.find(h => h.id === this.nuevaReserva.idHabitacion);
      if (habitacion && diffDays > 0) {
        this.nuevaReserva.precioTotal = diffDays * habitacion.precioPorNoche;
        this.nuevaReserva.nombreHabitacion = habitacion.nombre;
        
        // Validar capacidad de huéspedes
        if (this.nuevaReserva.numeroHuespedes > habitacion.capacidad) {
          alert(`La habitación seleccionada tiene capacidad máxima de ${habitacion.capacidad} huéspedes.`);
        }
      }
    }
  }

  generarCodigoReserva(): void {
    const fecha = new Date();
    const año = fecha.getFullYear();
    const mes = String(fecha.getMonth() + 1).padStart(2, '0');
    const dia = String(fecha.getDate()).padStart(2, '0');
    const hora = String(fecha.getHours()).padStart(2, '0');
    const minuto = String(fecha.getMinutes()).padStart(2, '0');
    const aleatorio = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    this.nuevaReserva.codigo = `RES-${año}${mes}${dia}${hora}${minuto}-${aleatorio}`;
  }

  guardarReserva(): void {
    // Validaciones
    if (!this.nuevaReserva.nombreCliente) {
      alert('Por favor ingrese el nombre del cliente');
      return;
    }

    if (!this.nuevaReserva.idHotel) {
      alert('Por favor seleccione un hotel');
      return;
    }

    if (!this.nuevaReserva.idHabitacion) {
      alert('Por favor seleccione una habitación');
      return;
    }

    if (!this.nuevaReserva.fechaEntrada || !this.nuevaReserva.fechaSalida) {
      alert('Por favor complete las fechas de entrada y salida');
      return;
    }

    if (!this.nuevaReserva.numeroHuespedes || this.nuevaReserva.numeroHuespedes < 1) {
      alert('Por favor indique el número de huéspedes');
      return;
    }

    // Validar fechas
    const entrada = new Date(this.nuevaReserva.fechaEntrada);
    const salida = new Date(this.nuevaReserva.fechaSalida);
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);

    if (entrada < hoy) {
      alert('La fecha de entrada no puede ser anterior al día actual');
      return;
    }

    if (salida <= entrada) {
      alert('La fecha de salida debe ser posterior a la fecha de entrada');
      return;
    }

    // Asegurar que el estado sea siempre pendiente para nuevas reservas
    if (!this.editando()) {
      this.nuevaReserva.estadoReserva = 'pendiente';
    }

    // Obtener nombre del hotel
    const hotel = this.hotelesDisponibles.find(h => h.id === this.nuevaReserva.idHotel);
    if (hotel) {
      this.nuevaReserva.nombreHotel = hotel.nombre;
    }

    if (this.editando() && this.reservaEditando()) {
      // Al editar, mantener el estado original (no permitir cambiar a pendiente si estaba confirmada)
      const reservaOriginal = this.reservaEditando()!;
      const reservaActualizada = { 
        ...this.nuevaReserva, 
        id: reservaOriginal.id,
        estadoReserva: reservaOriginal.estadoReserva // Mantener el estado original
      };
      
      const reservasActualizadas = this.reservas().map(reserva => 
        reserva.id === reservaOriginal.id ? reservaActualizada : reserva
      );
      this.reservas.set(reservasActualizadas);
    } else {
      // Crear nueva reserva siempre con estado pendiente
      const nuevoId = Math.max(...this.reservas().map(r => r.id), 0) + 1;
      this.reservas.update(reservas => [...reservas, { ...this.nuevaReserva, id: nuevoId, estadoReserva: 'pendiente' }]);
    }
    
    this.cerrarModal();
  }

  eliminarReserva(id: number): void {
    if (confirm('¿Está seguro de que desea eliminar esta reserva?')) {
      this.reservas.update(reservas => reservas.filter(reserva => reserva.id !== id));
    }
  }

  cerrarModal(): void {
    this.mostrarModal.set(false);
    this.nuevaReserva = this.crearReservaVacia();
    this.editando.set(false);
    this.reservaEditando.set(null);
    this.habitacionesFiltradas.set([]);
  }

  formatearFecha(fecha: Date): string {
    if (!fecha) return '';
    return new Date(fecha).toLocaleString('es-ES', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  formatearFechaOnly(fecha: Date): string {
    if (!fecha) return '';
    return new Date(fecha).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    });
  }

  onFechaChange(): void {
    this.calcularPrecioTotal();
  }
}