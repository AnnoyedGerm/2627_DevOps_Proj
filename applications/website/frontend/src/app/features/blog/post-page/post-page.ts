import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Blog } from '../../../core/services/blog';
import { Post } from '../models/post';
import { MarkdownComponent } from "ngx-markdown";
import { DatePipe } from '@angular/common';

@Component({
  imports: [MarkdownComponent, RouterLink, DatePipe],
  selector: 'app-post-page',
  styleUrl: './post-page.css',
  templateUrl: './post-page.html',
})
export class PostPage {
  protected readonly slug = input.required<string>();
  protected readonly blog: Blog = inject(Blog);

  readonly selectedPost = computed<Post | undefined>(() => this.blog.getPost(this.slug()));
}
