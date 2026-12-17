import { registerEnumType } from '@nestjs/graphql';
import { DetectedProperty } from './detected-property.enum';
import { ExplorationSector, SECTOR_LABELS } from './exploration-sector.enum';
import { SampleStatus } from './sample-status.enum';

/**
 * Registra los enums del dominio en el esquema GraphQL (enfoque code-first).
 * Basta con importar este archivo una vez para que los tipos queden disponibles.
 */
registerEnumType(SampleStatus, {
  name: 'SampleStatus',
  description: 'Estado del ciclo de vida de una muestra',
});

registerEnumType(DetectedProperty, {
  name: 'DetectedProperty',
  description: 'Propiedad detectada por los sensores',
});

registerEnumType(ExplorationSector, {
  name: 'ExplorationSector',
  description: 'Sector o bioma de exploración',
  valuesMap: {
    CRATER_NORTE: { description: SECTOR_LABELS.CRATER_NORTE },
    SUBSUELO_ALPHA: { description: SECTOR_LABELS.SUBSUELO_ALPHA },
    ZONA_ABISAL: { description: SECTOR_LABELS.ZONA_ABISAL },
  },
});
