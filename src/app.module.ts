import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { GraphQLModule } from '@nestjs/graphql';
import { SamplesModule } from './samples/samples.module';

/**
 * Módulo raíz de la aplicación.
 * Registra la configuración global (.env), el servidor GraphQL (Apollo, code-first)
 * y el módulo de negocio de muestras.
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
    }),
    SamplesModule,
  ],
})
export class AppModule {}
