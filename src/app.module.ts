import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { GraphQLModule } from '@nestjs/graphql';
import { ServeStaticModule } from '@nestjs/serve-static';
import type { Request, Response } from 'express';
import { join } from 'node:path';
import { AopModule } from './common/aop/aop.module';
import { SamplesModule } from './samples/samples.module';

/**
 * Módulo raíz de la aplicación.
 * Registra la configuración global (.env), la interfaz web estática (`/public`),
 * el servidor GraphQL (Apollo, code-first), los aspectos transversales (AOP)
 * y el módulo de negocio de muestras.
 */
@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ServeStaticModule.forRoot({
      rootPath: join(__dirname, '..', 'public'),
      exclude: ['/api/{*path}', '/graphql'],
    }),
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: true,
      sortSchema: true,
      playground: false,
      graphiql: true,
      includeStacktraceInErrorResponses: false,
      context: ({ req, res }: { req: Request; res: Response }) => ({ req, res }),
    }),
    AopModule,
    SamplesModule,
  ],
})
export class AppModule {}
