import { Component, inject } from '@angular/core';
import { Blog as BlogService } from '../../core/services/blog'
import { RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
@Component({
  imports: [RouterLink, DatePipe],
  selector: 'app-blog',
  styleUrl: './blog.css',
  templateUrl: './blog.html',
})
export class Blog {
  protected readonly blog: BlogService = inject(BlogService)

}
