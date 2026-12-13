import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('api');
  app.enableCors(
  { origin: [
	'https://info.nexovault.cc',
	'https://nexovault.cc',
	'http://localhost:4200',
  ],
  credentials: true,
  }
  );
  await app.listen(process.env.PORT ?? 3000, '0.0.0.0');
}
await bootstrap();
