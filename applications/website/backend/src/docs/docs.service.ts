import { Injectable, NotFoundException, UnauthorizedException, ForbiddenException, ServiceUnavailableException} from '@nestjs/common';
import { readdir, readFile } from 'node:fs/promises';
import matter from 'gray-matter';
import { Document, DocumentMetadata } from './interfaces/document.interfaces.js';
import { Category, PublicCategory } from './interfaces/category.interfaces.js';
import { isValidCategory, isValidDocument } from './docs.validation.js';
import { URL } from 'node:url';



interface AuthContext {
    cookie?: string;
    method: string;
    uri: string;
}


@Injectable()
export class DocsService {

  async getDocs(path: string = '../../../documentation'): Promise<Document[]> {
      try {
          const documents: Document[] = [];
          const entries = await readdir(path, { withFileTypes: true });
          const markdownFiles = entries.filter(
              (entry) => entry.isFile() && entry.name.endsWith('.md')
          );
          for (const file of markdownFiles) {
              const filePath = `${path}/${file.name}`;
              const fileContent = await readFile(filePath, 'utf-8');
              const parsedFile = matter(fileContent);
              const document: Document = {
                  id: parsedFile.data.id,
                  categoryId: parsedFile.data.categoryId,
                  title: parsedFile.data.title,
                  description: parsedFile.data.description,
                  slug: parsedFile.data.slug,
                  visibility: parsedFile.data.visibility,
                  content: parsedFile.content
              };
              if (!isValidDocument(document)) {
                  console.error(`Invalid document: ${filePath}`);
                  continue;
              }
              documents.push(document);
          }
          const directories = entries.filter(
              (entry) => entry.isDirectory()
          );
          for (const directory of directories) {
              const subdirectoryPath = `${path}/${directory.name}`;
              const subdirectoryFiles = await readdir(subdirectoryPath);
              const subdirectoryMarkdownFiles = subdirectoryFiles.filter(
                  (file) => file.endsWith('.md') && file !== '_foldername.md'
              );
              for (const file of subdirectoryMarkdownFiles) {
                  const filePath = `${subdirectoryPath}/${file}`;
                  const fileContent = await readFile(filePath, 'utf-8');
                  const parsedFile = matter(fileContent);
                  const document: Document = {
                      id: parsedFile.data.id,
                      categoryId: parsedFile.data.categoryId,
                      title: parsedFile.data.title,
                      description: parsedFile.data.description,
                      slug: parsedFile.data.slug,
                      visibility: parsedFile.data.visibility,
                      content: parsedFile.content
                  };
                  if (!isValidDocument(document)) {
                      console.error(`Invalid document: ${filePath}`);
                      continue;
                  }
                  documents.push(document);
              }
          }
          return documents;
      } catch (error) {
          console.error('[DocsService] Failed to read documents:', error);
          throw error;
      }
  }

    async getPublicDocs(path: string = '../../../documentation'): Promise<DocumentMetadata[]> {
        const documents = await this.getDocs(path);
        const doc: DocumentMetadata[] = documents.map((e) => ({
            id: e.id,
            categoryId: e.categoryId,
            title: e.title,
            description: e.description,
            slug: e.slug,
            visibility: e.visibility,
        }))
        return doc
}
    async getCategories(): Promise<Category[]> {
      try {
        const mainPath: string ='../../../documentation/'
        const entries = await readdir(mainPath, { withFileTypes: true });
        const directories = entries.filter((entry) => entry.isDirectory());
        const categories: Category[] = []
        for (const dir of directories) {
            const fullPath: string = mainPath + dir.name;
            const files = await readdir(fullPath);
            const categoryFile = files.find(
                (file) => file === `_${dir.name}.md`
            );

            if (categoryFile === undefined) {
                continue;
            }
            const fileContent: string = await readFile(
                `${fullPath}/${categoryFile}`, 'utf-8')

            const parsedFile = matter(fileContent)

            const data: Category = ({
                id: parsedFile.data.id,
                title: parsedFile.data.title,
                slug: parsedFile.data.slug,
                description: parsedFile.data.description,
                path: fullPath
            })
            if (isValidCategory(data)) categories.push(data)
        }
        return categories
      } catch (error) {
          console.error('[DocsService] Failed to read categories:', error);
          throw error;
      }
    }

    async getPublicCategories(): Promise<PublicCategory[]> {
        const categories: Category[] = await this.getCategories()
        return categories.map((category) => ({
            id: category.id,
            title: category.title,
            slug: category.slug,
            description: category.description
        }))

    }

    async getDoc(category: string, slug: string, authContext: AuthContext): Promise<Document> {
        const cat: Category = await this.getCategory(category)
        const files: Document[] = await this.getDocs(cat.path)
        const file = files.find((item) => cat.id === Number(item.categoryId) && slug === item.slug)
        if (!file) {
            throw new NotFoundException('Document Not Found')
        }

        if (file.visibility === 'public') {
            return file;
        }

        const authenticated = await this.isAuthenticated(authContext);
        if (!authenticated) {
            throw new UnauthorizedException('Authentication required');
        }

        return file
    }

    private async isAuthenticated(context: AuthContext): Promise<boolean> {
        if (!context.cookie) {
            return false;
        }

        const autheliaUrl = process.env.AUTHELIA_INTERNAL_URL ?? 'http://authelia:9091';
        const endpoint = new URL(
            '/api/authz/forward-auth',
            autheliaUrl
        )

        let response: Response;

        try {
	    console.log('[DocsService] Auth context:', {
    method: context.method,
    uri: context.uri,
    hasCookie: !!context.cookie
});
console.log('[DocsService] Cookie names:',
    context.cookie
        ?.split(';')
        .map(cookie => cookie.trim().split('=')[0])
);
const sessionCookie = context.cookie
    .split(';')
    .find(cookie => cookie.trim().startsWith('authelia_session='));

console.log('[DocsService] Session cookie present:', !!sessionCookie);
console.log('[DocsService] Session cookie length:', sessionCookie?.length ?? 0);

            response = await fetch(endpoint, {
                method: 'GET',
                headers: {
                    cookie: context.cookie,
                    'X-Forwarded-Method': context.method,
                    'X-Forwarded-Proto': 'https',
                    'X-Forwarded-Host': process.env.PUBLIC_HOST ?? 'info.nexovault.cc',
                    'X-Forwarded-URI': context.uri
                },
                redirect: 'manual',
                signal: AbortSignal.timeout(5000)
            });
	    console.log('[DocsService] Authelia status:', response.status);
	    console.log('[DocsService] Authelia body:', await response.clone().text());
        } catch (error) {
            console.error('[DocsService] Authelia request failed', error)

            throw new ServiceUnavailableException(
                'Authentication service unavailable'
            );
        }
        if (response.status === 200) {
            return true;
        }

        if ([401, 302, 303].includes(response.status)) {
            return false;
        }

        if (response.status === 403) {
            throw new ForbiddenException('Access denied by Authelia')
        }

        throw new ServiceUnavailableException(
            `Unexpected Authelia response: ${response.status}`
        )
    }

    async getCategory(name: string): Promise<Category> {

        const categories: Category[] = await this.getCategories()
        const category: Category | undefined = categories.find((cat) => name === cat.slug)
        if (!category) {
            throw new NotFoundException('Category Not Found')
        }
        return category
    }

    async getPublicCategory(name: string): Promise<PublicCategory> {
        const category: Category = await this.getCategory(name)
        return {
            id: category.id,
            title: category.title,
            slug: category.slug,
            description: category.description
        }
    }
}
