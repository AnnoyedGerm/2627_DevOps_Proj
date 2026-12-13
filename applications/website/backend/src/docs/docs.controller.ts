import { Controller, Get, Param, Req } from '@nestjs/common';
import { DocsService } from './docs.service.js';
import { Document, DocumentMetadata } from './interfaces/document.interfaces.js';
import { PublicCategory } from './interfaces/category.interfaces.js';
import type { Request } from 'express';

@Controller('docs')
export class DocsController {
    constructor(private readonly docsService: DocsService) { }
    @Get()
      getDocs(): Promise<DocumentMetadata[]> {
          return this.docsService.getPublicDocs();
      }
    @Get('categories')
    getCategories(): Promise<PublicCategory[]> {
          return this.docsService.getPublicCategories();
    }

    @Get(':category')
    getCategory(@Param('category') path: string): Promise<PublicCategory> {
        return this.docsService.getPublicCategory(path);
    }
    @Get(':category/:slug')
    getDocument(
        @Param() params: { category: string; slug: string },
        @Req() request: Request): Promise<Document> {
        return this.docsService.getDoc(
            params.category,
            params.slug,
            {
              cookie: request.headers.cookie,
              method: request.method,
              uri: request.originalUrl
            })
    }
}
