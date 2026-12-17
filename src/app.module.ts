import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

/**
 * Módulo raíz de la aplicación.
 * Registra la configuración global leída desde variables de entorno (.env).
 */
@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true })],
})
export class AppModule {}
