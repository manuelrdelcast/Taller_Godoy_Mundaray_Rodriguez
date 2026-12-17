/**
 * Propiedades físico-químicas o biológicas que los sensores pueden detectar en una muestra.
 * Una misma muestra puede presentar varias propiedades a la vez.
 */
export enum DetectedProperty {
  RADIOACTIVE = 'RADIOACTIVE',
  ORGANIC = 'ORGANIC',
  CRYSTALLINE = 'CRYSTALLINE',
  VOLATILE = 'VOLATILE',
}
