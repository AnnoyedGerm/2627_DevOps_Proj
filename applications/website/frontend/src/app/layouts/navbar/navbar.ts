import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Theme } from '../../core/services/theme';
import { Layout } from '../../core/services/layout';
import type { AuthUser } from '../../core/auth/auth.users';

@Component({
  imports: [RouterLink],
  selector: 'app-navbar',
  styleUrl: './navbar.css',
  templateUrl: './navbar.html',
})
export class Navbar implements OnInit {
  protected readonly theme = inject(Theme);
  protected readonly layout = inject(Layout);

  protected readonly user = signal<AuthUser | null>(null);
  protected readonly loading = signal(true);

  async ngOnInit(): Promise<void> {
    try {
      const response = await fetch('/api/auth/me', {
        method: 'GET',
        credentials: 'include',
        cache: 'no-store',
      });
	console.log('Auth response:', response.status, response.type, response.url);

      if (!response.ok) {
        throw new Error('Authentication request failed');
      }

      const user: AuthUser = await response.json();

      this.user.set(user.authenticated ? user : null);
    } catch {
      this.user.set(null);
    } finally {
      this.loading.set(false);
    }
  }
}
