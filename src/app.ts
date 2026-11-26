import type { Request, Response } from 'express';
import express from 'express';
import morgan from 'morgan';
import compression from 'compression';
import session from 'express-session';
import livereload from 'connect-livereload';
import cookieParser from 'cookie-parser';

import config from '#config.js';
import { initializeI18nextSync } from '#src/scripts/helpers/index.js';
import { 
  setupCsrf,
  setupMiddlewares,
  setupConfig,
  setupLocaleMiddleware,
  nunjucksSetup,
  rateLimitSetup,
  helmetSetup,
  axiosMiddleware,
  cookieConsentMiddleware,
  prevUrlMiddleware,
} from '#src/middleware/index.js';
import indexRouter from '#routes/index.js';
import formRouter from '#routes/formRouter.js';

const TRUST_FIRST_PROXY = 1;

const createApp = (): express.Application => {
  initializeI18nextSync();

  const app = express();

  setupMiddlewares(app);
  app.use(axiosMiddleware);
  app.use(cookieParser());

  app.use(compression({
    filter: (req: Request, res: Response): boolean => {
      if ('x-no-compression' in req.headers) {
        return false
      }
      return compression.filter(req, res);
    }
  }));

  helmetSetup(app);

  app.disable('x-powered-by');

  app.set('trust proxy', TRUST_FIRST_PROXY);
  app.use(session(config.session));

  setupCsrf(app);

  app.use(setupLocaleMiddleware);

  nunjucksSetup(app);
  rateLimitSetup(app, config);
  setupConfig(app);
  app.use(cookieConsentMiddleware);
  app.use(prevUrlMiddleware);

  if (process.env.NODE_ENV === 'production') {
    app.use(morgan('combined'));
  } else {
    app.use(morgan('dev'));
  }

  app.use('/', indexRouter);
  app.use('/form', formRouter);

  if (process.env.NODE_ENV === 'development') {
		app.use(livereload());
	}

  app.listen(config.app.port, () => {
    console.log(`${config.SERVICE_NAME ?? 'Service'} us listening at http://localhost:${config.app.port}`);
  });

  return app;
}

void createApp();

export default createApp;