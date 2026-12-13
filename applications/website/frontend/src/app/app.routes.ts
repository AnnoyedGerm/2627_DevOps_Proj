import { Routes } from '@angular/router';
import { Admin } from './features/admin/admin'
import { Blog } from './features/blog/blog'
import { PostPage } from './features/blog/post-page/post-page'
import { Docs } from './features/docs/docs'
import { CategoryPage } from './features/docs/category-page/category-page'
import { DocumentPage } from './features/docs/document-page/document-page'
import { Home } from './features/home/home'
import { NotFound } from './features/not-found/not-found'
import { Welcome } from './features/welcome/welcome';

export const routes: Routes = [
  { path: '', component: Welcome },
  { path: 'home', component: Home },
  { path: 'docs', component: Docs },
  { path: 'docs/:category/:slug', component: DocumentPage },
  { path: 'docs/:category', component: CategoryPage },
  { path: 'blog', component: Blog },
  { path: 'blog/:slug', component: PostPage },
  { path: 'admin', component: Admin },
  { path: '**', component: NotFound },

];
