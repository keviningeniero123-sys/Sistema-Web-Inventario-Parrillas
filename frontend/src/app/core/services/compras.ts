
import { Injectable, signal } from '@angular/core';
import { ProductosService } from './productos';

// ESTADOS DE COMPRA

export type EstadoPago =
  | 'Pendiente'
  | 'Parcial'
  | 'Pagado';

export type EstadoRecepcion =
  | 'Pendiente de recepción'
  | 'Recepción parcial'
  | 'Recibido';

// DETALLE DE PRODUCTOS COMPRADOS

export interface DetalleCompra {
  id: number;
  codigoProducto: string;
  nombreProducto: string;
  cantidad: number;
  unidad: string;
  precioUnitario: number;
  subtotal: number;
}

// INFORMACIÓN DE UNA COMPRA

export interface Compra {
  id: number;
  codigo: string;
  fecha: string;
  proveedor: string;
  rucProveedor: string;
  tipoComprobante: string;
  numeroComprobante: string;
  metodoPago: string;
  estadoPago: EstadoPago;
  montoPagado: number;
  saldoPendiente: number;
  estadoRecepcion: EstadoRecepcion;
  observaciones: string;
  detalles: DetalleCompra[];
  total: number;
}

// DATOS PARA REGISTRAR UNA COMPRA

export interface NuevaCompra {
  fecha: string;
  proveedor: string;
  rucProveedor: string;
  tipoComprobante: string;
  numeroComprobante: string;
  metodoPago: string;
  montoPagado: number;
  estadoRecepcion: EstadoRecepcion;
  observaciones: string;
  detalles: Omit<DetalleCompra, 'id'>[];
}

// RESULTADO DE LA OPERACIÓN

export interface ResultadoCompra {
  exitoso: boolean;
  mensaje: string;
  compra?: Compra;
}

@Injectable({
  providedIn: 'root'
})
export class ComprasService {

  // LISTA COMPARTIDA DE COMPRAS

  private listaCompras = signal<Compra[]>([]);

  compras = this.listaCompras.asReadonly();

  private siguienteId = 1;

  // CONEXIÓN CON EL INVENTARIO

  constructor(
    private productosService: ProductosService
  ) {}

  // TOTAL DE COMPRAS

  get totalComprado(): number {

    return this.listaCompras().reduce(
      (total, compra) => total + compra.total,
      0
    );

  }

  // TOTAL DE PAGOS PENDIENTES

  get totalPendiente(): number {

    return this.listaCompras().reduce(
      (total, compra) => total + compra.saldoPendiente,
      0
    );

  }

  // REGISTRAR UNA COMPRA

  registrarCompra(datos: NuevaCompra): ResultadoCompra {

    if (!datos.proveedor.trim()) {
      return {
        exitoso: false,
        mensaje: 'Selecciona un proveedor.'
      };
    }

    if (!datos.fecha) {
      return {
        exitoso: false,
        mensaje: 'Selecciona la fecha de compra.'
      };
    }

    if (datos.detalles.length === 0) {
      return {
        exitoso: false,
        mensaje: 'Agrega al menos un producto a la compra.'
      };
    }

    // VALIDAR PRODUCTOS Y CANTIDADES

    for (const detalle of datos.detalles) {

      const producto = this.productosService.buscarProducto(
        detalle.codigoProducto
      );

      if (!producto) {
        return {
          exitoso: false,
          mensaje: `No existe el producto ${detalle.codigoProducto}.`
        };
      }

      if (
        producto.unidad !== detalle.unidad ||
        !Number.isFinite(detalle.cantidad) ||
        detalle.cantidad <= 0 ||
        !Number.isFinite(detalle.precioUnitario) ||
        detalle.precioUnitario <= 0
      ) {
        return {
          exitoso: false,
          mensaje: `Revisa la cantidad, unidad o precio de ${detalle.nombreProducto}.`
        };
      }
    }

    // CALCULAR TOTAL

    const total = datos.detalles.reduce(
      (suma, detalle) =>
        suma + detalle.cantidad * detalle.precioUnitario,
      0
    );

    if (!Number.isFinite(total) || total <= 0) {
      return {
        exitoso: false,
        mensaje: 'El total de la compra no es válido.'
      };
    }

    // VALIDAR PAGO

    const montoPagado = Number(datos.montoPagado);

    if (
      !Number.isFinite(montoPagado) ||
      montoPagado < 0 ||
      montoPagado > total
    ) {
      return {
        exitoso: false,
        mensaje: 'El monto pagado no puede superar el total de la compra.'
      };
    }

    const saldoPendiente = total - montoPagado;

    let estadoPago: EstadoPago = 'Pendiente';

    if (montoPagado >= total) {
      estadoPago = 'Pagado';
    } else if (montoPagado > 0) {
      estadoPago = 'Parcial';
    }

    // GENERAR CÓDIGO

    const codigo = `CP${String(this.siguienteId).padStart(3, '0')}`;

    // PREPARAR COMPRA

    const nuevaCompra: Compra = {

      id: this.siguienteId,
      codigo,

      fecha: datos.fecha,
      proveedor: datos.proveedor,
      rucProveedor: datos.rucProveedor,
      tipoComprobante: datos.tipoComprobante,
      numeroComprobante: datos.numeroComprobante,

      metodoPago: datos.metodoPago,
      estadoPago,
      montoPagado,
      saldoPendiente,

      estadoRecepcion: datos.estadoRecepcion,

      observaciones: datos.observaciones,

      detalles: datos.detalles.map((detalle, indice) => ({
        ...detalle,
        id: indice + 1,
        subtotal: detalle.cantidad * detalle.precioUnitario
      })),

      total

    };

    // ACTUALIZAR INVENTARIO SI LA COMPRA FUE RECIBIDA

    if (datos.estadoRecepcion === 'Recibido') {

      for (const detalle of nuevaCompra.detalles) {

        const resultado = this.productosService.registrarEntrada(
          detalle.codigoProducto,
          detalle.cantidad,
          `Compra ${codigo} - ${datos.proveedor}`,
          datos.fecha
        );

        if (!resultado.exitoso) {
          return {
            exitoso: false,
            mensaje: resultado.mensaje
          };
        }

      }

    }

    // GUARDAR COMPRA

    this.listaCompras.update(compras => [
      nuevaCompra,
      ...compras
    ]);

    this.siguienteId++;

    return {
      exitoso: true,
      mensaje: 'Compra registrada correctamente.',
      compra: nuevaCompra
    };

  }

}
