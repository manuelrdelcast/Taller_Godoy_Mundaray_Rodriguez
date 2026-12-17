import { Sample } from '../entities/sample.entity';
import { DetectedProperty } from '../enums/detected-property.enum';
import { ExplorationSector } from '../enums/exploration-sector.enum';
import { SampleStatus } from '../enums/sample-status.enum';

/**
 * Muestras de ejemplo con las que arranca el repositorio en memoria.
 */
export const SEED_SAMPLES: readonly Sample[] = [
  {
    id: '3f6b2c1a-1d4e-4b7a-9c2f-0a1b2c3d4e01',
    title: 'Fragmento de basalto vítreo',
    description: 'Roca volcánica oscura con inclusiones cristalinas, hallada en el borde del cráter.',
    status: SampleStatus.CATALOGED,
    properties: [DetectedProperty.CRYSTALLINE],
    collectedAt: new Date('2026-11-02T09:15:00.000Z'),
    sector: ExplorationSector.CRATER_NORTE,
    createdAt: new Date('2026-11-02T12:00:00.000Z'),
    updatedAt: new Date('2026-11-05T08:30:00.000Z'),
  },
  {
    id: '3f6b2c1a-1d4e-4b7a-9c2f-0a1b2c3d4e02',
    title: 'Colonia de biopelícula luminiscente',
    description: 'Película orgánica que emite luz tenue al contacto con oxígeno. Posible forma de vida.',
    status: SampleStatus.QUARANTINED,
    properties: [DetectedProperty.ORGANIC, DetectedProperty.VOLATILE],
    collectedAt: new Date('2026-11-20T22:40:00.000Z'),
    sector: ExplorationSector.ZONA_ABISAL,
    createdAt: new Date('2026-11-21T01:10:00.000Z'),
    updatedAt: new Date('2026-11-21T01:10:00.000Z'),
  },
  {
    id: '3f6b2c1a-1d4e-4b7a-9c2f-0a1b2c3d4e03',
    title: 'Núcleo de mineral uranífero',
    description: 'Testigo de perforación con lecturas de radiación gamma por encima del umbral seguro.',
    status: SampleStatus.SCANNING,
    properties: [DetectedProperty.RADIOACTIVE, DetectedProperty.CRYSTALLINE],
    collectedAt: new Date('2026-12-03T15:05:00.000Z'),
    sector: ExplorationSector.SUBSUELO_ALPHA,
    createdAt: new Date('2026-12-03T18:00:00.000Z'),
    updatedAt: new Date('2026-12-04T10:20:00.000Z'),
  },
];
