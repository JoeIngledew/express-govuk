import type { Application } from 'express';
import express from 'express';
import bodyParser from 'body-parser';
import config from '#config.js';

export const setupMiddlewares = (app: Application): void => {
  app.use(bodyParser.urlencoded({ extended: true }));
  app.use(express.static(config.paths.static));
  app.use(express.json());
  app.use(express.urlencoded({ extended: false }));
};
