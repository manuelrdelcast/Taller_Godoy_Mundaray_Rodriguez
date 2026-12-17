import { SetMetadata } from '@nestjs/common';

/** Clave de metadatos donde se guarda la configuración de auditoría. */
export const AUDIT_METADATA_KEY = 'aop:audit';

/** Tipos de operación de escritura que se auditan. */
export enum AuditAction {
  CREATE = 'CREATE',
  UPDATE = 'UPDATE',
  DELETE = 'DELETE',
}

/** Configuración de auditoría asociada a un handler. */
export interface AuditMetadata {
  /** Operación realizada. */
  action: AuditAction;
  /** Nombre del recurso afectado (p. ej. `Sample`). */
  resource: string;
}

/**
 * Marca un handler REST o un resolver GraphQL como operación auditable.
 *
 * El decorador solo declara *qué* auditar (punto de corte / pointcut);
 * el `AuditInterceptor` aplica el *cómo* (advice) cuando la operación termina con éxito,
 * escribiendo una entrada en `logs/audit.log`.
 *
 * @example
 * ```ts
 * @Post()
 * @Audit(AuditAction.CREATE, 'Sample')
 * create(@Body() dto: CreateSampleDto) { ... }
 * ```
 *
 * @param action Operación que realiza el handler.
 * @param resource Recurso afectado.
 * @returns Decorador que adjunta los metadatos de auditoría.
 */
export const Audit = (action: AuditAction, resource: string): MethodDecorator =>
  SetMetadata<string, AuditMetadata>(AUDIT_METADATA_KEY, { action, resource });
