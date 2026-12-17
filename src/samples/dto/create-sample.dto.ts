import { Field, GraphQLISODateTime, InputType } from '@nestjs/graphql';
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
import '../enums/register-graphql-enums';

/**
 * Datos necesarios para registrar una nueva muestra.
 *
 * Se usa como cuerpo de `POST /api/samples` y como input `CreateSampleInput`
 * de la mutación GraphQL `createSample`. Las reglas de validación se aplican
 * automáticamente mediante `ValidationPipe` en ambas APIs.
 */
@InputType('CreateSampleInput')
export class CreateSampleDto {
  /** Título corto de la muestra (máx. 120 caracteres). */
  @ApiProperty({ example: 'Fragmento de basalto vítreo', maxLength: 120 })
  @Field()
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  title: string;

  /** Descripción detallada del hallazgo (máx. 2000 caracteres). */
  @ApiProperty({ example: 'Roca oscura con inclusiones cristalinas.', maxLength: 2000 })
  @Field()
  @IsString()
  @IsNotEmpty()
  @MaxLength(2000)
  description: string;

  /** Estado inicial. Si se omite, la muestra entra en `QUARANTINED`. */
  @ApiPropertyOptional({ enum: SampleStatus, default: SampleStatus.QUARANTINED })
  @Field(() => SampleStatus, { nullable: true })
  @IsOptional()
  @IsEnum(SampleStatus)
  status?: SampleStatus;

  /** Propiedades detectadas, sin repetir. */
  @ApiPropertyOptional({ enum: DetectedProperty, isArray: true, default: [] })
  @Field(() => [DetectedProperty], { nullable: true })
  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @IsEnum(DetectedProperty, { each: true })
  properties?: DetectedProperty[];

  /** Fecha de recolección en formato ISO 8601. No puede ser futura. */
  @ApiProperty({ type: String, format: 'date-time', example: '2026-12-01T14:30:00.000Z' })
  @Field(() => GraphQLISODateTime)
  @Type(() => Date)
  @IsDate()
  collectedAt: Date;

  /** Sector o bioma donde se recolectó la muestra. */
  @ApiProperty({ enum: ExplorationSector, example: ExplorationSector.CRATER_NORTE })
  @Field(() => ExplorationSector)
  @IsEnum(ExplorationSector)
  sector: ExplorationSector;
}
