
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { ProductosService } from '../../../core/services/productos';

import {
  ComprasService,
  DetalleCompra,
  EstadoRecepcion,
  NuevaCompra
} from '../../../core/services/compras';

@Component({
  selector: 'app-registrar-compra',
  imports: [FormsModule],
  templateUrl: './registrar-compra.html',
  styleUrl: './registrar-compra.css'
})
export class RegistrarCompra {

  // DATOS DE LA COMPRA

  fecha = new Date().toISOString().slice(0, 10);

  proveedor = '';
  rucProveedor = '';
  tipoComprobante = '';
  numeroComprobante = '';

  metodoPago = '';

  montoPagado = 0;

  estadoRecepcion: EstadoRecepcion = 'Pendiente de recepción';

  observaciones = '';

  // SELECCIÓN DE PRODUCTOS

  productoSeleccionadoId: number | null = null;

  cantidad = 0;

  precioUnitario = 0;

  detalles: DetalleCompra[] = [];

  siguienteDetalleId = 1;

  // MENSAJES

  mensajeError = '';

  mensajeExito = '';

  codigoCompraRegistrada = '';

  compraRegistrada = false;

  constructor(
    public productosService: ProductosService,
    private comprasService: ComprasService
  ) {}

  // PRODUCTO SELECCIONADO

  get productoSeleccionado() {

    return this.productosService.productos().find(
      p => p.id === Number(this.productoSeleccionadoId)
    );

  }

  // SUBTOTAL DEL PRODUCTO

  get subtotalActual(): number {

    return Number(this.cantidad) * Number(this.precioUnitario);

  }

  // TOTAL DE LA COMPRA

  get totalCompra(): number {

    return this.detalles.reduce(
      (total, producto) => total + producto.subtotal,
      0
    );

  }

  // CANTIDAD DE PRODUCTOS DIFERENTES

  get cantidadProductos(): number {

    return this.detalles.length;

  }

  // SALDO PENDIENTE

  get saldoPendiente(): number {

    return Math.max(this.totalCompra - Number(this.montoPagado), 0);

  }

  // ESTADO DEL PAGO

  get estadoPago(): string {

    if (this.totalCompra === 0 || this.montoPagado === 0) {
      return 'Pendiente';
    }

    if (this.montoPagado >= this.totalCompra) {
      return 'Pagado';
    }

    return 'Parcial';

  }

  // AGREGAR PRODUCTO

  agregarProducto(): void {

    this.mensajeError = '';
    this.mensajeExito = '';

    if (!this.productoSeleccionado) {

      this.mensajeError = 'Selecciona un producto.';

      return;
    }

    if (!Number.isFinite(Number(this.cantidad)) || this.cantidad <= 0) {

      this.mensajeError = 'La cantidad debe ser mayor que cero.';

      return;
    }

    if (!Number.isFinite(Number(this.precioUnitario)) || this.precioUnitario <= 0) {

      this.mensajeError = 'Ingresa un precio unitario válido.';

      return;
    }

    const producto = this.productoSeleccionado;

    const duplicado = this.detalles.some(
      p => p.codigoProducto === producto.codigo
    );

    if (duplicado) {

      this.mensajeError = 'Este producto ya está agregado a la compra.';

      return;
    }

    const nuevoDetalle: DetalleCompra = {

      id: this.siguienteDetalleId++,

      codigoProducto: producto.codigo,

      nombreProducto: producto.nombre,

      cantidad: Number(this.cantidad),

      unidad: producto.unidad,

      precioUnitario: Number(this.precioUnitario),

      subtotal: this.subtotalActual

    };

    this.detalles = [...this.detalles, nuevoDetalle];

    this.mensajeExito = 'Producto agregado correctamente.';

    this.productoSeleccionadoId = null;

    this.cantidad = 0;

    this.precioUnitario = 0;

  }

  // ELIMINAR PRODUCTO

  eliminarProducto(id: number): void {

    this.detalles = this.detalles.filter(
      producto => producto.id !== id
    );

    if (this.montoPagado > this.totalCompra) {
      this.montoPagado = this.totalCompra;
    }

    this.mensajeError = '';

    this.mensajeExito = 'Producto eliminado de la compra.';

  }

  // REGISTRAR COMPRA

  registrarCompra(): void {

    this.mensajeError = '';
    this.mensajeExito = '';

    if (this.compraRegistrada) {
      this.mensajeError = 'Esta compra ya fue registrada.';
      return;
    }

    if (!this.fecha) {

      this.mensajeError = 'Selecciona la fecha de compra.';

      return;
    }

    if (!this.proveedor.trim()) {

      this.mensajeError = 'Selecciona un proveedor.';

      return;
    }

    if (this.detalles.length === 0) {

      this.mensajeError = 'Agrega al menos un producto.';

      return;
    }

    if (
      this.montoPagado > 0 &&
      !this.metodoPago
    ) {

      this.mensajeError = 'Selecciona el método de pago.';

      return;
    }

    if (
      !Number.isFinite(Number(this.montoPagado)) ||
      this.montoPagado < 0 ||
      this.montoPagado > this.totalCompra
    ) {

      this.mensajeError = 'El monto pagado no puede superar el total.';

      return;
    }

    const datosCompra: NuevaCompra = {

      fecha: this.fecha,

      proveedor: this.proveedor,

      rucProveedor: this.rucProveedor,

      tipoComprobante: this.tipoComprobante,

      numeroComprobante: this.numeroComprobante,

      metodoPago: this.metodoPago || 'Pendiente',

      montoPagado: Number(this.montoPagado),

      estadoRecepcion: this.estadoRecepcion,

      observaciones: this.observaciones,

      detalles: this.detalles.map(producto => ({

        codigoProducto: producto.codigoProducto,

        nombreProducto: producto.nombreProducto,

        cantidad: producto.cantidad,

        unidad: producto.unidad,

        precioUnitario: producto.precioUnitario,

        subtotal: producto.subtotal

      }))

    };

    const resultado = this.comprasService.registrarCompra(datosCompra);

    if (!resultado.exitoso) {

      this.mensajeError = resultado.mensaje;

      return;
    }

    this.compraRegistrada = true;

    this.codigoCompraRegistrada = resultado.compra?.codigo ?? '';

    this.mensajeExito =
      `Compra ${this.codigoCompraRegistrada} registrada correctamente.`;

  }

  // PREPARAR UNA NUEVA COMPRA

  nuevaCompra(): void {

    this.fecha = new Date().toISOString().slice(0, 10);

    this.proveedor = '';
    this.rucProveedor = '';
    this.tipoComprobante = '';
    this.numeroComprobante = '';

    this.metodoPago = '';

    this.montoPagado = 0;

    this.estadoRecepcion = 'Pendiente de recepción';

    this.observaciones = '';

    this.productoSeleccionadoId = null;

    this.cantidad = 0;

    this.precioUnitario = 0;

    this.detalles = [];

    this.compraRegistrada = false;

    this.codigoCompraRegistrada = '';

    this.mensajeError = '';

    this.mensajeExito = '';

  }

}
