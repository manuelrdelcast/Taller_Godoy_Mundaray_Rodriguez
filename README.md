# Planetary Samples API

Servidor **NestJS** para que una base científica de exploración planetaria catalogue muestras geológicas y anomalías biológicas halladas en distintos sectores de un planeta.

Expone:

- una **API REST** en `/api/samples` (documentada con Swagger en `/api/docs`),
- una **API GraphQL** en `/graphql` (con GraphiQL para probarla desde el navegador),
- una **interfaz web** en `/` que permite usar cualquiera de las dos APIs.

Temas aplicados: **Programación Orientada a Aspectos (AOP)**, **GitFlow** y **Clean Code**.

---

## Índice

1. [Requisitos](#requisitos)
2. [Instalación y ejecución](#instalación-y-ejecución)
3. [Variables de entorno](#variables-de-entorno)
4. [Modelo de datos](#modelo-de-datos)
5. [API REST](#api-rest)
6. [API GraphQL](#api-graphql)
7. [Interfaz web](#interfaz-web)
8. [Programación Orientada a Aspectos](#programación-orientada-a-aspectos)
9. [Logs](#logs)
10. [Estructura del proyecto](#estructura-del-proyecto)
11. [GitFlow](#gitflow)

---

## Requisitos

- Node.js **20 o superior** (probado con Node 24).
- npm 10 o superior.

## Instalación y ejecución

```bash
# 1. Instalar dependencias
npm install

# 2. (Opcional) crear el archivo de entorno a partir del ejemplo
cp .env.example .env

# 3a. Modo desarrollo (recarga automática)
npm run start:dev

# 3b. Modo producción
npm run build
npm run start:prod
```

Al arrancar, la consola muestra las direcciones disponibles:

| Recurso        | URL                                   |
| -------------- | ------------------------------------- |
| Interfaz web   | http://localhost:3000                 |
| API REST       | http://localhost:3000/api/samples     |
| Swagger        | http://localhost:3000/api/docs        |
| GraphQL        | http://localhost:3000/graphql         |

> Los datos se guardan **en memoria** y se reinician al reiniciar el servidor. Al iniciar se cargan 3 muestras de ejemplo.
> El repositorio está detrás de una abstracción (`SamplesRepository`), por lo que puede cambiarse por una base de datos sin tocar la lógica de negocio.

## Variables de entorno

Definidas en `.env` (el archivo **no** se sube al repositorio; usar `.env.example` como plantilla). Todas son opcionales.

| Variable    | Valor por defecto | Descripción                                                     |
| ----------- | ----------------- | --------------------------------------------------------------- |
| `PORT`      | `3000`            | Puerto HTTP del servidor.                                       |
| `LOG_LEVEL` | `debug`           | Nivel mínimo de log: `error`, `warn`, `info`, `verbose`, `debug`. |
| `LOG_DIR`   | `logs`            | Carpeta donde se escriben los archivos de log.                  |

## Modelo de datos

Cada **muestra** (`Sample`) tiene:

| Campo         | Tipo                 | Descripción                                                            |
| ------------- | -------------------- | ---------------------------------------------------------------------- |
| `id`          | UUID                 | Identificador único, generado por el servidor.                         |
| `title`       | string (≤120)        | Título.                                                                |
| `description` | string (≤2000)       | Descripción.                                                           |
| `status`      | `SampleStatus`       | Estado actual. Por defecto `QUARANTINED`.                              |
| `properties`  | `DetectedProperty[]` | Propiedades detectadas (sin repetir, puede estar vacía).               |
| `collectedAt` | fecha ISO 8601       | Fecha de recolección. **No puede ser futura.**                         |
| `sector`      | `ExplorationSector`  | Sector o bioma de exploración.                                         |
| `createdAt`   | fecha ISO 8601       | Fecha de creación del registro (automática).                           |
| `updatedAt`   | fecha ISO 8601       | Fecha de la última modificación (automática).                          |

Valores permitidos:

| Enum                | Valores                                                                                    |
| ------------------- | ------------------------------------------------------------------------------------------ |
| `SampleStatus`      | `QUARANTINED`, `SCANNING`, `CATALOGED`, `DECOMMISSIONED`                                   |
| `DetectedProperty`  | `RADIOACTIVE`, `ORGANIC`, `CRYSTALLINE`, `VOLATILE`                                        |
| `ExplorationSector` | `CRATER_NORTE` (Cráter Norte), `SUBSUELO_ALPHA` (Subsuelo Alpha), `ZONA_ABISAL` (Zona Abisal) |

Reglas de negocio (aplican por igual en REST y GraphQL):

- La fecha de recolección no puede estar en el futuro → `400 Bad Request`.
- Una muestra `DECOMMISSIONED` es un estado final: no puede volver a otro estado → `409 Conflict`.
- Una muestra inexistente → `404 Not Found`.

## API REST

Prefijo: `/api`. Documentación interactiva: **`/api/docs`** (Swagger).

| Método   | Ruta               | Descripción                         | Éxito |
| -------- | ------------------ | ----------------------------------- | ----- |
| `GET`    | `/api/samples`     | Lista muestras (con filtros)        | 200   |
| `GET`    | `/api/samples/:id` | Obtiene una muestra                 | 200   |
| `POST`   | `/api/samples`     | Crea una muestra                    | 201   |
| `PATCH`  | `/api/samples/:id` | Edita parcialmente una muestra      | 200   |
| `DELETE` | `/api/samples/:id` | Elimina una muestra y la devuelve   | 200   |

Filtros opcionales de `GET /api/samples` (query string, se combinan con AND):
`status`, `sector`, `property`, `search` (texto en título o descripción).

### Ejemplos

```bash
# Listar las muestras de la Zona Abisal que sean orgánicas
curl "http://localhost:3000/api/samples?sector=ZONA_ABISAL&property=ORGANIC"

# Crear una muestra
curl -X POST http://localhost:3000/api/samples \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Esporas criogénicas",
    "description": "Esporas en hibernación halladas bajo el hielo.",
    "properties": ["ORGANIC", "VOLATILE"],
    "collectedAt": "2026-12-10T08:00:00.000Z",
    "sector": "SUBSUELO_ALPHA"
  }'

# Cambiar su estado
curl -X PATCH http://localhost:3000/api/samples/<id> \
  -H "Content-Type: application/json" \
  -d '{ "status": "SCANNING" }'

# Eliminarla
curl -X DELETE http://localhost:3000/api/samples/<id>
```

### Formato de error

Todas las respuestas de error tienen la misma forma (generada por el aspecto `AllExceptionsFilter`):

```json
{
  "statusCode": 409,
  "error": "CONFLICT",
  "message": "Una muestra dada de baja no puede cambiar de estado",
  "path": "PATCH /api/samples/3f6b2c1a-1d4e-4b7a-9c2f-0a1b2c3d4e01",
  "requestId": "4b0fa5dd-0fec-4264-b1bc-d4f9845bc98b",
  "timestamp": "2026-12-17T00:18:14.719Z"
}
```

En errores de validación, `message` es una lista con cada problema encontrado.

## API GraphQL

Endpoint: **`/graphql`**. Al abrirlo en el navegador se muestra **GraphiQL** para escribir y ejecutar operaciones con autocompletado.

Operaciones disponibles:

```graphql
type Query {
  samples(filter: SampleFilterInput): [Sample!]!
  sample(id: ID!): Sample!
}

type Mutation {
  createSample(input: CreateSampleInput!): Sample!
  updateSample(id: ID!, input: UpdateSampleInput!): Sample!
  deleteSample(id: ID!): Sample!
}
```

### Ejemplos

```graphql
# Listar muestras radiactivas
query {
  samples(filter: { property: RADIOACTIVE }) {
    id
    title
    status
    sector
    properties
    collectedAt
  }
}

# Crear
mutation {
  createSample(
    input: {
      title: "Cristal de amoníaco"
      description: "Formación cristalina que sublima a temperatura ambiente."
      properties: [CRYSTALLINE, VOLATILE]
      collectedAt: "2026-12-12T10:00:00.000Z"
      sector: CRATER_NORTE
    }
  ) {
    id
    status
  }
}

# Editar
mutation {
  updateSample(id: "<id>", input: { status: CATALOGED }) {
    id
    status
    updatedAt
  }
}

# Eliminar
mutation {
  deleteSample(id: "<id>") {
    id
    title
  }
}
```

Los errores incluyen un `extensions.code` (`BAD_REQUEST`, `NOT_FOUND`, `CONFLICT`, `INTERNAL_SERVER_ERROR`), el `statusCode` HTTP equivalente y el `requestId` para buscar la petición en los logs.

## Interfaz web

Disponible en **http://localhost:3000**. Archivos en `public/` (HTML, CSS y JavaScript sin dependencias).

- Selector **REST / GraphQL** en la parte superior: todas las operaciones de la página usan la API elegida.
- Listado con búsqueda y filtros por estado, sector y propiedad.
- Formulario para crear y editar muestras; botón para eliminarlas.
- Panel **"Última petición"** que muestra la petición enviada, la respuesta recibida y su `request-id`.
- Accesos directos a Swagger y GraphiQL.

## Programación Orientada a Aspectos

Las preocupaciones transversales (logging, auditoría y manejo de errores) se separan de la lógica de negocio. Los controladores, resolvers y el servicio **no contienen código de logging ni de manejo de errores**: lo aplican los aspectos.

| Aspecto                | Archivo                                                   | Punto de corte (dónde actúa)                         | Advice (qué hace)                                                                                      |
| ---------------------- | --------------------------------------------------------- | ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `LoggingInterceptor`   | `src/common/aop/interceptors/logging.interceptor.ts`      | Todas las peticiones REST y GraphQL (global)         | *Around*: asigna `x-request-id`, registra la petición, su estado y su duración; avisa si es lenta.     |
| `@LogExecution()`      | `src/common/aop/decorators/log-execution.decorator.ts`    | Métodos públicos de `SamplesService`                 | *Around*: registra argumentos, resultado, duración y errores de cada método.                           |
| `@Audit()` + `AuditInterceptor` | `src/common/aop/decorators/audit.decorator.ts`, `src/common/aop/interceptors/audit.interceptor.ts` | Handlers marcados con `@Audit` (crear, editar, eliminar en REST y GraphQL) | *After returning*: escribe en `logs/audit.log` quién, qué, cuándo y por qué API se modificó.            |
| `AllExceptionsFilter`  | `src/common/aop/filters/all-exceptions.filter.ts`         | Cualquier excepción (global)                         | *After throwing*: registra el error según su gravedad y responde con un formato uniforme.             |

Los aspectos globales se registran en `src/common/aop/aop.module.ts` con `APP_INTERCEPTOR` y `APP_FILTER`. La función `describeRequest` (`src/common/aop/request-context.ts`) normaliza el contexto de REST y GraphQL para que un mismo aspecto sirva para ambas APIs.

Ejemplo de uso en el código:

```ts
// samples.service.ts — el método solo contiene lógica de negocio
@LogExecution()
async findOne(id: string): Promise<Sample> { ... }

// samples.controller.ts — se declara qué auditar; el interceptor hace el resto
@Post()
@Audit(AuditAction.CREATE, 'Sample')
create(@Body() dto: CreateSampleDto): Promise<Sample> { ... }
```

## Logs

Se usa **Winston** (`nest-winston`) como logger de NestJS (`src/common/logger/winston.config.ts`).

| Destino            | Contenido                                               | Formato              |
| ------------------ | ------------------------------------------------------- | -------------------- |
| Consola            | Todos los eventos desde `LOG_LEVEL`                     | Coloreado, legible   |
| `logs/app.log`     | Todos los eventos desde `LOG_LEVEL`                     | JSON (uno por línea) |
| `logs/error.log`   | Solo errores (`error`), con stack trace                 | JSON                 |
| `logs/audit.log`   | Solo operaciones de escritura auditadas                 | JSON                 |

Niveles usados:

- `debug`: entrada/salida de los métodos del servicio (`@LogExecution`).
- `info` (`log`): peticiones entrantes y completadas, auditoría, arranque.
- `warn`: errores del cliente (4xx), métodos que lanzan excepción, peticiones lentas (> 500 ms).
- `error`: fallos internos (5xx) con su stack trace.

Todas las líneas de una petición comparten el mismo `requestId`, que también se devuelve en la cabecera `x-request-id`. Ejemplo en consola:

```
LOG   [HTTP] → [4b0f…] REST PATCH /api/samples/7e72… desde ::1
DEBUG [SamplesService] → update("7e72…", {"status":"SCANNING"})
WARN  [SamplesService] ✗ update falló en 0.7ms: Una muestra dada de baja no puede cambiar de estado
WARN  [HTTP] ← [4b0f…] REST PATCH /api/samples/7e72… 409 en 2ms
WARN  [ExceptionFilter] 409 [4b0f…] PATCH /api/samples/7e72…: Una muestra dada de baja no puede cambiar de estado
```

La carpeta `logs/` está en `.gitignore`.

## Estructura del proyecto

```
├── public/                        # Interfaz web (HTML, CSS, JS)
├── src/
│   ├── main.ts                    # Arranque: logger, validación, Swagger
│   ├── app.module.ts              # Módulo raíz: GraphQL, estáticos, AOP
│   ├── common/
│   │   ├── aop/
│   │   │   ├── aop.module.ts      # Registro global de aspectos
│   │   │   ├── request-context.ts # Contexto común REST/GraphQL
│   │   │   ├── decorators/        # @LogExecution, @Audit
│   │   │   ├── interceptors/      # LoggingInterceptor, AuditInterceptor
│   │   │   └── filters/           # AllExceptionsFilter
│   │   ├── logger/                # Configuración de Winston
│   │   └── utils/
│   └── samples/
│       ├── samples.module.ts
│       ├── samples.controller.ts  # API REST
│       ├── samples.resolver.ts    # API GraphQL
│       ├── samples.service.ts     # Lógica de negocio (compartida)
│       ├── entities/              # Sample (REST + ObjectType GraphQL)
│       ├── dto/                   # Create / Update / Filter (validación + InputType)
│       ├── enums/                 # SampleStatus, DetectedProperty, ExplorationSector
│       ├── repositories/          # Abstracción + implementación en memoria
│       └── data/                  # Datos de ejemplo
├── .env.example
└── README.md
```

Decisiones de Clean Code:

- **Una sola fuente de reglas**: REST y GraphQL delegan en el mismo `SamplesService`.
- **Inversión de dependencias**: el servicio depende de la clase abstracta `SamplesRepository`, no de la implementación en memoria.
- **DTOs compartidos**: la misma clase define validación (`class-validator`), documentación Swagger y el `InputType` de GraphQL.
- **Métodos cortos y con nombre descriptivo** (`assertCollectedAtIsNotFuture`, `assertStatusChangeIsAllowed`, `matchesFilters`).
- **Código documentado con JSDoc** en clases, métodos, DTOs y enums.

## GitFlow

El repositorio sigue GitFlow:

| Rama          | Uso                                                                                      |
| ------------- | ---------------------------------------------------------------------------------------- |
| `main`        | Código estable y entregable. Solo recibe merges de `release/*` y `hotfix/*`, etiquetados (`v1.0.0`). |
| `develop`     | Rama de integración. Recibe los merges de las `feature/*`.                               |
| `feature/*`   | Una rama por funcionalidad, creada desde `develop` y unida con `--no-ff`.                |
| `release/*`   | Preparación de una versión: se crea desde `develop` y se une a `main` y a `develop`.     |
| `hotfix/*`    | Correcciones urgentes sobre `main`.                                                      |

Ramas de funcionalidad usadas (una por integrante del grupo):

| Rama                  | Contenido                                                        |
| --------------------- | ---------------------------------------------------------------- |
| `feature/samples-api` | Configuración del proyecto, modelo de dominio, API REST y GraphQL |
| `feature/aop-logs`    | Logger Winston y aspectos de logging, auditoría y errores         |
| `feature/web-ui`      | Interfaz web y documentación (README)                             |

Los mensajes de commit siguen *Conventional Commits* (`feat:`, `fix:`, `docs:`, `chore:`).

```bash
# Ver el historial de ramas
git log --oneline --graph --all
```
