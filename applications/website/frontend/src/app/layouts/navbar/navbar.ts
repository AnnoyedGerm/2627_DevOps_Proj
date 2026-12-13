import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Theme } from '../../core/services/theme';
import { Layout } from '../../core/services/layout';
import type { AuthUser } from '../../core/auth/auth.users';
import { httpResource } from '@angular/common/http';

@Component({
  imports: [RouterLink],
  selector: 'app-navbar',
  styleUrl: './navbar.css',
  templateUrl: './navbar.html',
})
export class Navbar {
  protected readonly theme = inject(Theme);
  protected readonly layout = inject(Layout);

  protected readonly _userResource = httpResource<AuthUser | null>(() => (
    {url: 'https://info.nexovault.cc/api/auth/me',
     withCredentials: true,}), {
    defaultValue: null,
  });
  protected readonly user = computed(() => {
    const val = this._userResource.value()
    return val?.authenticated ? val : null
  })
  protected readonly loading = this._userResource.isLoading;
}
