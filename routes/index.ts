import { extractFormFields, hasProperty, safeBodyString } from '#src/scripts/helpers/dataTransformers.js';
import express from 'express';
import type { Request, Response } from 'express';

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

function setAnalyticsCookie(res: Response, setting: unknown): void {
	res.cookie('cookie-consent', setting, { maxAge: 1000 * 60 * 60 * 24 * 30 });
}

// todo figure out returning to source
router.post('/header-cookies', (req: Request, res: Response): void => {
	if (hasProperty(req.body, 'cookies')) {
		const additional = hasProperty(req.body.cookies, 'additional')
			? safeBodyString(req.body.cookies, 'additional')
			: null;
		const hide = hasProperty(req.body.cookies, 'hide')
			? safeBodyString(req.body.cookies, 'hide')
			: null;

		if (additional !== null) {
			setAnalyticsCookie(res, additional);
		}
		if (hide !== null) {
			res.cookie('hide-banner', hide, { maxAge: 1000 * 60 * 60 * 24 * 30 });
		}
	}

	const returnTo = hasProperty(req.body, 'returnTo')
		? String(safeBodyString(req.body, 'returnTo'))
		: '/';

	res.status(201).redirect(returnTo);
});

router.get('/cookies', (req: Request, res: Response): void => {
	const csrfToken = typeof req.csrfToken === 'function' ? req.csrfToken() : undefined;
	const returnTo = hasProperty(req.query, 'returnTo')
		? String(safeBodyString(req.query, 'returnTo'))
		: '/';
	res.render('main/cookies', {
		csrfToken,
		returnTo,
		showSuccess: false
	});
});

router.post('/cookies', (req: Request, res: Response): void => {
	const csrfToken = typeof req.csrfToken === 'function' ? req.csrfToken() : undefined;
	const fields = extractFormFields(req.body, ['acceptAnalytics', 'returnTo']);
	setAnalyticsCookie(res, fields.acceptAnalytics);
	res.render('main/cookies', {
		csrfToken,
		returnTo: fields.returnTo,
		showSuccess: true,
	});
})

export default router;