import { Field, GraphQLISODateTime, InputType } from '@nestjs/graphql';
import { ApiPropertyOptional } from '@nestjs/swagger';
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
 * Datos para editar parcialmente una muestra existente.
 * Solo se modifican los campos enviados; el resto conserva su valor.
 *
 * Se usa en `PATCH /api/samples/:id` y como input `UpdateSampleInput`
 * de la mutación GraphQL `updateSample`.
 */
@InputType('UpdateSampleInput')
export class UpdateSampleDto {
  /** Nuevo título. */
  @ApiPropertyOptional({ maxLength: 120 })
  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  title?: string;

  /** Nueva descripción. */
  @ApiPropertyOptional({ maxLength: 2000 })
  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(2000)
  description?: string;

  /** Nuevo estado. Una muestra `DECOMMISSIONED` no puede cambiar de estado. */
  @ApiPropertyOptional({ enum: SampleStatus })
  @Field(() => SampleStatus, { nullable: true })
  @IsOptional()
  @IsEnum(SampleStatus)
  status?: SampleStatus;

  /** Lista completa de propiedades detectadas (reemplaza la anterior). */
  @ApiPropertyOptional({ enum: DetectedProperty, isArray: true })
  @Field(() => [DetectedProperty], { nullable: true })
  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @IsEnum(DetectedProperty, { each: true })
  properties?: DetectedProperty[];

  /** Nueva fecha de recolección (ISO 8601). */
  @ApiPropertyOptional({ type: String, format: 'date-time' })
  @Field(() => GraphQLISODateTime, { nullable: true })
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  collectedAt?: Date;

  /** Nuevo sector de exploración. */
  @ApiPropertyOptional({ enum: ExplorationSector })
  @Field(() => ExplorationSector, { nullable: true })
  @IsOptional()
  @IsEnum(ExplorationSector)
  sector?: ExplorationSector;
}
