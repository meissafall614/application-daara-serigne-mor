import 'reflect-metadata';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { config } from 'dotenv';
import { DataSource } from 'typeorm';
import { buildDataSourceOptions } from '../config/database.config.js';

config({ path: ['.env', '../.env'] });

const __dirname = dirname(fileURLToPath(import.meta.url));

export default new DataSource({
  ...buildDataSourceOptions(process.env),
  entities: [__dirname + '/../**/*.entity{.ts,.js}'],
  migrations: [__dirname + '/migrations/*{.ts,.js}'],
});
