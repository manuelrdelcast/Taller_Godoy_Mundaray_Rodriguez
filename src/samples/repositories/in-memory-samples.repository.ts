import { Injectable } from '@nestjs/common';
import { Sample } from '../entities/sample.entity';
import { SEED_SAMPLES } from '../data/seed-samples';
import { SamplesRepository } from './samples.repository';

/**
 * Crea una copia de la muestra para que nadie fuera del repositorio
 * pueda mutar el estado almacenado.
 * @param sample Muestra original.
 * @returns Copia independiente de la muestra.
 */
function cloneSample(sample: Sample): Sample {
  return { ...sample, properties: [...sample.properties] };
}

/**
 * Implementación de {@link SamplesRepository} que guarda las muestras en memoria.
 * Los datos se reinician cada vez que arranca el servidor y se precargan con
 * {@link SEED_SAMPLES} para facilitar las pruebas.
 */
@Injectable()
export class InMemorySamplesRepository extends SamplesRepository {
  private readonly samples = new Map<string, Sample>(
    SEED_SAMPLES.map((sample) => [sample.id, cloneSample(sample)]),
  );

  /** @inheritdoc */
  async findAll(): Promise<Sample[]> {
    return [...this.samples.values()].map(cloneSample);
  }

  /** @inheritdoc */
  async findById(id: string): Promise<Sample | undefined> {
    const sample = this.samples.get(id);
    return sample ? cloneSample(sample) : undefined;
  }

  /** @inheritdoc */
  async save(sample: Sample): Promise<Sample> {
    this.samples.set(sample.id, cloneSample(sample));
    return cloneSample(sample);
  }

  /** @inheritdoc */
  async delete(id: string): Promise<boolean> {
    return this.samples.delete(id);
  }
}
