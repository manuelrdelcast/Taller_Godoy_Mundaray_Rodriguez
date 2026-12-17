import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { SamplesModule } from './samples/samples.module';

/**
 * Módulo raíz de la aplicación.
 * Registra la configuración global leída desde variables de entorno (.env)
 * y el módulo de negocio de muestras.
 */
@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true }), SamplesModule],
})
export class AppModule {}
