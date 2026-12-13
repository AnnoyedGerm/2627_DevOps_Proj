import { Component, computed, inject, signal} from '@angular/core';
import { Overview } from './overview/overview'
import { SearchBar } from '../../shared/components/search-bar/search-bar';
import { Categories } from './categories/categories';
import { Docs } from '../../core/services/docs';
import { Document } from '../docs/models/documents';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { Layout } from '../../core/services/layout';

@Component({
  imports: [Overview, SearchBar, Categories, RouterLink, RouterLinkActive],
  selector: 'app-home',
  styleUrl: './home.css',
  templateUrl: './home.html',
})
export class Home {
  protected readonly searchQuery = signal<string>('');
  protected readonly docs: Docs = inject(Docs)
  protected readonly layout: Layout = inject(Layout)

  protected readonly searchResults = computed<Document[]>(() => {
    const query: string = this.searchQuery().trim().toLocaleLowerCase();

    return this.docs.documents.value().filter(item =>
        item.title.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query)
    );
  });
  protected path(document: Document) {
    const category = this.docs.categories.value().find((category) => category.id === document.categoryId)
    return category ?
    `/docs/${category.slug}/${document.slug}` : '/Not-Found'
  }
}
