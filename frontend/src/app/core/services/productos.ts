
import { Injectable, signal } from '@angular/core';

export interface Producto {
  id: number;
  codigo: string;
  nombre: string;
  categoria: string;
  unidad: string;
  stockActual: number;
  stockMinimo: number;
}

@Injectable({
  providedIn: 'root'
})
export class ProductosService {

  private listaProductos = signal<Producto[]>([
    {
      id: 1,
      codigo: 'P001',
      nombre: 'Carne de res',
      categoria: 'Carnes',
      unidad: 'kg',
      stockActual: 22,
      stockMinimo: 5
    },
    {
      id: 2,
      codigo: 'P002',
      nombre: 'Pollo',
      categoria: 'Carnes',
      unidad: 'kg',
      stockActual: 15,
      stockMinimo: 0
    },
    {
      id: 3,
      codigo: 'P003',
      nombre: 'Chorizo',
      categoria: 'Embutidos',
      unidad: 'unidad',
      stockActual: 30,
      stockMinimo: 0
    },
    {
      id: 4,
      codigo: 'P004',
      nombre: 'Carbón',
      categoria: 'Insumos',
      unidad: 'kg',
      stockActual: 12,
      stockMinimo: 0
    },
    {
      id: 5,
      codigo: 'P005',
      nombre: 'Gaseosa',
      categoria: 'Bebidas',
      unidad: 'unidad',
      stockActual: 24,
      stockMinimo: 0
    }
  ]);

  productos = this.listaProductos.asReadonly();

  agregarProducto(producto: Omit<Producto, 'id'>): boolean {

    const existe = this.listaProductos().some(
      p => p.codigo.toLowerCase() === producto.codigo.toLowerCase()
    );

    if (existe) {
      return false;
    }

    const nuevoProducto: Producto = {
      id: Date.now(),
      ...producto
    };

    this.listaProductos.update(
      productos => [...productos, nuevoProducto]
    );

    return true;
  }

  buscarProducto(codigo: string): Producto | undefined {
    return this.listaProductos().find(
      p => p.codigo === codigo
    );
  }

}
