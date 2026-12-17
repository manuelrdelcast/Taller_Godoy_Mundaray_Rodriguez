import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Audit, AuditAction } from '../common/aop/decorators/audit.decorator';
import { CreateSampleDto } from './dto/create-sample.dto';
import { FilterSamplesDto } from './dto/filter-samples.dto';
import { UpdateSampleDto } from './dto/update-sample.dto';
import { Sample } from './entities/sample.entity';
import { SamplesService } from './samples.service';

/**
 * API REST de muestras, expuesta bajo `/api/samples`.
 * Delega toda la lógica en {@link SamplesService}.
 */
@ApiTags('samples')
@Controller('samples')
export class SamplesController {
  /**
   * @param samplesService Servicio con la lógica de negocio de muestras.
   */
  constructor(private readonly samplesService: SamplesService) {}

  /**
   * `GET /api/samples` — lista las muestras, con filtros opcionales por query string.
   * @param filters Filtros de estado, sector, propiedad y texto.
   * @returns Muestras que cumplen los filtros.
   */
  @Get()
  @ApiOkResponse({ type: Sample, isArray: true })
  findAll(@Query() filters: FilterSamplesDto): Promise<Sample[]> {
    return this.samplesService.findAll(filters);
  }

  /**
   * `GET /api/samples/:id` — obtiene una muestra.
   * @param id UUID de la muestra.
   * @returns La muestra solicitada.
   */
  @Get(':id')
  @ApiOkResponse({ type: Sample })
  @ApiNotFoundResponse({ description: 'La muestra no existe' })
  findOne(@Param('id', ParseUUIDPipe) id: string): Promise<Sample> {
    return this.samplesService.findOne(id);
  }

  /**
   * `POST /api/samples` — registra una nueva muestra.
   * @param dto Datos de la muestra.
   * @returns La muestra creada.
   */
  @Post()
  @ApiCreatedResponse({ type: Sample })
  @ApiBadRequestResponse({ description: 'Datos inválidos' })
  @Audit(AuditAction.CREATE, 'Sample')
  create(@Body() dto: CreateSampleDto): Promise<Sample> {
    return this.samplesService.create(dto);
  }

  /**
   * `PATCH /api/samples/:id` — edita parcialmente una muestra.
   * @param id UUID de la muestra.
   * @param dto Campos a modificar.
   * @returns La muestra actualizada.
   */
  @Patch(':id')
  @ApiOkResponse({ type: Sample })
  @ApiNotFoundResponse({ description: 'La muestra no existe' })
  @ApiConflictResponse({ description: 'Transición de estado no permitida' })
  @Audit(AuditAction.UPDATE, 'Sample')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateSampleDto,
  ): Promise<Sample> {
    return this.samplesService.update(id, dto);
  }

  /**
   * `DELETE /api/samples/:id` — elimina una muestra.
   * @param id UUID de la muestra.
   * @returns La muestra eliminada.
   */
  @Delete(':id')
  @ApiOkResponse({ type: Sample, description: 'Muestra eliminada' })
  @Audit(AuditAction.DELETE, 'Sample')
  @ApiNotFoundResponse({ description: 'La muestra no existe' })
  remove(@Param('id', ParseUUIDPipe) id: string): Promise<Sample> {
    return this.samplesService.remove(id);
  }
}
