import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { Docs } from '../../core/services/docs';
import { Layout } from '../../core/services/layout';

interface NavItem {
    label: string;
    path: string;
    expandable: boolean;
}

@Component({
    imports: [RouterLink, RouterLinkActive],
    selector: 'app-sidebar',
    templateUrl: './sidebar.html',
    styleUrl: './sidebar.css',
})
export class Sidebar {
  protected readonly docs: Docs = inject(Docs);
  protected readonly layout: Layout = inject(Layout);

  protected readonly navItems: NavItem[] = [
      {label: 'Overzicht', path: '/home', expandable: false},
      {label: 'Documentatie', path: '/docs', expandable: true},
    // { label: 'Blog', path: '/blog', expandable: false }
  ];
}
