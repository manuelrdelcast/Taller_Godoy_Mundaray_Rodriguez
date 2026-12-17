import { join } from 'node:path';
import { LoggerService } from '@nestjs/common';
import { WinstonModule, utilities as nestWinstonUtilities } from 'nest-winston';
import * as winston from 'winston';

/** Contexto de log reservado para la bitácora de auditoría. */
export const AUDIT_LOG_CONTEXT = 'Audit';

/** Opciones para construir el logger de la aplicación. */
export interface AppLoggerOptions {
  /** Nivel mínimo a registrar (`error`, `warn`, `info`, `verbose`, `debug`). */
  level: string;
  /** Carpeta donde se escriben los archivos de log. */
  directory: string;
}

/**
 * Formato que deja pasar solo las entradas de auditoría.
 * Se usa para separar `audit.log` del resto de logs.
 */
const onlyAuditEntries = winston.format((info) =>
  info.context === AUDIT_LOG_CONTEXT ? info : false,
);

/**
 * Crea el logger de la aplicación basado en Winston.
 *
 * Destinos:
 * - Consola: formato legible y coloreado al estilo de NestJS.
 * - `app.log`: todos los eventos en JSON (un objeto por línea).
 * - `error.log`: solo errores, con su stack trace.
 * - `audit.log`: solo las operaciones de escritura auditadas.
 *
 * @param options Nivel mínimo y carpeta de salida.
 * @returns Un `LoggerService` compatible con NestJS.
 */
export function createAppLogger({ level, directory }: AppLoggerOptions): LoggerService {
  const fileFormat = winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json(),
  );

  return WinstonModule.createLogger({
    level,
    transports: [
      new winston.transports.Console({
        format: winston.format.combine(
          winston.format.timestamp(),
          winston.format.ms(),
          nestWinstonUtilities.format.nestLike('PlanetaryAPI', {
            colors: true,
            prettyPrint: true,
          }),
        ),
      }),
      new winston.transports.File({
        filename: join(directory, 'app.log'),
        format: fileFormat,
      }),
      new winston.transports.File({
        filename: join(directory, 'error.log'),
        level: 'error',
        format: fileFormat,
      }),
      new winston.transports.File({
        filename: join(directory, 'audit.log'),
        format: winston.format.combine(onlyAuditEntries(), fileFormat),
      }),
    ],
  });
}
