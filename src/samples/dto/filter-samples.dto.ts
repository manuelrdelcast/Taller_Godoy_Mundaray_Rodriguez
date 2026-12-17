import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';
import { DetectedProperty } from '../enums/detected-property.enum';
import { ExplorationSector } from '../enums/exploration-sector.enum';
import { SampleStatus } from '../enums/sample-status.enum';

/**
 * Criterios opcionales para filtrar el listado de muestras.
 * Todos los criterios enviados se combinan con un AND lógico.
 */
export class FilterSamplesDto {
  /** Filtra por estado actual. */
  @ApiPropertyOptional({ enum: SampleStatus })
  @IsOptional()
  @IsEnum(SampleStatus)
  status?: SampleStatus;

  /** Filtra por sector de exploración. */
  @ApiPropertyOptional({ enum: ExplorationSector })
  @IsOptional()
  @IsEnum(ExplorationSector)
  sector?: ExplorationSector;

  /** Devuelve solo las muestras que tengan esta propiedad detectada. */
  @ApiPropertyOptional({ enum: DetectedProperty })
  @IsOptional()
  @IsEnum(DetectedProperty)
  property?: DetectedProperty;

  /** Texto a buscar en título o descripción (sin distinguir mayúsculas). */
  @ApiPropertyOptional({ maxLength: 100 })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  search?: string;
}
