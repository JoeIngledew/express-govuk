
import type { Request, Response, NextFunction } from 'express';
import { t, type ExpressLocaleLoader } from '#src/scripts/helpers/index.js';

export function setupLocaleMiddleware(req: Request, res: Response, next: NextFunction): void {
  const localeData: ExpressLocaleLoader = {
    t
  };

  const { t: localeT } = localeData;

  res.locals.t = localeT;
  req.locale = localeData;

  next();
}

declare global {
  namespace Express {
    interface Request {
      locale: ExpressLocaleLoader;
    }
  }
}
