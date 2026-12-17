import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayUnique,
  IsArray,
  IsDate,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { DetectedProperty } from '../enums/detected-property.enum';
import { ExplorationSector } from '../enums/exploration-sector.enum';
import { SampleStatus } from '../enums/sample-status.enum';

/**
 * Datos necesarios para registrar una nueva muestra.
 * Las reglas de validación se aplican automáticamente mediante `ValidationPipe`.
 */
export class CreateSampleDto {
  /** Título corto de la muestra (máx. 120 caracteres). */
  @ApiProperty({ example: 'Fragmento de basalto vítreo', maxLength: 120 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  title: string;

  /** Descripción detallada del hallazgo (máx. 2000 caracteres). */
  @ApiProperty({ example: 'Roca oscura con inclusiones cristalinas.', maxLength: 2000 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(2000)
  description: string;

  /** Estado inicial. Si se omite, la muestra entra en `QUARANTINED`. */
  @ApiPropertyOptional({ enum: SampleStatus, default: SampleStatus.QUARANTINED })
  @IsOptional()
  @IsEnum(SampleStatus)
  status?: SampleStatus;

  /** Propiedades detectadas, sin repetir. */
  @ApiPropertyOptional({ enum: DetectedProperty, isArray: true, default: [] })
  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @IsEnum(DetectedProperty, { each: true })
  properties?: DetectedProperty[];

  /** Fecha de recolección en formato ISO 8601. No puede ser futura. */
  @ApiProperty({ type: String, format: 'date-time', example: '2026-12-01T14:30:00.000Z' })
  @Type(() => Date)
  @IsDate()
  collectedAt: Date;

  /** Sector o bioma donde se recolectó la muestra. */
  @ApiProperty({ enum: ExplorationSector, example: ExplorationSector.CRATER_NORTE })
  @IsEnum(ExplorationSector)
  sector: ExplorationSector;
}
