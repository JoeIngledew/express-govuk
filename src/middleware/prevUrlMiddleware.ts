import type { Request, Response, NextFunction } from 'express';

export const prevUrlMiddleware = (req: Request, res: Response, next: NextFunction): void => {
  // eslint-disable-next-line @typescript-eslint/prefer-destructuring
  res.locals.prevUrl = req.url;
  next();
}