import { ApiProperty } from '@nestjs/swagger';
import { DetectedProperty } from '../enums/detected-property.enum';
import { ExplorationSector } from '../enums/exploration-sector.enum';
import { SampleStatus } from '../enums/sample-status.enum';

/**
 * Muestra geológica o anomalía biológica catalogada por la base de exploración.
 */
export class Sample {
  /** Identificador único (UUID v4). */
  @ApiProperty({ format: 'uuid', example: '6f1c1d0e-8a4b-4c1e-9f3a-2b7d5e9a1c11' })
  id: string;

  /** Título corto que identifica la muestra. */
  @ApiProperty({ example: 'Fragmento de basalto vítreo' })
  title: string;

  /** Descripción detallada del hallazgo. */
  @ApiProperty({ example: 'Roca oscura con inclusiones cristalinas halladas en el borde del cráter.' })
  description: string;

  /** Estado actual dentro del ciclo de vida de la muestra. */
  @ApiProperty({ enum: SampleStatus, example: SampleStatus.QUARANTINED })
  status: SampleStatus;

  /** Propiedades detectadas por los sensores (puede estar vacía). */
  @ApiProperty({ enum: DetectedProperty, isArray: true, example: [DetectedProperty.CRYSTALLINE] })
  properties: DetectedProperty[];

  /** Fecha en que la muestra fue recolectada en campo. */
  @ApiProperty({ type: String, format: 'date-time' })
  collectedAt: Date;

  /** Sector o bioma de exploración donde se recolectó. */
  @ApiProperty({ enum: ExplorationSector, example: ExplorationSector.CRATER_NORTE })
  sector: ExplorationSector;

  /** Fecha de creación del registro en el sistema. */
  @ApiProperty({ type: String, format: 'date-time' })
  createdAt: Date;

  /** Fecha de la última modificación del registro. */
  @ApiProperty({ type: String, format: 'date-time' })
  updatedAt: Date;
}
