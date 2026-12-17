import {
  CallHandler,
  ExecutionContext,
  HttpException,
  HttpStatus,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common';
import { Observable, tap } from 'rxjs';
import { describeRequest } from '../request-context';

/** Duración (ms) a partir de la cual una petición se considera lenta. */
const SLOW_REQUEST_THRESHOLD_MS = 500;

/**
 * Aspecto global de logging de peticiones, aplicado a REST y GraphQL.
 *
 * Registra cada petición entrante y su resultado (código de estado y duración)
 * sin que los controladores ni los resolvers tengan que escribir una sola línea de log.
 * Además asigna un `x-request-id` para correlacionar todos los logs de una petición
 * y avisa con nivel `warn` cuando una petición supera {@link SLOW_REQUEST_THRESHOLD_MS}.
 */
@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger('HTTP');

  /**
   * Envuelve la ejecución del handler.
   * @param context Contexto de ejecución (REST o GraphQL).
   * @param next Siguiente manejador de la cadena.
   * @returns El flujo de respuesta original, sin modificar.
   */
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const { api, requestId, operation, ip } = describeRequest(context);
    const startedAt = Date.now();
    const prefix = `[${requestId}] ${api.toUpperCase()} ${operation}`;

    this.logger.log(`→ ${prefix} desde ${ip ?? 'desconocido'}`);

    return next.handle().pipe(
      tap({
        next: () => {
          const duration = Date.now() - startedAt;
          const status =
            api === 'rest' ? context.switchToHttp().getResponse<{ statusCode: number }>().statusCode : 'OK';
          const message = `← ${prefix} ${status} en ${duration}ms`;
          if (duration > SLOW_REQUEST_THRESHOLD_MS) {
            this.logger.warn(`${message} (petición lenta)`);
          } else {
            this.logger.log(message);
          }
        },
        error: (error: unknown) => {
          const status =
            error instanceof HttpException ? error.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;
          this.logger.warn(`← ${prefix} ${status} en ${Date.now() - startedAt}ms`);
        },
      }),
    );
  }
}
