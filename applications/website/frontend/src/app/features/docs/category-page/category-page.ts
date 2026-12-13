import { Component, computed, effect, inject, input } from '@angular/core';
import { Docs } from '../../../core/services/docs';
import { Category } from '../models/category';
import { Document } from '../models/documents';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { Layout } from '../../../core/services/layout';

@Component({
  imports: [RouterLink, RouterLinkActive],
  selector: 'app-category-page',
  styleUrl: './category-page.css',
  templateUrl: './category-page.html',
})
export class CategoryPage {
  protected readonly layout: Layout = inject(Layout);
  readonly category = input.required<string>();
  readonly docs: Docs = inject(Docs);
  private readonly _syncCategory = effect(() => this.docs.loadCategory(this.category()))
}
