
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ProductosService } from '../../../core/services/productos';

@Component({
  selector: 'app-registrar-salida',
  imports: [FormsModule],
  templateUrl: './registrar-salida.html',
  styleUrl: './registrar-salida.css'
})
export class RegistrarSalida {

  codigoProducto = 'P001';

  cantidad = 8;

  motivo = 'Consumo de cocina';

  fecha = new Date().toISOString().slice(0, 10);

  mensajeError = '';
  mensajeExito = '';

  constructor(
    public productosService: ProductosService
  ) {}

  // Producto seleccionado
  get productoSeleccionado() {
    return this.productosService.productos().find(
      p => p.codigo === this.codigoProducto
    );
  }

  // Comprobar si la cantidad supera el stock
  get stockInsuficiente(): boolean {

    const stock = this.productoSeleccionado?.stockActual ?? 0;

    return Number(this.cantidad) > stock;
  }

  // Calcular el stock resultante
  get stockResultantePreview(): number {

    const stock = this.productoSeleccionado?.stockActual ?? 0;

    const salida = Number(this.cantidad) || 0;

    return stock - salida;
  }

  // Comprobar si se puede registrar
  get puedeRegistrar(): boolean {

    return !!this.productoSeleccionado
      && Number.isFinite(Number(this.cantidad))
      && Number(this.cantidad) > 0
      && !this.stockInsuficiente
      && !!this.fecha
      && !!this.motivo.trim();
  }

  // Registrar salida
  registrarSalida(): void {

    this.mensajeError = '';
    this.mensajeExito = '';

    if (!this.productoSeleccionado) {
      this.mensajeError = 'Selecciona un producto.';
      return;
    }

    if (!Number.isFinite(Number(this.cantidad)) || Number(this.cantidad) <= 0) {
      this.mensajeError = 'La cantidad debe ser mayor que cero.';
      return;
    }

    if (this.stockInsuficiente) {
      this.mensajeError = 'No hay suficiente stock disponible.';
      return;
    }

    if (!this.fecha || !this.motivo.trim()) {
      this.mensajeError = 'Completa la fecha y el motivo de salida.';
      return;
    }

    const resultado = this.productosService.registrarSalida(
      this.codigoProducto,
      Number(this.cantidad),
      this.motivo,
      this.fecha
    );

    if (!resultado.exitoso) {
      this.mensajeError = resultado.mensaje;
      return;
    }

    this.mensajeExito = resultado.mensaje;

    // Reiniciar cantidad después de registrar
    this.cantidad = 0;
  }

}
