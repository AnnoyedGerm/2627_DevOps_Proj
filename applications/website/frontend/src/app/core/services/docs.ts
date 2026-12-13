import { computed, Service, signal } from '@angular/core';
import { Category } from '../../features/docs/models/category'
import { Document } from '../../features/docs/models/documents';
import { HttpRequest, httpResource } from '@angular/common/http';
import { getLocaleDirection } from '@angular/common';


@Service()
export class Docs {
  private readonly baseUrl = 'https://info.nexovault.cc/api/docs';


  private readonly _categories = httpResource<Category[]>(
    () => `${this.baseUrl}/categories`,
    { defaultValue: [] }
  );
  readonly categories = this._categories.asReadonly();

  private readonly _documents = httpResource<Document[]>(
    () =>  `${this.baseUrl}`, { defaultValue: [] }
  );

  readonly documents = this._documents.asReadonly()


  private readonly _categorySlug = signal<string | undefined>(undefined)
  private readonly _category = httpResource<Category>(() => {
    const slug = this._categorySlug();
    return slug ? `${this.baseUrl}/${slug}` : undefined;
  });

  readonly category = this._category.asReadonly()

  loadCategory(slug: string): void {
    this._categorySlug.set(slug)
  }

  private readonly _documentSlug = signal<string | undefined>(undefined)
  private readonly _document = httpResource<Document>(() =>
  {
    const documentSlug = this._documentSlug();
    return (documentSlug && this.category.hasValue()) ? `${this.baseUrl}/${this.category.value().slug}/${documentSlug}` : undefined
  })

  readonly document = this._document.asReadonly();
  loadDocument(slug: string): void {
    this._documentSlug.set(slug)
  }

  readonly isLoading = computed(
      () =>
        this.categories.isLoading() ||
        this.category.isLoading() ||
        this.document.isLoading()
  );

  readonly isError = computed(
      () =>
        Boolean(this.categories.error()) ||
        Boolean(this.category.error()) ||
        Boolean(this.document.error())
    );

  // COMPUTED EXTRA'S
  getDocumentsByCategory(categoryId: number): Document[] {
    return this.documents.hasValue()
      ? this.documents.value().filter((doc) => doc.categoryId === categoryId)
      : [];
  }

  filteredDocuments(): Document[] {
    return this.category.hasValue() ?
      this.getDocumentsByCategory(this.category.value().id) : [];
  }

}
