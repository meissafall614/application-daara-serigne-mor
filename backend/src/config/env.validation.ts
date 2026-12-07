import Joi from 'joi';

export const envValidationSchema = Joi.object({
  NODE_ENV: Joi.string()
    .valid('development', 'production', 'test')
    .default('development'),
  API_PORT: Joi.number().default(3000),
  CORS_ORIGINS: Joi.string().allow('').default(''),

  DB_HOST: Joi.string().required(),
  DB_PORT: Joi.number().default(3306),
  DB_NAME: Joi.string().required(),
  DB_USER: Joi.string().required(),
  DB_PASSWORD: Joi.string().required(),

  JWT_ACCESS_SECRET: Joi.string().min(8).required(),
  JWT_REFRESH_SECRET: Joi.string().min(8).required(),
  JWT_ACCESS_TTL: Joi.string().default('15m'),
  JWT_REFRESH_TTL: Joi.string().default('7d'),
  UPLOADS_DIR: Joi.string().default('./uploads'),
  APP_TIMEZONE: Joi.string().default('Africa/Dakar'),
  MAINTENANCE_ORPHAN_GRACE_HOURS: Joi.number().min(0).default(24),
  PUSH_ENABLED: Joi.boolean().default(true),
  EXPO_ACCESS_TOKEN: Joi.string().allow('').optional(),
});
