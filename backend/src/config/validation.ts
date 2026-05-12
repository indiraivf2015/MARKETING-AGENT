import * as Joi from "joi";

export const envValidationSchema = Joi.object({
  NODE_ENV: Joi.string().valid("development", "production", "test").default("development"),
  PORT: Joi.number().default(3001),
  DRY_RUN: Joi.string().default("true"),
  DATABASE_URL: Joi.string().required(),
  JWT_SECRET: Joi.string().min(16).required(),
  JWT_EXPIRES_IN: Joi.string().default("7d"),
  FRONTEND_URL: Joi.string().default("http://localhost:3000"),
  BACKEND_PUBLIC_URL: Joi.string().default("http://localhost:3001"),
  ADMIN_EMAIL: Joi.string().email().default("admin@indiraivf.in"),
  ADMIN_PASSWORD: Joi.string().default("changeme"),
}).unknown(true);
