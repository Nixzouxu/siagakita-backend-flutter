import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { AllExceptionsFilter } from './common/filters/http-exception.filter';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';
import * as helmet from 'helmet';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const logger = new Logger('Bootstrap');

  // Security
  app.use(helmet.default());

  // CORS
  app.enableCors({
    origin: process.env.CORS_ORIGIN || '*',
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    credentials: true,
  });

  // Global pipes
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
    transformOptions: { enableImplicitConversion: true },
  }));

  // Global filters & interceptors
  app.useGlobalFilters(new AllExceptionsFilter());
  app.useGlobalInterceptors(new LoggingInterceptor(), new TransformInterceptor());

  // Swagger API Documentation
  const swaggerConfig = new DocumentBuilder()
    .setTitle('SIAGAKITA API')
    .setDescription('Search and Rescue Application API - BASARNAS Banda Aceh')
    .setVersion('1.0')
    .addBearerAuth()
    .addTag('Authentication', 'Login, register, dan Google OAuth')
    .addTag('SOS', 'Sistem darurat SOS (< 5 detik)')
    .addTag('Location', 'Real-time location tracking dan Jejak Terakhir')
    .addTag('Users', 'Profil pengguna')
    .addTag('Emergency Contacts', 'Kontak darurat')
    .addTag('Weather', 'Data cuaca real-time')
    .addTag('News', 'Berita terbaru')
    .addTag('Education', 'Konten edukasi SAR')
    .addTag('Evacuation', 'Titik evakuasi')
    .addTag('Reports', 'Pelaporan insiden')
    .addTag('Notifications', 'Push notification')
    .addTag('Admin', 'Dashboard BASARNAS')
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api/docs', app, document);

  const port = process.env.PORT || 3000;
  await app.listen(port);
  logger.log(`🚀 SIAGAKITA API running on http://localhost:${port}`);
  logger.log(`📚 Swagger docs: http://localhost:${port}/api/docs`);
}

bootstrap();
