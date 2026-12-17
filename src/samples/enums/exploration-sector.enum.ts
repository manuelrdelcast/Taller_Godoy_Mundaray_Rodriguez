/**
 * Sector o bioma del planeta donde fue recolectada la muestra.
 *
 * - `CRATER_NORTE`: Cráter Norte.
 * - `SUBSUELO_ALPHA`: Subsuelo Alpha.
 * - `ZONA_ABISAL`: Zona Abisal.
 */
export enum ExplorationSector {
  CRATER_NORTE = 'CRATER_NORTE',
  SUBSUELO_ALPHA = 'SUBSUELO_ALPHA',
  ZONA_ABISAL = 'ZONA_ABISAL',
}

/** Nombre legible de cada sector, usado en documentación e interfaz. */
export const SECTOR_LABELS: Readonly<Record<ExplorationSector, string>> = {
  [ExplorationSector.CRATER_NORTE]: 'Cráter Norte',
  [ExplorationSector.SUBSUELO_ALPHA]: 'Subsuelo Alpha',
  [ExplorationSector.ZONA_ABISAL]: 'Zona Abisal',
};
