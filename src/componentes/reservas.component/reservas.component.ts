// Actualización del componente para usar el servicio
import { Component, OnInit, signal, computed, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule, DatePipe } from '@angular/common';
import { RegistroService } from '../../servicios/registro.service';
import { Reserva, Hotel, Habitacion, CrearReservaDTO } from '../../modelos/registro.model';

@Component({
  selector: 'app-reservas',
  standalone: true,
  imports: [CommonModule, FormsModule, DatePipe],
  templateUrl: './reservas.component.html',
  styleUrls: ['./reservas.component.css']
})
export class ReservasComponent implements OnInit {
  private registroService = inject(RegistroService);
  
  reservas = signal<Reserva[]>([]);
  mostrarModal = signal<boolean>(false);
  editando = signal<boolean>(false);
  reservaEditando = signal<Reserva | null>(null);
  cargando = signal<boolean>(false);
  
  // Computed signals para las reservas filtradas
  reservasPendientes = computed(() => 
    this.reservas().filter(r => r.estadoReserva === 'pendiente')
  );
  
  reservasConfirmadas = computed(() => 
    this.reservas().filter(r => r.estadoReserva === 'confirmada')
  );
  
  // Formulario de nueva reserva
  nuevaReserva: any = this.crearReservaVacia();
  
  // Listas desde la API
  hotelesDisponibles: Hotel[] = [];
  habitacionesDisponibles: Habitacion[] = [];
  
  // Habitaciones filtradas por hotel seleccionado
  habitacionesFiltradas = signal<Habitacion[]>([]);

  constructor() { }

  ngOnInit(): void {
    this.cargarDatosIniciales();
  }

  cargarDatosIniciales(): void {
    this.cargando.set(true);
    
    // Cargar hoteles y habitaciones en paralelo
    Promise.all([
      this.registroService.getHoteles().toPromise(),
      this.registroService.getHabitaciones().toPromise()
    ]).then(([hoteles, habitaciones]) => {
      if (hoteles) this.hotelesDisponibles = hoteles;
      if (habitaciones) this.habitacionesDisponibles = habitaciones;
      this.cargarReservas();
    }).catch(error => {
      console.error('Error cargando datos iniciales:', error);
      this.cargando.set(false);
    });
  }

  cargarReservas(): void {
    this.cargando.set(true);
    this.registroService.getReservas().subscribe({
      next: (reservas) => {
        this.reservas.set(reservas);
        this.cargando.set(false);
      },
      error: (error) => {
        console.error('Error al cargar reservas:', error);
        alert('No se pudieron cargar las reservas. Verifique la conexión con el servidor.');
        this.cargando.set(false);
      }
    });
  }

  crearReservaVacia(): CrearReservaDTO {
    return {
      fechaReserva: new Date(),
      fechaEntrada: new Date(),
      fechaSalida: new Date(new Date().setDate(new Date().getDate() + 1)),
      numeroHuespedes: 1,
      precioTotal: 0,
      pedidoEspecial: '',
      estadoReserva: 'pendiente',
      codigo: '',
      idHotel: 0,
      idHabitacion: 0,
      nombreCliente: ''
    };
  }

  abrirModalNuevaReserva(): void {
    this.nuevaReserva = this.crearReservaVacia();
    this.nuevaReserva.fechaReserva = new Date();
    this.nuevaReserva.estadoReserva = 'pendiente';
    this.nuevaReserva.codigo = this.registroService.generarCodigoReserva();
    this.habitacionesFiltradas.set([]);
    this.editando.set(false);
    this.reservaEditando.set(null);
    this.mostrarModal.set(true);
  }

