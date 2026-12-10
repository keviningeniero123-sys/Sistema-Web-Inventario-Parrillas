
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

export interface MovimientoInventario {
  id: number;
  codigoProducto: string;
  nombreProducto: string;
  tipo: 'Entrada' | 'Salida';
  cantidad: number;
  unidad: string;
  motivo: string;
  fecha: string;
  stockAnterior: number;
  stockResultante: number;
}

export interface ResultadoMovimiento {
  exitoso: boolean;
  mensaje: string;
  stockActual?: number;
}

@Injectable({
  providedIn: 'root'
})
export class ProductosService {

  // INVENTARIO INICIAL
  private listaProductos = signal<Producto[]>([
    {
      id: 1,
      codigo: 'P001',
      nombre: 'Carne de res',
      categoria: 'Carnes',
      unidad: 'kg',
      stockActual: 20,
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

  // HISTORIAL DE MOVIMIENTOS
  private listaMovimientos = signal<MovimientoInventario[]>([]);

  productos = this.listaProductos.asReadonly();

  movimientos = this.listaMovimientos.asReadonly();

  // REGISTRAR PRODUCTO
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

  // BUSCAR PRODUCTO
  buscarProducto(codigo: string): Producto | undefined {

    return this.listaProductos().find(
      p => p.codigo === codigo
    );

  }

  // REGISTRAR ENTRADA
  registrarEntrada(
    codigo: string,
    cantidad: number,
    motivo: string,
    fecha: string
  ): ResultadoMovimiento {

    const producto = this.buscarProducto(codigo);

    if (!producto) {
      return {
        exitoso: false,
        mensaje: 'Producto no encontrado.'
      };
    }

    if (!Number.isFinite(cantidad) || cantidad <= 0) {
      return {
        exitoso: false,
        mensaje: 'La cantidad debe ser mayor que cero.'
      };
    }

    const stockAnterior = producto.stockActual;
    const stockResultante = stockAnterior + cantidad;

    // Actualizar inventario
    this.listaProductos.update(productos =>
      productos.map(p =>
        p.codigo === codigo
          ? { ...p, stockActual: stockResultante }
          : p
      )
    );

    // Guardar movimiento
    this.listaMovimientos.update(movimientos => [
      {
        id: Date.now(),
        codigoProducto: producto.codigo,
        nombreProducto: producto.nombre,
        tipo: 'Entrada',
        cantidad,
        unidad: producto.unidad,
        motivo,
        fecha,
        stockAnterior,
        stockResultante
      },
      ...movimientos
    ]);

    return {
      exitoso: true,
      mensaje: 'Entrada registrada correctamente.',
      stockActual: stockResultante
    };
  }

  // REGISTRAR SALIDA
  registrarSalida(
    codigo: string,
    cantidad: number,
    motivo: string,
    fecha: string
  ): ResultadoMovimiento {

    const producto = this.buscarProducto(codigo);

    if (!producto) {
      return {
        exitoso: false,
        mensaje: 'Producto no encontrado.'
      };
    }

    if (!Number.isFinite(cantidad) || cantidad <= 0) {
      return {
        exitoso: false,
        mensaje: 'La cantidad debe ser mayor que cero.'
      };
    }

    if (cantidad > producto.stockActual) {
      return {
        exitoso: false,
        mensaje: `Stock insuficiente. Solo hay ${producto.stockActual} ${producto.unidad} disponibles.`
      };
    }

    const stockAnterior = producto.stockActual;
    const stockResultante = stockAnterior - cantidad;

    // Actualizar inventario
    this.listaProductos.update(productos =>
      productos.map(p =>
        p.codigo === codigo
          ? { ...p, stockActual: stockResultante }
          : p
      )
    );

    // Guardar movimiento
    this.listaMovimientos.update(movimientos => [
      {
        id: Date.now(),
        codigoProducto: producto.codigo,
        nombreProducto: producto.nombre,
        tipo: 'Salida',
        cantidad,
        unidad: producto.unidad,
        motivo,
        fecha,
        stockAnterior,
        stockResultante
      },
      ...movimientos
    ]);

    return {
      exitoso: true,
      mensaje: 'Salida registrada correctamente.',
      stockActual: stockResultante
    };
  }

}
