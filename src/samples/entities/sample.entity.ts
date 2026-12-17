import { Field, GraphQLISODateTime, ID, ObjectType } from '@nestjs/graphql';
import { ApiProperty } from '@nestjs/swagger';
import { DetectedProperty } from '../enums/detected-property.enum';
import { ExplorationSector } from '../enums/exploration-sector.enum';
import { SampleStatus } from '../enums/sample-status.enum';
import '../enums/register-graphql-enums';

/**
 * Muestra geológica o anomalía biológica catalogada por la base de exploración.
 *
 * La misma clase describe la respuesta REST (decoradores de Swagger)
 * y el tipo `Sample` del esquema GraphQL (decoradores de `@nestjs/graphql`).
 */
@ObjectType({ description: 'Muestra geológica o anomalía biológica' })
export class Sample {
  /** Identificador único (UUID v4). */
  @ApiProperty({ format: 'uuid', example: '6f1c1d0e-8a4b-4c1e-9f3a-2b7d5e9a1c11' })
  @Field(() => ID)
  id: string;

  /** Título corto que identifica la muestra. */
  @ApiProperty({ example: 'Fragmento de basalto vítreo' })
  @Field()
  title: string;

  /** Descripción detallada del hallazgo. */
  @ApiProperty({ example: 'Roca oscura con inclusiones cristalinas halladas en el borde del cráter.' })
  @Field()
  description: string;

  /** Estado actual dentro del ciclo de vida de la muestra. */
  @ApiProperty({ enum: SampleStatus, example: SampleStatus.QUARANTINED })
  @Field(() => SampleStatus)
  status: SampleStatus;

  /** Propiedades detectadas por los sensores (puede estar vacía). */
  @ApiProperty({ enum: DetectedProperty, isArray: true, example: [DetectedProperty.CRYSTALLINE] })
  @Field(() => [DetectedProperty])
  properties: DetectedProperty[];

  /** Fecha en que la muestra fue recolectada en campo. */
  @ApiProperty({ type: String, format: 'date-time' })
  @Field(() => GraphQLISODateTime)
  collectedAt: Date;

  /** Sector o bioma de exploración donde se recolectó. */
  @ApiProperty({ enum: ExplorationSector, example: ExplorationSector.CRATER_NORTE })
  @Field(() => ExplorationSector)
  sector: ExplorationSector;

  /** Fecha de creación del registro en el sistema. */
  @ApiProperty({ type: String, format: 'date-time' })
  @Field(() => GraphQLISODateTime)
  createdAt: Date;

  /** Fecha de la última modificación del registro. */
  @ApiProperty({ type: String, format: 'date-time' })
  @Field(() => GraphQLISODateTime)
  updatedAt: Date;
}
