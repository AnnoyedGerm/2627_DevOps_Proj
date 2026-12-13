import { Component, inject, OnInit, signal } from '@angular/core';
import { Theme } from '../../core/services/theme';
import { RouterLink } from '@angular/router';
import { Layout } from '../../core/services/layout';


interface AutheliaState {
  data?: {
    username?: string;
  };
}

@Component({
  imports: [RouterLink],
  selector: 'app-navbar',
  styleUrl: './navbar.css',
  templateUrl: './navbar.html',
})
export class Navbar {
  protected readonly theme: Theme = inject(Theme);
  protected readonly layout: Layout = inject(Layout);

  protected readonly username = signal<string | null>(null)
  protected readonly loading = signal(true);

  async ngOnInit(): Promise<void> {
    try {
      const response = await fetch('https://auth.nexovault.cc/api/state',
        {
          method: 'GET',
          credentials: 'include',
          cache: 'no-store'
        })
      if (!response.ok) {
        this.username.set(null);
        return
      }

      const state: AutheliaState = await response.json();
      this.username.set(state.data?.username ?? null);
    } catch {
      this.username.set(null);
    } finally {
      this.loading.set(false);
    }
  }
}
