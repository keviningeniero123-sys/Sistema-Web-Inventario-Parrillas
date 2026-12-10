import { Component, signal } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';

@Component({
  selector: 'app-header',
  imports: [],
  templateUrl: './header.html',
  styleUrl: './header.css'
})
export class Header {

  titulo = signal('Panel principal');

  constructor(private router: Router) {

    // Título al cargar la página
    this.actualizarTitulo(this.router.url);

    // Título cada vez que navegamos
    this.router.events
      .pipe(
        filter(
          (event): event is NavigationEnd =>
            event instanceof NavigationEnd
        )
      )
      .subscribe((event) => {
        this.actualizarTitulo(event.urlAfterRedirects);
      });
  }

  private actualizarTitulo(url: string): void {

    if (url.startsWith('/productos')) {
      this.titulo.set('Productos');
      return;
    }

    if (url.startsWith('/movimientos')) {
      this.titulo.set('Movimientos');
      return;
    }

    if (url.startsWith('/inventario')) {
      this.titulo.set('Inventario');
      return;
    }

    if (url.startsWith('/reportes')) {
  this.titulo.set('Reportes');
  return;
}

    this.titulo.set('Panel principal');
 if (url.startsWith('/compras')) {
  this.titulo.set('Compras');
  return;
} }
}