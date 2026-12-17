import { Logger, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';

/** Prefijo común de todas las rutas REST. */
const API_PREFIX = 'api';

/**
 * Punto de entrada de la aplicación.
 * Configura validación global, prefijo REST y documentación Swagger,
 * y comienza a escuchar en el puerto configurado.
 */
async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);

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
  new Logger('Bootstrap').log(`Servidor escuchando en http://localhost:${port}`);
}

void bootstrap();
