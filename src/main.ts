import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

/**
 * Punto de entrada de la aplicación.
 * Crea la instancia de NestJS y comienza a escuchar en el puerto configurado.
 */
async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  const port = Number(process.env.PORT ?? 3000);
  await app.listen(port);
  new Logger('Bootstrap').log(`Servidor escuchando en http://localhost:${port}`);
}

void bootstrap();
