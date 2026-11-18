import type { Request } from 'express';
import {
  storeSessionData,
  getSessionData,
  clearSessionData,
  storeOriginalFormData,
} from "#src/scripts/helpers/sessionHelpers.js"