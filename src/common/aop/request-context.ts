import { randomUUID } from 'node:crypto';
import { ArgumentsHost, ExecutionContext } from '@nestjs/common';
import { GqlContextType, GqlExecutionContext } from '@nestjs/graphql';
import type { Request, Response } from 'express';
import type { GraphQLResolveInfo } from 'graphql';

/** Cabecera HTTP usada para correlacionar los logs de una misma petición. */
export const REQUEST_ID_HEADER = 'x-request-id';

/** Datos comunes de una petición, sin importar si llegó por REST o GraphQL. */
export interface RequestDescription {
  /** `rest` o `graphql`. */
  api: 'rest' | 'graphql';
  /** Identificador de correlación de la petición. */
  requestId: string;
  /** Descripción corta: `GET /api/samples` o `Mutation.createSample`. */
  operation: string;
  /** IP del cliente. */
  ip?: string;
  /** Objeto Request de Express (presente en ambas APIs). */
  request?: Request;
  /** Objeto Response de Express (presente en ambas APIs). */
  response?: Response;
}

/**
 * Asigna (o reutiliza) el id de correlación de la petición y lo devuelve en la respuesta.
 * @param request Petición de Express.
 * @param response Respuesta de Express.
 * @returns El id de correlación.
 */
function ensureRequestId(request?: Request, response?: Response): string {
  if (!request) {
    return randomUUID();
  }
  const existing = request.headers[REQUEST_ID_HEADER];
  const requestId = typeof existing === 'string' && existing ? existing : randomUUID();
  request.headers[REQUEST_ID_HEADER] = requestId;
  if (response && !response.headersSent) {
    response.setHeader(REQUEST_ID_HEADER, requestId);
  }
  return requestId;
}

/**
 * Normaliza el contexto de ejecución de NestJS para REST y GraphQL,
 * de modo que interceptores y filtros puedan tratarlos de la misma forma.
 *
 * @param host Contexto de ejecución o de argumentos recibido por el aspecto.
 * @returns Descripción uniforme de la petición.
 */
export function describeRequest(host: ExecutionContext | ArgumentsHost): RequestDescription {
  if (host.getType<GqlContextType>() === 'graphql') {
    const gqlContext = GqlExecutionContext.create(host as ExecutionContext);
    const info = gqlContext.getInfo<GraphQLResolveInfo>();
    const { req: request, res: response } = gqlContext.getContext<{
      req?: Request;
      res?: Response;
    }>();
    return {
      api: 'graphql',
      requestId: ensureRequestId(request, response),
      operation: `${info.parentType.name}.${info.fieldName}`,
      ip: request?.ip,
      request,
      response,
    };
  }

  const http = host.switchToHttp();
  const request = http.getRequest<Request>();
  const response = http.getResponse<Response>();
  return {
    api: 'rest',
    requestId: ensureRequestId(request, response),
    operation: `${request.method} ${request.originalUrl}`,
    ip: request.ip,
    request,
    response,
  };
}
