import { ParseUUIDPipe } from '@nestjs/common';
import { Args, ID, Mutation, Query, Resolver } from '@nestjs/graphql';
import { Audit, AuditAction } from '../common/aop/decorators/audit.decorator';
import { CreateSampleDto } from './dto/create-sample.dto';
import { FilterSamplesDto } from './dto/filter-samples.dto';
import { UpdateSampleDto } from './dto/update-sample.dto';
import { Sample } from './entities/sample.entity';
import { SamplesService } from './samples.service';

/**
 * API GraphQL de muestras, disponible en `/graphql`.
 * Expone las mismas operaciones que la API REST delegando en {@link SamplesService}.
 */
@Resolver(() => Sample)
export class SamplesResolver {
  /**
   * @param samplesService Servicio con la lógica de negocio de muestras.
   */
  constructor(private readonly samplesService: SamplesService) {}

  /**
   * Consulta `samples`: lista las muestras con filtros opcionales.
   * @param filter Filtros de estado, sector, propiedad y texto.
   * @returns Muestras que cumplen los filtros.
   */
  @Query(() => [Sample], { name: 'samples', description: 'Lista las muestras catalogadas' })
  findAll(
    @Args('filter', { type: () => FilterSamplesDto, nullable: true }) filter?: FilterSamplesDto,
  ): Promise<Sample[]> {
    return this.samplesService.findAll(filter ?? {});
  }

  /**
   * Consulta `sample`: obtiene una muestra por su id.
   * @param id UUID de la muestra.
   * @returns La muestra solicitada.
   */
  @Query(() => Sample, { name: 'sample', description: 'Obtiene una muestra por su id' })
  findOne(@Args('id', { type: () => ID }, ParseUUIDPipe) id: string): Promise<Sample> {
    return this.samplesService.findOne(id);
  }

  /**
   * Mutación `createSample`: registra una nueva muestra.
   * @param input Datos de la muestra.
   * @returns La muestra creada.
   */
  @Mutation(() => Sample, { description: 'Registra una nueva muestra' })
  @Audit(AuditAction.CREATE, 'Sample')
  createSample(@Args('input') input: CreateSampleDto): Promise<Sample> {
    return this.samplesService.create(input);
  }

  /**
   * Mutación `updateSample`: edita parcialmente una muestra.
   * @param id UUID de la muestra.
   * @param input Campos a modificar.
   * @returns La muestra actualizada.
   */
  @Mutation(() => Sample, { description: 'Edita parcialmente una muestra' })
  @Audit(AuditAction.UPDATE, 'Sample')
  updateSample(
    @Args('id', { type: () => ID }, ParseUUIDPipe) id: string,
    @Args('input') input: UpdateSampleDto,
  ): Promise<Sample> {
    return this.samplesService.update(id, input);
  }

  /**
   * Mutación `deleteSample`: elimina una muestra.
   * @param id UUID de la muestra.
   * @returns La muestra eliminada.
   */
  @Mutation(() => Sample, { description: 'Elimina una muestra y la devuelve' })
  @Audit(AuditAction.DELETE, 'Sample')
  deleteSample(@Args('id', { type: () => ID }, ParseUUIDPipe) id: string): Promise<Sample> {
    return this.samplesService.remove(id);
  }
}
