import { existsSync } from 'node:fs';
import { Logger, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { createAppLogger } from './common/logger/winston.config';

/** Prefijo común de todas las rutas REST. */
const API_PREFIX = 'api';

/**
 * Carga el archivo `.env` (si existe) antes de crear el logger,
 * ya que este necesita `LOG_LEVEL` y `LOG_DIR` desde el arranque.
 */
function loadEnvironment(): void {
  if (existsSync('.env')) {
    process.loadEnvFile('.env');
  }
}

/**
 * Punto de entrada de la aplicación.
 * Configura el logger Winston, la validación global, el prefijo REST
 * y la documentación Swagger, y comienza a escuchar en el puerto configurado.
 */
async function bootstrap(): Promise<void> {
  loadEnvironment();

  const app = await NestFactory.create(AppModule, {
    logger: createAppLogger({
      level: process.env.LOG_LEVEL ?? 'debug',
      directory: process.env.LOG_DIR ?? 'logs',
    }),
  });

  app.setGlobalPrefix(API_PREFIX);
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const swaggerConfig = new DocumentBuilder()
    .setTitle('Planetary Samples API')
    .setDescription('Catálogo de muestras geológicas y anomalías biológicas')
    .setVersion('1.0.0')
    .build();
  SwaggerModule.setup(`${API_PREFIX}/docs`, app, SwaggerModule.createDocument(app, swaggerConfig));

  const port = Number(process.env.PORT ?? 3000);
  await app.listen(port);

  const logger = new Logger('Bootstrap');
  logger.log(`Servidor escuchando en http://localhost:${port}`);
  logger.log(`REST:    http://localhost:${port}/${API_PREFIX}/samples`);
  logger.log(`Swagger: http://localhost:${port}/${API_PREFIX}/docs`);
  logger.log(`GraphQL: http://localhost:${port}/graphql`);
}

void bootstrap();
