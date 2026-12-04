import { DataSourceOptions } from 'typeorm';
import { SnakeNamingStrategy } from 'typeorm-naming-strategies';

export function buildDataSourceOptions(env: NodeJS.ProcessEnv): DataSourceOptions {
  return {
    type: 'mysql',
    host: env.DB_HOST,
    port: Number(env.DB_PORT ?? 3306),
    database: env.DB_NAME,
    username: env.DB_USER,
    password: env.DB_PASSWORD,
    charset: 'utf8mb4',
    timezone: 'Z',
    namingStrategy: new SnakeNamingStrategy(),
    synchronize: false, // schéma géré uniquement par les migrations
    migrationsRun: false,
    logging: env.NODE_ENV === 'development' ? ['error', 'warn', 'migration'] : ['error'],
    // Docker mysql:8 local utilise caching_sha2_password sans TLS ; en production, activer TLS.
    ...(env.NODE_ENV !== 'production' ? { extra: { allowPublicKeyRetrieval: true } } : {}),
  };
}