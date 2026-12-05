import { Logger, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService);

  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
  app.setGlobalPrefix('api/v1');

  const origins = (config.get<string>('CORS_ORIGINS') ?? '')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);
  app.enableCors({ origin: origins.length ? origins : false, credentials: true });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // retire les champs non déclarés
      forbidNonWhitelisted: true, // rejette les champs inconnus
      transform: true,
    }),
  );

  const swagger = new DocumentBuilder()
    .setTitle('Daara Serigne Mor Diop API')
    .setDescription('API REST de l’application mobile et du back-office')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  SwaggerModule.setup('api/docs', app, SwaggerModule.createDocument(app, swagger));

  const port = config.get<number>('API_PORT') ?? 3000;
  await app.listen(port);
  Logger.log(`API : http://localhost:${port}/api/v1`, 'Bootstrap');
  Logger.log(`Swagger : http://localhost:${port}/api/docs`, 'Bootstrap');
}

await bootstrap();
