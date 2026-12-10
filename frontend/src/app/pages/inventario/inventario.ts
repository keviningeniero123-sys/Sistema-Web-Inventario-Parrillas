
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ProductosService } from '../../core/services/productos';

@Component({
  selector: 'app-inventario',
  imports: [RouterLink],
  templateUrl: './inventario.html',
  styleUrl: './inventario.css'
})
export class Inventario {

  constructor(public productosService: ProductosService) {}

  get totalCategorias(): number {
    return new Set(
      this.productosService.productos().map(p => p.categoria)
    ).size;
  }

}
