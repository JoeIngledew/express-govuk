import express from 'express';
import type { Request, Response } from 'express';
import type { RadioQuestion, TextQuestion } from '#types/question-types.js';
import { headingFieldSet, headingLabel } from '#types/question-types.js';
import { body, validationResult } from 'express-validator';
import { getSessionData, updateSessionData } from '#src/scripts/helpers/sessionHelpers.js';
import { extractFormFields } from '#src/scripts/helpers/dataTransformers.js';
import { formatValidationErrors } from '#src/scripts/helpers/errorFormatters.js';

const router = express.Router();
const BAD_REQUEST = 401;
const FORM_NAMESPACE = 'currentForm';

const radioOptions: RadioQuestion = {
  name: 'testRadio',
  id: 'testRadio',
  fieldset: headingFieldSet(
    'Do you like cats?',
  ),
  items: [
    {
      text: 'Yes',
      value: 'Yes'
    },
    {
      text: 'No',
      value: 'No',
    },
  ],
  hint: {
    text: 'You should select yes'
  }
};

router.get('/radio', (req: Request, res: Response) => {
  const csrfToken = typeof req.csrfToken === 'function' ? req.csrfToken() : undefined;
  const sessionData = getSessionData(req, FORM_NAMESPACE);
  const sessionValue = sessionData !== null
    ? sessionData.likesCats
    : null;
  res.render('main/form-templates/radio', {
    ...radioOptions,
    value: sessionValue,
    csrfToken,
    postUrl: '/form/radio',
    back: '/',
  });
});

router.post(
  '/radio',
  body('testRadio').exists(),
  (req: Request, res: Response) => {
    const csrfToken = typeof req.csrfToken === 'function' ? req.csrfToken() : undefined;
    const result = validationResult(req);

    if (!result.isEmpty()) {
      const message = 'Select an option';
      res.status(BAD_REQUEST);
      res.render('main/form-templates/radio', {
        ...radioOptions,
        errors: [
          {
            text: message,
            href: '#testRadio'
          }
        ],
        errorMessage: {
          text: message,
        },
        csrfToken,
        postUrl: '/form/radio',
        back: '/',
      });
    } else {
      const fields = extractFormFields(req.body, ['testRadio']);
      updateSessionData(req, FORM_NAMESPACE, { likesCats: String(fields.testRadio)});
      res.redirect('/form/testText');
    }
});

const textField: TextQuestion = {
  name: 'faveColour',
  id: 'faveColour',
  label: headingLabel('What is your favourite colour?'),
};

router.get('/testText', (req: Request, res: Response) => {
  const csrfToken = typeof req.csrfToken === 'function' ? req.csrfToken() : undefined;
  const sessionData = getSessionData(req, FORM_NAMESPACE);
  const sessionValue = sessionData !== null
    ? sessionData.faveColour
    : null;
  res.render('main/form-templates/text', {
    ...textField,
    value: sessionValue,
    csrfToken,
    postUrl: '/form/testText',
    back: '/form/radio'
  });
});

router.post(
  '/testText',
  body('faveColour')
    .exists().withMessage('Enter your favourite colour')
    .isLength({ min: 3 }).withMessage('Enter at least 3 characters')
    .isLength({ max: 25 }).withMessage('Enter at most 25 characters'),
  (req: Request, res: Response) => {
    const csrfToken = typeof req.csrfToken === 'function' ? req.csrfToken() : undefined;
    const validationErrors = validationResult(req);

    if (!validationErrors.isEmpty()) {
      const { inputErrors, errorSummaryList} = formatValidationErrors(validationErrors)
      res.status(BAD_REQUEST);
      res.render('main/form-templates/text', {
        ...textField,
        errors: errorSummaryList,
        errorMessage: inputErrors.faveColour.length > 0 ? {
          text: inputErrors.faveColour,
        } : null,
        csrfToken,
        postUrl: '/form/testText',
        //back: '/form/radio',
      });
    } else {
      const fields = extractFormFields(req.body, ['faveColour']);
      updateSessionData(req, FORM_NAMESPACE, { faveColour: String(fields.faveColour)});
      res.redirect('/form/done');
    }
});

router.get('/done', (req: Request, res: Response) => {
  const sessionData = getSessionData(req, FORM_NAMESPACE);
  res.json(sessionData);
});

// FORM ROUTES
// Above comment is a marker for generators

export default router;