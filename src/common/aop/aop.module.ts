import { Module } from '@nestjs/common';
import { APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core';
import { AllExceptionsFilter } from './filters/all-exceptions.filter';
import { AuditInterceptor } from './interceptors/audit.interceptor';
import { LoggingInterceptor } from './interceptors/logging.interceptor';

/**
 * Módulo de aspectos transversales (AOP).
 *
 * Registra de forma global, para REST y GraphQL:
 * 1. {@link LoggingInterceptor}: log de cada petición y su duración.
 * 2. {@link AuditInterceptor}: auditoría de operaciones marcadas con `@Audit`.
 * 3. {@link AllExceptionsFilter}: registro y formato uniforme de errores.
 *
 * Los interceptores se ejecutan en el orden en que se declaran.
 */
@Module({
  providers: [
    { provide: APP_INTERCEPTOR, useClass: LoggingInterceptor },
    { provide: APP_INTERCEPTOR, useClass: AuditInterceptor },
    { provide: APP_FILTER, useClass: AllExceptionsFilter },
  ],
})
export class AopModule {}
