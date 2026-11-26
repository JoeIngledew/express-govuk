import helmet from 'helmet';
import crypto from 'node:crypto';
import type { Request, Response, NextFunction, Application } from 'express';
import type { IncomingMessage, ServerResponse } from 'node:http';

const RANDOMBYTES = 16;

export const nonceMiddleware = (_req: Request, res: Response, next: NextFunction): void => {
  res.locals.cspNonce = crypto.randomBytes(RANDOMBYTES).toString('base64');
  next();
}

export const helmetSetup = (app: Application): void => {
  app.use(nonceMiddleware);

  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: [
            "'self'",
            (req: IncomingMessage, res: ServerResponse) => {
              if ('locals' in res && typeof res.locals === 'object' && res.locals !== null) {
                const cspNonce = 'cspNonce' in res.locals ? res.locals.cspNonce : undefined;
                return typeof cspNonce === 'string' ? `'nonce-${cspNonce}'` : "'unsafe-inline'";
              }
              return "'unsafe-inline'";
            },
          ],
          styleSrc: ["'self'", "'unsafe-inline'"], // Allow inline styles if needed
          fontSrc: ["'self'", "data:"], // Allow data: URIs for fonts
          imgSrc: ["'self'", "data:"], // Allow data: URIs for images
          connectSrc: ["'self'"],
          objectSrc: ["'none'"], // Restrict <object>, <embed>, and <applet> elements
          mediaSrc: ["'self'"], // Restrict media
          frameSrc: ["'none'"], // Restrict frames
          formAction: ["'self'"], // Restrict form submissions
          baseUri: ["'self'"], // Restrict base URI
          upgradeInsecureRequests: [], // Upgrade HTTP to HTTPS
        },
      },
    }),
  );
};
