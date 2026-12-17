import { Module } from '@nestjs/common';
import { InMemorySamplesRepository } from './repositories/in-memory-samples.repository';
import { SamplesRepository } from './repositories/samples.repository';
import { SamplesController } from './samples.controller';
import { SamplesResolver } from './samples.resolver';
import { SamplesService } from './samples.service';

/**
 * Módulo de muestras: agrupa la API REST, la API GraphQL, el servicio de negocio
 * y el repositorio. El repositorio se inyecta mediante su abstracción {@link SamplesRepository}.
 */
@Module({
  controllers: [SamplesController],
  providers: [
    SamplesService,
    SamplesResolver,
    { provide: SamplesRepository, useClass: InMemorySamplesRepository },
  ],
  exports: [SamplesService],
})
export class SamplesModule {}
