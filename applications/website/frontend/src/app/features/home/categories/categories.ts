import { Component, inject } from '@angular/core';
import { Docs } from '../../../core/services/docs';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { Layout } from '../../../core/services/layout';

@Component({
  imports: [RouterLink, RouterLinkActive],
  selector: 'app-categories',
  styleUrl: './categories.css',
  templateUrl: './categories.html',
})
export class Categories {
  readonly docs: Docs = inject(Docs)
  readonly layout: Layout = inject(Layout)
}
