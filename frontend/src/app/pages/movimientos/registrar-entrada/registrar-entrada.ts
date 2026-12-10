
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ProductosService } from '../../../core/services/productos';

@Component({
  selector: 'app-registrar-entrada',
  imports: [FormsModule],
  templateUrl: './registrar-entrada.html',
  styleUrl: './registrar-entrada.css'
})
export class RegistrarEntrada {

  codigoProducto = 'P001';

  cantidad = 10;

  motivo = 'Recepción de mercadería';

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

  // Calcular el stock que quedaría después de la entrada
  get stockResultantePreview(): number {

    const stock = this.productoSeleccionado?.stockActual ?? 0;

    const cantidad = Number(this.cantidad) || 0;

    return stock + cantidad;
  }

  // Registrar entrada
  registrarEntrada(): void {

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

    if (!this.fecha) {
      this.mensajeError = 'Selecciona una fecha.';
      return;
    }

    if (!this.motivo.trim()) {
      this.mensajeError = 'Ingresa el motivo de la entrada.';
      return;
    }

    const resultado = this.productosService.registrarEntrada(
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
