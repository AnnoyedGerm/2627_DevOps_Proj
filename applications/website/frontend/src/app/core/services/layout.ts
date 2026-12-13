import { Service, signal } from '@angular/core';

@Service()
export class Layout {
  private readonly _sidebarOpen = signal<boolean>(true);
  readonly sidebarOpen = this._sidebarOpen.asReadonly();
  toggleSidebar(): void {
    this._sidebarOpen.update(value => !value);
  }


  private readonly _docsExpanded = signal<boolean>(false);
  readonly docsExpanded = this._docsExpanded.asReadonly();
  toggleDocs(): void {
    this._docsExpanded.update(value => !value);
    if (!this._docsExpanded()) {
            this._expandedCategories.set([]);
        }
  }

  private readonly _expandedCategories = signal<number[]>([]);
  readonly expandedCategories = this._expandedCategories.asReadonly();
  toggleCategory(id: number): void {
      this._expandedCategories.update(ids =>
          ids.includes(id)
              ? ids.filter(item => item !== id)
              : [...ids, id]
      );
  }

  openCategory(id: number): void {
      this._docsExpanded.set(true);

      this._expandedCategories.update(ids =>
          ids.includes(id) ? ids : [...ids, id]
      );
  }
}
