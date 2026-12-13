import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { DocsModule } from './docs/docs.module.js';
import { BlogModule } from './blog/blog.module.js';

@Module({
  imports: [DocsModule], // add BlogModule to this list to enable blogs
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
