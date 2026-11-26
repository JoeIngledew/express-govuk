// Unsure this is required - express-validator ergonomics are already quite good.
import { body, type ValidationChain } from 'express-validator';

interface MinLengthValidator {
  type: 'min-length';
  min: number;
}

interface MaxLengthValidator {
  type: 'max-length';
  max: number;
}

type SimpleValidatorType = 
| 'required'
| 'email'

interface SimpleValidator {
  type: SimpleValidatorType;
}

type ComplexValidator =
| MaxLengthValidator
| MinLengthValidator;

type Validator = SimpleValidator | ComplexValidator;

type ValidationChainFunc = () => ValidationChain;

export function createBodyValidator(
  fieldName: string,
  validator: Validator,
  message?: string,
): ValidationChainFunc {
  let func: ValidationChainFunc = () => body(fieldName).optional();
  switch (validator.type) {
    case 'required':
      func = () => body(fieldName).exists();
      break;
    case 'email':
      func = () => body(fieldName).isEmail();
      break;
    case 'min-length':
      func = () => body(fieldName).isLength({ min: validator.min });
      break;
    case 'max-length':
      func = () => body(fieldName).isLength({ max: validator.max });
      break;
  }

  if (message !== undefined) {
    func = () => func().withMessage(message);
  }

  return func;
}