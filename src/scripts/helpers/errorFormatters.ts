import type { ValidationError, Result } from 'express-validator';
import { hasProperty, isRecord } from './dataTransformers.js';

export interface ValidationErrorData {
  summaryMessage: string;
  inlineMessage: string;
  fieldPath?: string; // Add field path from express-validator
}

export class TypedValidationError extends Error {
  public readonly errorData: ValidationErrorData;

  /**
   * Creates a new TypedValidationError with structured error data
   * @param {ValidationErrorData} errorData - The validation error data containing summary and inline messages
   */
  constructor(errorData: ValidationErrorData) {
    super(errorData.summaryMessage);
    this.name = 'TypedValidationError';
    this.errorData = errorData;
  }
}

function shouldReturnEmptyString(value: unknown): boolean {
  return value === null || value === undefined || value === '' || value === 0 || value === false;
}

function safeString(value: unknown): string {
  // Handle null, undefined, empty string, zero, and false
  if (shouldReturnEmptyString(value)) {
    return '';
  }
  
  // Handle string type
  if (typeof value === 'string') {
    return value;
  }
  
  // Handle number and boolean types
  if (typeof value === 'number' || typeof value === 'boolean') {
    return String(value);
  }
  
  // Handle objects - avoid unsafe toString operations
  if (typeof value === 'object' && value !== null) {
    // Handle empty objects specifically
    if (Object.keys(value).length === 0) {
      return '';
    }
    
    // For objects, use JSON.stringify as it's safer than toString
    try {
      return JSON.stringify(value);
    } catch {
      return '[object Object]';
    }
  }
  
  // Fallback to String conversion
  return String(value);
}

export function formatValidationError(error: ValidationError): ValidationErrorData {
  // Handle TypedValidationError instances
  if (error.msg instanceof TypedValidationError) {
    return error.msg.errorData;
  }

  // Handle the case where the error message is already our ValidationErrorData
  if (isRecord(error.msg) &&
    hasProperty(error.msg, 'summaryMessage') &&
    hasProperty(error.msg, 'inlineMessage')) {
    return {
      summaryMessage: safeString(error.msg.summaryMessage),
      inlineMessage: safeString(error.msg.inlineMessage)
    };
  }

  // Fallback: treat the message as both summary and inline
  const safeMessage = safeString(error.msg);
  const message = safeMessage !== '' ? safeMessage : 'Invalid value';
  return {
    summaryMessage: message,
    inlineMessage: message
  };
}

export function formatValidationErrors(validationResult: Result): {
  inputErrors: Record<string, string>;
  errorSummaryList: Array<{ text: string; href: string }>;
} {
  const rawErrors = validationResult.array();
  
  // Format errors using the error formatter
  const formattedErrors = rawErrors.map((error: ValidationError) => {
    const fieldName = ('path' in error && typeof error.path === 'string') ? error.path : 'unknown';
    const errorData = formatValidationError(error);
    
    return {
      fieldName,
      ...errorData
    };
  });
  
  // Build input errors object for inline field errors
  const inputErrors = formattedErrors.reduce<Record<string, string>>((errors, errorItem) => {
    const { fieldName, inlineMessage } = errorItem;
    if (inlineMessage.trim() !== '') {
      errors[fieldName] = inlineMessage;
    }
    return errors;
  }, {});
  
  // Build error summary list for GOV.UK error summary component
  const errorSummaryList = formattedErrors.map(({ summaryMessage, fieldName }) => ({
    text: summaryMessage,
    href: `#${fieldName}`
  }));
  
  return {
    inputErrors,
    errorSummaryList
  };
}