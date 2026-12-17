import { randomUUID } from 'node:crypto';
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { LogExecution } from '../common/aop/decorators/log-execution.decorator';
import { CreateSampleDto } from './dto/create-sample.dto';
import { FilterSamplesDto } from './dto/filter-samples.dto';
import { UpdateSampleDto } from './dto/update-sample.dto';
import { Sample } from './entities/sample.entity';
import { SampleStatus } from './enums/sample-status.enum';
import { SamplesRepository } from './repositories/samples.repository';

/**
 * Lógica de negocio para la gestión de muestras.
 *
 * Es compartido por la API REST y la API GraphQL, de modo que ambas
 * aplican exactamente las mismas reglas. Los métodos públicos llevan el aspecto
 * `@LogExecution()`, que registra entrada, salida, duración y errores sin
 * mezclar código de logging con la lógica de negocio.
 */
@Injectable()
export class SamplesService {
  /**
   * @param samplesRepository Repositorio donde se persisten las muestras.
   */
  constructor(private readonly samplesRepository: SamplesRepository) {}

  /**
   * Lista las muestras que cumplen los filtros indicados, ordenadas
   * de la recolección más reciente a la más antigua.
   * @param filters Criterios opcionales de filtrado.
   * @returns Muestras que cumplen todos los criterios.
   */
  @LogExecution()
  async findAll(filters: FilterSamplesDto = {}): Promise<Sample[]> {
    const samples = await this.samplesRepository.findAll();
    return samples
      .filter((sample) => this.matchesFilters(sample, filters))
      .sort((a, b) => b.collectedAt.getTime() - a.collectedAt.getTime());
  }

  /**
   * Obtiene una muestra por su identificador.
   * @param id Identificador único de la muestra.
   * @returns La muestra encontrada.
   * @throws {NotFoundException} Si la muestra no existe.
   */
  @LogExecution()
  async findOne(id: string): Promise<Sample> {
    const sample = await this.samplesRepository.findById(id);
    if (!sample) {
      throw new NotFoundException(`No existe una muestra con id "${id}"`);
    }
    return sample;
  }

  /**
   * Registra una nueva muestra. Si no se indica estado, entra en cuarentena.
   * @param dto Datos de la nueva muestra.
   * @returns La muestra creada con su identificador asignado.
   * @throws {BadRequestException} Si la fecha de recolección es futura.
   */
  @LogExecution()
  async create(dto: CreateSampleDto): Promise<Sample> {
    this.assertCollectedAtIsNotFuture(dto.collectedAt);
    const now = new Date();
    const sample: Sample = {
      id: randomUUID(),
      title: dto.title.trim(),
      description: dto.description.trim(),
      status: dto.status ?? SampleStatus.QUARANTINED,
      properties: [...(dto.properties ?? [])],
      collectedAt: dto.collectedAt,
      sector: dto.sector,
      createdAt: now,
      updatedAt: now,
    };
    return this.samplesRepository.save(sample);
  }

  /**
   * Edita parcialmente una muestra existente.
   * @param id Identificador de la muestra a editar.
   * @param dto Campos a modificar.
   * @returns La muestra actualizada.
   * @throws {NotFoundException} Si la muestra no existe.
   * @throws {ConflictException} Si se intenta cambiar el estado de una muestra dada de baja.
   * @throws {BadRequestException} Si la nueva fecha de recolección es futura.
   */
  @LogExecution()
  async update(id: string, dto: UpdateSampleDto): Promise<Sample> {
    const current = await this.findOne(id);
    this.assertStatusChangeIsAllowed(current, dto.status);
    if (dto.collectedAt) {
      this.assertCollectedAtIsNotFuture(dto.collectedAt);
    }

    const updated: Sample = {
      ...current,
      title: dto.title?.trim() ?? current.title,
      description: dto.description?.trim() ?? current.description,
      status: dto.status ?? current.status,
      properties: dto.properties ? [...dto.properties] : current.properties,
      collectedAt: dto.collectedAt ?? current.collectedAt,
      sector: dto.sector ?? current.sector,
      updatedAt: new Date(),
    };
    return this.samplesRepository.save(updated);
  }

  /**
   * Elimina una muestra del catálogo.
   * @param id Identificador de la muestra a eliminar.
   * @returns La muestra eliminada.
   * @throws {NotFoundException} Si la muestra no existe.
   */
  @LogExecution()
  async remove(id: string): Promise<Sample> {
    const sample = await this.findOne(id);
    await this.samplesRepository.delete(id);
    return sample;
  }

  /**
   * Indica si una muestra cumple todos los filtros recibidos.
   * @param sample Muestra a evaluar.
   * @param filters Criterios de filtrado.
   * @returns `true` si la muestra pasa todos los filtros.
   */
  private matchesFilters(sample: Sample, filters: FilterSamplesDto): boolean {
    const { status, sector, property, search } = filters;
    const text = search?.trim().toLowerCase();
    return (
      (!status || sample.status === status) &&
      (!sector || sample.sector === sector) &&
      (!property || sample.properties.includes(property)) &&
      (!text ||
        sample.title.toLowerCase().includes(text) ||
        sample.description.toLowerCase().includes(text))
    );
  }

  /**
   * Verifica que la fecha de recolección no esté en el futuro.
   * @param collectedAt Fecha a validar.
   * @throws {BadRequestException} Si la fecha es posterior al momento actual.
   */
  private assertCollectedAtIsNotFuture(collectedAt: Date): void {
    if (collectedAt.getTime() > Date.now()) {
      throw new BadRequestException('La fecha de recolección no puede estar en el futuro');
    }
  }

  /**
   * Una muestra dada de baja (`DECOMMISSIONED`) es un estado final
   * y no puede volver a otro estado.
   * @param sample Muestra actual.
   * @param nextStatus Estado solicitado.
   * @throws {ConflictException} Si la transición no está permitida.
   */
  private assertStatusChangeIsAllowed(sample: Sample, nextStatus?: SampleStatus): void {
    const isLeavingDecommissioned =
      sample.status === SampleStatus.DECOMMISSIONED &&
      nextStatus !== undefined &&
      nextStatus !== SampleStatus.DECOMMISSIONED;
    if (isLeavingDecommissioned) {
      throw new ConflictException('Una muestra dada de baja no puede cambiar de estado');
    }
  }
}
