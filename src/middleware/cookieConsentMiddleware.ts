import type { Request, Response, NextFunction } from 'express';

export const cookieConsentMiddleware = (req: Request, res: Response, next: NextFunction): void => {
  const cookieConsent: string | null = 
    'cookie-consent' in req.cookies
      ? String(req.cookies['cookie-consent'])
      : null;
  if (cookieConsent !== null) {
    res.locals.cookieConsent = cookieConsent;
  }

  const hideMessage: string | null =  
    'hide-banner' in req.cookies
      ? String(req.cookies['hide-banner'])
      : null;
  if (hideMessage !== null) {
    res.locals.hideCookieMessage = hideMessage;
  }
  next();
}