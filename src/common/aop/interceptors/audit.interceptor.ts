import { CallHandler, ExecutionContext, Injectable, Logger, NestInterceptor } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable, tap } from 'rxjs';
import { AUDIT_LOG_CONTEXT } from '../../logger/winston.config';
import { AUDIT_METADATA_KEY, AuditMetadata } from '../decorators/audit.decorator';
import { describeRequest } from '../request-context';

/**
 * Aspecto de auditoría.
 *
 * Solo actúa sobre los handlers marcados con `@Audit(...)`. Cuando la operación
 * termina con éxito, escribe una entrada estructurada con la acción, el recurso,
 * el id afectado, la API usada y la IP de origen. Las entradas se escriben con el
 * contexto `Audit`, por lo que Winston las separa en `logs/audit.log`.
 */
@Injectable()
export class AuditInterceptor implements NestInterceptor {
  private readonly logger = new Logger(AUDIT_LOG_CONTEXT);

  /**
   * @param reflector Utilidad de NestJS para leer los metadatos de `@Audit`.
   */
  constructor(private readonly reflector: Reflector) {}

  /**
   * Registra la auditoría tras una ejecución exitosa del handler.
   * @param context Contexto de ejecución (REST o GraphQL).
   * @param next Siguiente manejador de la cadena.
   * @returns El flujo de respuesta original, sin modificar.
   */
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const audit = this.reflector.get<AuditMetadata | undefined>(
      AUDIT_METADATA_KEY,
      context.getHandler(),
    );
    if (!audit) {
      return next.handle();
    }

    const { api, requestId, operation, ip } = describeRequest(context);
    return next.handle().pipe(
      tap((result) => {
        const resourceId = (result as { id?: string } | undefined)?.id ?? 'desconocido';
        this.logger.log(
          `${audit.action} ${audit.resource} id=${resourceId} vía ${api.toUpperCase()} ` +
            `(${operation}) ip=${ip ?? 'desconocida'} requestId=${requestId}`,
        );
      }),
    );
  }
}
