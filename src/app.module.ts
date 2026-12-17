import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { GraphQLModule } from '@nestjs/graphql';
import type { Request, Response } from 'express';
import { AopModule } from './common/aop/aop.module';
import { SamplesModule } from './samples/samples.module';

/**
 * Módulo raíz de la aplicación.
 * Registra la configuración global (.env), el servidor GraphQL (Apollo, code-first),
 * los aspectos transversales (AOP) y el módulo de negocio de muestras.
 */
@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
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
