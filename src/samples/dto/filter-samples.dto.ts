import { Field, InputType } from '@nestjs/graphql';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';
import { DetectedProperty } from '../enums/detected-property.enum';
import { ExplorationSector } from '../enums/exploration-sector.enum';
import { SampleStatus } from '../enums/sample-status.enum';
import '../enums/register-graphql-enums';

/**
 * Criterios opcionales para filtrar el listado de muestras.
 * Todos los criterios enviados se combinan con un AND lógico.
 *
 * Se recibe como query string en `GET /api/samples` y como argumento
 * `filter` (`SampleFilterInput`) en la consulta GraphQL `samples`.
 */
@InputType('SampleFilterInput')
export class FilterSamplesDto {
  /** Filtra por estado actual. */
  @ApiPropertyOptional({ enum: SampleStatus })
  @Field(() => SampleStatus, { nullable: true })
  @IsOptional()
  @IsEnum(SampleStatus)
  status?: SampleStatus;

  /** Filtra por sector de exploración. */
  @ApiPropertyOptional({ enum: ExplorationSector })
  @Field(() => ExplorationSector, { nullable: true })
  @IsOptional()
  @IsEnum(ExplorationSector)
  sector?: ExplorationSector;

  /** Devuelve solo las muestras que tengan esta propiedad detectada. */
  @ApiPropertyOptional({ enum: DetectedProperty })
  @Field(() => DetectedProperty, { nullable: true })
  @IsOptional()
  @IsEnum(DetectedProperty)
  property?: DetectedProperty;

  /** Texto a buscar en título o descripción (sin distinguir mayúsculas). */
  @ApiPropertyOptional({ maxLength: 100 })
  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  search?: string;
}
