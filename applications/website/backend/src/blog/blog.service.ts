import { Injectable} from '@nestjs/common';
import { readdir, readFile } from 'node:fs/promises';
import { BlogPost } from './interfaces/post.interface.js'; import matter from 'gray-matter';
import { isValidBlogPost} from './blog.validation.js';

@Injectable()
export class BlogService {
  async getPosts(Path: string = '../../../documentation/blogs'): Promise<BlogPost[]> {
      const files: string[] = await readdir(Path)
      const blogs: string[] = files.filter((file) => file.endsWith('.md'))
        const posts: BlogPost[] = []
      for (const blog of blogs) {
            const blogContent = await readFile(
                `${Path}/${blog}`, 'utf-8'
            )
            const content = matter(blogContent)
            const data: BlogPost = ({
              id: content.data.id,
              title: content.data.title,
              description: content.data.description,
              slug: content.data.slug,
              publishedAt: content.data.publishedAt,
              content: content.content
            })

            if (isValidBlogPost(data)) posts.push(data)
        }
      return posts
    }

}
