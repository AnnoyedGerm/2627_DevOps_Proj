import { Component, computed, effect, inject, input } from '@angular/core';
import { Docs } from '../../../core/services/docs';
import { Category } from '../models/category';
import { Document } from '../models/documents';
import { RouterLink } from '@angular/router';
import { MarkdownComponent } from "ngx-markdown"

@Component({
  imports: [RouterLink, MarkdownComponent],
  selector: 'app-document-page',
  styleUrl: './document-page.css',
  templateUrl: './document-page.html',
})
export class DocumentPage {
  private readonly docs: Docs = inject(Docs)
  readonly slug = input.required<string>();
  readonly category = input.required<string>();

  private readonly _syncCategories = effect(() => this.docs.loadCategory(this.category()))
  private readonly _findDocument = effect(() => this.docs.loadDocument(this.slug()))


}
