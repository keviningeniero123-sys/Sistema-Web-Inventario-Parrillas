
import { Component } from '@angular/core';
import { ComprasService } from '../../core/services/compras';

@Component({
  selector: 'app-reportes',
  imports: [],
  templateUrl: './reportes.html',
  styleUrl: './reportes.css'
})
export class Reportes {

  constructor(public comprasService: ComprasService) {}

  // Total de compras registradas
  get totalCompras(): number {
    return this.comprasService.compras().length;
  }

  // Importe total comprado
  get totalComprado(): number {
    return this.comprasService.totalComprado;
  }

  // Saldo pendiente de pago
  get totalPendiente(): number {
    return this.comprasService.totalPendiente;
  }

  // Total de kilogramos adquiridos
  get totalKg(): number {
    return this.comprasService.compras().reduce(
      (total, compra) =>
        total + compra.detalles
          .filter(d => d.unidad === 'kg')
          .reduce((suma, d) => suma + d.cantidad, 0),
      0
    );
  }

  // Total de unidades adquiridas
  get totalUnidades(): number {
    return this.comprasService.compras().reduce(
      (total, compra) =>
        total + compra.detalles
          .filter(d => d.unidad === 'unidad')
          .reduce((suma, d) => suma + d.cantidad, 0),
      0
    );
  }

  // Preparar las filas del reporte
  get filasReporte() {

    return this.comprasService.compras().flatMap(compra =>

      compra.detalles.map((detalle, index) => ({

        id: `${compra.id}-${detalle.id}`,

        codigo: compra.codigo,
        fecha: compra.fecha,
        proveedor: compra.proveedor,

        producto: detalle.nombreProducto,
        cantidad: detalle.cantidad,
        unidad: detalle.unidad,

        precioUnitario: detalle.precioUnitario,
        subtotal: detalle.subtotal,

        metodoPago: compra.metodoPago,
        estadoPago: compra.estadoPago,
        estadoRecepcion: compra.estadoRecepcion,

        totalCompra: compra.total,

        esPrimerDetalle: index === 0

      }))

    );

  }

}
