import { Controller, Get, Param } from '@nestjs/common';
import { BlogService } from './blog.service.js';
import { BlogPost } from './interfaces/post.interface.js';

@Controller('blog')
export class BlogController {
    constructor(private readonly blogService: BlogService) { }

    @Get()
      getPosts(): Promise<BlogPost[]> {
        return this.blogService.getPosts();
    }
    @Get(':slug')
    getPost(@Param('slug') slug: string): string {
        return slug
    }
}
