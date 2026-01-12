import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';
import { GlobalExceptionFilter } from './common/filters/global-exception.filter';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Aplicar validaciones globales
  app.useGlobalPipes(new ValidationPipe());

  // Aplicar filtro de excepciones global
  app.useGlobalFilters(new GlobalExceptionFilter());

  // Aplicar interceptor de logging global
  app.useGlobalInterceptors(new LoggingInterceptor());

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
