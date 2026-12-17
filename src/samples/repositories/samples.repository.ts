import { Sample } from '../entities/sample.entity';

/**
 * Contrato de persistencia de muestras.
 *
 * El servicio depende de esta abstracción y no de una implementación concreta
 * (principio de inversión de dependencias), lo que permite cambiar el almacenamiento
 * en memoria por una base de datos sin tocar la lógica de negocio.
 */
export abstract class SamplesRepository {
  /**
   * Obtiene todas las muestras almacenadas.
   * @returns Copia de la lista de muestras.
   */
  abstract findAll(): Promise<Sample[]>;

  /**
   * Busca una muestra por su identificador.
   * @param id Identificador único de la muestra.
   * @returns La muestra encontrada o `undefined` si no existe.
   */
  abstract findById(id: string): Promise<Sample | undefined>;

  /**
   * Inserta o reemplaza una muestra.
   * @param sample Muestra a guardar.
   * @returns La muestra guardada.
   */
  abstract save(sample: Sample): Promise<Sample>;

  /**
   * Elimina una muestra.
   * @param id Identificador de la muestra a eliminar.
   * @returns `true` si se eliminó, `false` si no existía.
   */
  abstract delete(id: string): Promise<boolean>;
}
