import nunjucks from 'nunjucks';
import path from 'node:path';
import type { Application } from 'express';
import { getLatestBuildFile } from '#utils/buildHelper.js';
import { nunjucksT } from '#src/scripts/helpers/index.js';

export const nunjucksSetup = (app: Application): void => {
  const appInstance = app;
  appInstance.set('view engine', 'njk');

  const locals = appInstance.locals as Record<string, unknown>;
  locals.asset_path = '/assets/';

  locals.getAsset = (prefix: string, ext: string): string => {
    const directory = ext === 'js' || ext === 'min.js' ? 'public/js' : 'public/css';
    return getLatestBuildFile(directory, prefix, ext);
  };

  const nunjucksEnv = nunjucks.configure(
    [
      path.join(path.resolve(), 'views'),
      'node_modules/govuk-frontend/dist',
      'node_modules/govuk-frontend/dist/components/',
    ],
    {
      autoescape: true,
      express: appInstance,
      watch: process.env.NODE_ENV === 'development',
    }
  );

  nunjucksEnv.addGlobal('t', nunjucksT);
}