  abrirModalEditar(reserva: Reserva): void {
    this.reservaEditando.set({ ...reserva });
    this.nuevaReserva = {
      id: reserva.id,
      fechaReserva: reserva.fechaReserva,
      fechaEntrada: reserva.fechaEntrada,
      fechaSalida: reserva.fechaSalida,
      numeroHuespedes: reserva.numeroHuespedes,
      precioTotal: reserva.precioTotal,
      pedidoEspecial: reserva.pedidoEspecial,
      estadoReserva: reserva.estadoReserva,
      codigo: reserva.codigo,
      idHotel: reserva.idHotel || 0,
      idHabitacion: reserva.idHabitacion || 0,
      nombreCliente: reserva.nombreCliente || ''
    };
    this.editando.set(true);
    this.mostrarModal.set(true);
    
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
    const habitaciones = this.habitacionesDisponibles.filter(
      h => h.idHotel === this.nuevaReserva.idHotel
    );
    this.habitacionesFiltradas.set(habitaciones);
    this.nuevaReserva.idHabitacion = 0;
    this.nuevaReserva.precioTotal = 0;
  }

  calcularPrecioTotal(): void {
    if (this.nuevaReserva.fechaEntrada && this.nuevaReserva.fechaSalida && this.nuevaReserva.idHabitacion) {
      const entrada = new Date(this.nuevaReserva.fechaEntrada);
      const salida = new Date(this.nuevaReserva.fechaSalida);
      const habitacion = this.habitacionesDisponibles.find(h => h.id === this.nuevaReserva.idHabitacion);
      
      if (habitacion) {
        this.nuevaReserva.precioTotal = this.registroService.calcularPrecioTotal(entrada, salida, habitacion.precioPorNoche);
        
        if (this.nuevaReserva.numeroHuespedes > habitacion.capacidad) {
          alert(`La habitación seleccionada tiene capacidad máxima de ${habitacion.capacidad} huéspedes.`);
        }
      }
    }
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

    const validacionFechas = this.registroService.validarFechas(
      new Date(this.nuevaReserva.fechaEntrada),
      new Date(this.nuevaReserva.fechaSalida)
    );
    
    if (!validacionFechas.valido) {
      alert(validacionFechas.mensaje);
      return;
    }

    if (!this.nuevaReserva.numeroHuespedes || this.nuevaReserva.numeroHuespedes < 1) {
      alert('Por favor indique el número de huéspedes');
      return;
    }

    this.cargando.set(true);

    if (this.editando() && this.reservaEditando()) {
      // Actualizar reserva existente
      this.registroService.actualizarReserva(this.reservaEditando()!.id, this.nuevaReserva).subscribe({
        next: () => {
          this.cargarReservas();
          this.cerrarModal();
          alert('Reserva actualizada exitosamente');
        },
        error: (error) => {
          console.error('Error al actualizar:', error);
          alert('Error al actualizar la reserva');
          this.cargando.set(false);
        }
      });
    } else {
      // Crear nueva reserva
      this.registroService.crearReserva(this.nuevaReserva).subscribe({
        next: () => {
          this.cargarReservas();
          this.cerrarModal();
          alert('Reserva creada exitosamente');
        },
        error: (error) => {
          console.error('Error al crear:', error);
          alert('Error al crear la reserva');
          this.cargando.set(false);
        }
      });
    }
  }

  eliminarReserva(id: number): void {
    if (confirm('¿Está seguro de que desea eliminar esta reserva?')) {
      this.cargando.set(true);
      this.registroService.eliminarReserva(id).subscribe({
        next: () => {
          this.cargarReservas();
          alert('Reserva eliminada exitosamente');
        },
        error: (error) => {
          console.error('Error al eliminar:', error);
          alert('Error al eliminar la reserva');
          this.cargando.set(false);
        }
      });
    }
  }

  cerrarModal(): void {
    this.mostrarModal.set(false);
    this.nuevaReserva = this.crearReservaVacia();
    this.editando.set(false);
    this.reservaEditando.set(null);
    this.habitacionesFiltradas.set([]);
  }

  formatearFecha(fecha: Date | string): string {
    if (!fecha) return '';
    return new Date(fecha).toLocaleString('es-ES', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  formatearFechaOnly(fecha: Date | string): string {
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