import { Routes } from '@angular/router';

import { Dashboard } from './pages/dashboard/dashboard';
import { RegistrarProducto } from './pages/productos/registrar-producto/registrar-producto';
import { RegistrarEntrada } from './pages/movimientos/registrar-entrada/registrar-entrada';
import { RegistrarSalida } from './pages/movimientos/registrar-salida/registrar-salida';
import { Inventario } from './pages/inventario/inventario';
import { Reportes } from './pages/reportes/reportes';

export const routes: Routes = [
  {
    path: '',
    component: Dashboard,
    data: { title: 'Panel principal' }
  },
  {
    path: 'productos',
    component: RegistrarProducto,
    data: { title: 'Productos' }
  },
  {
    path: 'movimientos/entrada',
    component: RegistrarEntrada,
    data: { title: 'Movimientos' }
  },
  {
    path: 'movimientos/salida',
    component: RegistrarSalida,
    data: { title: 'Movimientos' }
  },
  {
    path: 'inventario',
    component: Inventario,
    data: { title: 'Inventario' }
  },
  {
  path: 'reportes',
  component: Reportes,
  data: { title: 'Reportes' }
},
  {
    path: '**',
    redirectTo: ''
  }
];