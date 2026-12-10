
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

interface Producto {
  id: number;
  codigo: string;
  nombre: string;
  unidad: string;
}

interface DetalleCompra {
  id: number;
  codigo: string;
  nombre: string;
  cantidad: number;
  unidad: string;
  precioUnitario: number;
  subtotal: number;
}

@Component({
  selector: 'app-registrar-compra',
  imports: [FormsModule],
  templateUrl: './registrar-compra.html',
  styleUrl: './registrar-compra.css'
})
export class RegistrarCompra {

  // Productos de demostración.
  // Posteriormente se cargarán desde MySQL.

  productosDisponibles: Producto[] = [
    { id: 1, codigo: 'P001', nombre: 'Carne de res', unidad: 'kg' },
    { id: 2, codigo: 'P002', nombre: 'Pollo', unidad: 'kg' },
    { id: 3, codigo: 'P003', nombre: 'Chorizo', unidad: 'kg' },
    { id: 4, codigo: 'P004', nombre: 'Carbón', unidad: 'kg' },
    { id: 5, codigo: 'P005', nombre: 'Gaseosa', unidad: 'unidad' }
  ];

  // Datos del producto seleccionado

  productoSeleccionadoId: number | null = null;
  cantidad = 0;
  precioUnitario = 0;

  // Productos agregados a la compra

  productosCompra: DetalleCompra[] = [];

  siguienteId = 1;

  // Información del pago

  montoPagado = 0;
  estadoRecepcion = 'Pendiente de recepción';

  // Mensajes

  mensajeError = '';

  mensajeExito = '';

  // Producto seleccionado

  get productoSeleccionado(): Producto | undefined {
    return this.productosDisponibles.find(
      producto => producto.id === Number(this.productoSeleccionadoId)
    );
  }

  // Subtotal del producto actual

  get subtotalActual(): number {
    return this.cantidad * this.precioUnitario;
  }

  // Total de productos agregados

  get totalCompra(): number {
    return this.productosCompra.reduce(
      (total, producto) => total + producto.subtotal,
      0
    );
  }

  // Cantidad de productos diferentes

  get cantidadProductos(): number {
    return this.productosCompra.length;
  }

  // Saldo pendiente

  get saldoPendiente(): number {
    return Math.max(this.totalCompra - this.montoPagado, 0);
  }

  // Estado del pago calculado automáticamente

  get estadoPago(): string {

    if (this.totalCompra === 0 || this.montoPagado === 0) {
      return 'Pendiente';
    }

    if (this.montoPagado >= this.totalCompra) {
      return 'Pagado';
    }

    return 'Parcial';
  }

  // Agregar producto

  agregarProducto(): void {

    this.mensajeError = '';
    this.mensajeExito = '';

    const producto = this.productoSeleccionado;

    if (!producto) {
      this.mensajeError = 'Selecciona un producto.';
      return;
    }

    if (this.cantidad <= 0) {
      this.mensajeError = 'La cantidad debe ser mayor que cero.';
      return;
    }

    if (this.precioUnitario <= 0) {
      this.mensajeError = 'Ingresa un precio unitario válido.';
      return;
    }

    const nuevoProducto: DetalleCompra = {
      id: this.siguienteId++,
      codigo: producto.codigo,
      nombre: producto.nombre,
      cantidad: this.cantidad,
      unidad: producto.unidad,
      precioUnitario: this.precioUnitario,
      subtotal: this.cantidad * this.precioUnitario
    };

    this.productosCompra.push(nuevoProducto);

    this.mensajeExito = 'Producto agregado correctamente.';

    this.productoSeleccionadoId = null;
    this.cantidad = 0;
    this.precioUnitario = 0;
  }

  // Eliminar producto

  eliminarProducto(id: number): void {

    this.productosCompra = this.productosCompra.filter(
      producto => producto.id !== id
    );

    this.mensajeError = '';
    this.mensajeExito = 'Producto eliminado de la compra.';
  }

  // Validar monto pagado

  validarMontoPagado(): void {

    if (this.montoPagado < 0) {
      this.montoPagado = 0;
    }

    if (this.montoPagado > this.totalCompra) {
      this.montoPagado = this.totalCompra;
    }
  }

}
