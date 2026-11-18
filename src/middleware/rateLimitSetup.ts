import rateLimit from 'express-rate-limit';
import type { Application } from 'express';
import type { Config } from '#types/config-types.js';

export const rateLimitSetup = (app: Application, config: Config): void => {
  const generalLimiter = rateLimit({
    windowMs: typeof config.RATE_WINDOW_MS === 'string' ? parseInt(config.RATE_WINDOW_MS, 10) : config.RATE_WINDOW_MS,
    max: typeof config.RATE_LIMIT_MAX === 'string' ? parseInt(config.RATE_LIMIT_MAX, 10) : config.RATE_LIMIT_MAX,
    message: 'Too many requests, please try again later.'
  });

  app.use(generalLimiter);
};

