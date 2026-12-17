/**
 * Estado del ciclo de vida de una muestra dentro de la base científica.
 *
 * - `QUARANTINED`: recién recolectada, aislada hasta descartar riesgos.
 * - `SCANNING`: en proceso de análisis por los instrumentos del laboratorio.
 * - `CATALOGED`: análisis completo y registrada en el catálogo oficial.
 * - `DECOMMISSIONED`: retirada de servicio; es un estado final.
 */
export enum SampleStatus {
  QUARANTINED = 'QUARANTINED',
  SCANNING = 'SCANNING',
  CATALOGED = 'CATALOGED',
  DECOMMISSIONED = 'DECOMMISSIONED',
}
