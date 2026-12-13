
import { Component, inject } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { Navbar } from './layouts/navbar/navbar';
import { Sidebar } from './layouts/sidebar/sidebar';
import { Footer } from './layouts/footer/footer';
import { Theme } from './core/services/theme';
import { Layout } from './core/services/layout';

@Component({
  imports: [RouterOutlet, Navbar, Footer, Sidebar],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly theme: Theme = inject(Theme);
  protected readonly layout: Layout = inject(Layout);

  private readonly router: Router = inject(Router);

  protected get isWelcomePage(): boolean {
    return this.router.url === '/';
  }
}
