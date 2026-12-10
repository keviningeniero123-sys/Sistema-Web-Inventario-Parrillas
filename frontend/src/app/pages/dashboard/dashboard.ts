
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ProductosService } from '../../core/services/productos';

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class Dashboard {

  constructor(public productosService: ProductosService) {}

  // Total de productos registrados
  get totalProductos(): number {
    return this.productosService.productos().length;
  }

  // Total de categorías
  get totalCategorias(): number {
    return new Set(
      this.productosService.productos().map(p => p.categoria)
    ).size;
  }

  // Productos sin existencias
  get productosSinStock(): number {
    return this.productosService.productos().filter(
      p => p.stockActual <= 0
    ).length;
  }

  // Carne de res
  get carneRes() {
    return this.productosService.buscarProducto('P001');
  }

}
