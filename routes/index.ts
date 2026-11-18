import express from 'express';
import type { Request, Response, NextFunction } from 'express';

const router = express.Router();
const OK = 200;
const SERVER_ERROR = 500;

router.get('/', (_req: Request, res: Response): void => {
  res.render('main/index');
});

router.get('/status', (_req: Request, res: Response): void => {
	res.status(OK).send('OK');
});

router.get('/health', (_req: Request, res: Response): void => {
	res.status(OK).send('Healthy');
});

router.get('/error', (_req: Request, res: Response): void => {
	// Simulate an error
	res.set('X-Error-Tag', 'TEST_500_ALERT').status(SERVER_ERROR).send('Internal Server Error');
});

export default router;