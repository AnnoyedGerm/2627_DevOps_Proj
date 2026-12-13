import { Service, signal } from '@angular/core';
import { Post } from "../../features/blog/models/post"

@Service()
export class Blog {
  private readonly _posts = signal<Post[]>([{
      id: 1,
      title: 'Nieuwe documentatieomgeving',
      description: 'De ontwikkeling van NexoDocs.',
      slug: 'nieuwe-documentatieomgeving',
      content: '## NexoDocs\nOnze nieuwe documentatieomgeving.',
      publishedAt: '2026-12-03'
  },
  {
      id: 2,
      title: 'Oude documentatieomgeving',
      description: 'De ontwikkeling van NexoDocs.',
      slug: 'Oude-documentatieomgeving',
      content: '## NexoDocs\nOnze Oude documentatieomgeving.',
      publishedAt: '2026-12-06'
  }]);
  readonly posts = this._posts.asReadonly();

  getPost(slug: string): Post | undefined {
    return this.posts().find((item) => item.slug === slug)
  }
}
