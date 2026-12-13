export interface Document {
  id: string,
  categoryId: string,
  title: string,
  description: string,
  slug: string,
  content: string,
  visibility: 'public' | 'private';
}

export type DocumentMetadata = Omit<Document, 'content'>;
