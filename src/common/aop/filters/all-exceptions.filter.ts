import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { GraphQLError } from 'graphql';
import { describeRequest } from '../request-context';

/** Cuerpo de error estándar devuelto por la API REST. */
export interface ErrorResponseBody {
  statusCode: number;
  error: string;
  message: string | string[];
  path: string;
  requestId: string;
  timestamp: string;
}

/** Códigos de error de GraphQL según el estado HTTP equivalente. */
const GRAPHQL_ERROR_CODES: Readonly<Record<number, string>> = {
  [HttpStatus.BAD_REQUEST]: 'BAD_REQUEST',
  [HttpStatus.UNAUTHORIZED]: 'UNAUTHENTICATED',
  [HttpStatus.FORBIDDEN]: 'FORBIDDEN',
  [HttpStatus.NOT_FOUND]: 'NOT_FOUND',
  [HttpStatus.CONFLICT]: 'CONFLICT',
};

/**
 * Aspecto global de manejo de errores para REST y GraphQL.
 *
 * Centraliza en un solo lugar:
 * - El registro de cada error: `warn` para errores del cliente (4xx) y
 *   `error` con stack trace para fallos del servidor (5xx).
 * - El formato de la respuesta: JSON uniforme en REST y `GraphQLError`
 *   con un `extensions.code` adecuado en GraphQL.
 * - La ocultación de detalles internos en los errores 500.
 */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger('ExceptionFilter');

  /**
   * Procesa cualquier excepción no controlada.
   * @param exception Excepción lanzada.
   * @param host Contexto de argumentos (REST o GraphQL).
   * @returns En GraphQL, el error a incluir en la respuesta; en REST no devuelve nada.
   */
  catch(exception: unknown, host: ArgumentsHost): GraphQLError | void {
    const { api, requestId, operation, response } = describeRequest(host);
    const status =
      exception instanceof HttpException ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;
    const message = this.extractMessage(exception, status);

    this.log(exception, status, `[${requestId}] ${operation}: ${describeMessage(message)}`);

    if (api === 'graphql') {
      return new GraphQLError(describeMessage(message), {
        extensions: {
          code: GRAPHQL_ERROR_CODES[status] ?? 'INTERNAL_SERVER_ERROR',
          statusCode: status,
          details: Array.isArray(message) ? message : undefined,
          requestId,
        },
      });
    }

    const body: ErrorResponseBody = {
      statusCode: status,
      error: HttpStatus[status] ?? 'ERROR',
      message,
      path: operation,
      requestId,
      timestamp: new Date().toISOString(),
    };
    response?.status(status).json(body);
  }

  /**
   * Obtiene el mensaje que se mostrará al cliente.
   * Los errores 500 nunca exponen detalles internos.
   * @param exception Excepción original.
   * @param status Código de estado HTTP.
   * @returns Mensaje o lista de mensajes (errores de validación).
   */
  private extractMessage(exception: unknown, status: number): string | string[] {
    if (status >= HttpStatus.INTERNAL_SERVER_ERROR || !(exception instanceof HttpException)) {
      return 'Error interno del servidor';
    }
    const response = exception.getResponse();
    if (typeof response === 'string') {
      return response;
    }
    return (response as { message?: string | string[] }).message ?? exception.message;
  }

  /**
   * Registra la excepción con el nivel adecuado a su gravedad.
   * @param exception Excepción original.
   * @param status Código de estado HTTP.
   * @param summary Resumen de la petición y el mensaje.
   */
  private log(exception: unknown, status: number, summary: string): void {
    if (status >= HttpStatus.INTERNAL_SERVER_ERROR) {
      const stack = exception instanceof Error ? exception.stack : String(exception);
      this.logger.error(`${status} ${summary}`, stack);
    } else {
      this.logger.warn(`${status} ${summary}`);
    }
  }
}

/**
 * Une una lista de mensajes de validación en un solo texto.
 * @param message Mensaje o lista de mensajes.
 * @returns Mensaje en una sola línea.
 */
function describeMessage(message: string | string[]): string {
  return Array.isArray(message) ? message.join('; ') : message;
}
