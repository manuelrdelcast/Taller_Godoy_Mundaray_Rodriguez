import { Logger } from '@nestjs/common';
import { describeValue } from '../../utils/describe-value';

/**
 * Decorador de método (aspecto *around*) que registra automáticamente
 * la ejecución del método decorado:
 *
 * - **Antes**: nombre del método y argumentos recibidos.
 * - **Después**: duración y resumen del valor devuelto.
 * - **En error**: duración y mensaje de la excepción (que se vuelve a lanzar).
 *
 * Funciona con métodos síncronos y asíncronos. La lógica de negocio queda
 * libre de código de logging: esa preocupación transversal vive aquí.
 *
 * @example
 * ```ts
 * class SamplesService {
 *   @LogExecution()
 *   async findOne(id: string) { ... }
 * }
 * ```
 *
 * @returns El decorador de método.
 */
export function LogExecution(): MethodDecorator {
  return (target, propertyKey, descriptor: PropertyDescriptor) => {
    const original = descriptor.value as (...args: unknown[]) => unknown;
    const className = target.constructor.name;
    const methodName = String(propertyKey);
    const logger = new Logger(className);

    descriptor.value = function (this: unknown, ...args: unknown[]): unknown {
      const startedAt = performance.now();
      const elapsed = (): string => `${(performance.now() - startedAt).toFixed(1)}ms`;
      const onSuccess = <T>(result: T): T => {
        logger.debug(`← ${methodName} completado en ${elapsed()} → ${describeValue(result)}`);
        return result;
      };
      const onError = (error: unknown): never => {
        const message = error instanceof Error ? error.message : String(error);
        logger.warn(`✗ ${methodName} falló en ${elapsed()}: ${message}`);
        throw error;
      };

      logger.debug(`→ ${methodName}(${args.map(describeValue).join(', ')})`);
      try {
        const result = original.apply(this, args);
        return result instanceof Promise ? result.then(onSuccess, onError) : onSuccess(result);
      } catch (error) {
        return onError(error);
      }
    };

    copyMetadata(original, descriptor.value as object);
    return descriptor;
  };
}

/**
 * Copia los metadatos de `reflect-metadata` del método original al envoltorio,
 * para no romper otros decoradores que dependan de ellos.
 * @param source Función original.
 * @param target Función envoltorio.
 */
function copyMetadata(source: object, target: object): void {
  for (const key of Reflect.getMetadataKeys(source)) {
    Reflect.defineMetadata(key, Reflect.getMetadata(key, source), target);
  }
}
