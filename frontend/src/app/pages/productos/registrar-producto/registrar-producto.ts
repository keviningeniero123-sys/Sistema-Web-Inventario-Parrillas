
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ProductosService } from '../../../core/services/productos';

@Component({
  selector: 'app-registrar-producto',
  imports: [FormsModule],
  templateUrl: './registrar-producto.html',
  styleUrl: './registrar-producto.css'
})
export class RegistrarProducto {

  codigo = '';
  nombre = '';
  categoria = 'Carnes';
  unidad = 'kg';
  cantidadInicial = 0;
  stockMinimo = 5;

  mensajeError = '';

  constructor(
    private productosService: ProductosService,
    private router: Router
  ) {}

  guardarProducto(): void {

    this.mensajeError = '';

    if (!this.codigo.trim() || !this.nombre.trim()) {
      this.mensajeError = 'Completa el código y nombre del producto.';
      return;
    }

    if (this.cantidadInicial < 0 || this.stockMinimo < 0) {
      this.mensajeError = 'Las cantidades no pueden ser negativas.';
      return;
    }

    const registrado = this.productosService.agregarProducto({
      codigo: this.codigo.trim(),
      nombre: this.nombre.trim(),
      categoria: this.categoria,
      unidad: this.unidad,
      stockActual: Number(this.cantidadInicial),
      stockMinimo: Number(this.stockMinimo)
    });

    if (!registrado) {
      this.mensajeError = 'Este código de producto ya está registrado.';
      return;
    }

    // Después de registrar, abrir Inventario
    this.router.navigate(['/inventario']);
  }
}
