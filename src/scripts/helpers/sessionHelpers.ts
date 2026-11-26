import type { Request } from 'express';

declare module 'express-session' {
  interface SessionData extends Record<string, Record<string, string> | string | undefined> {}
}

export function storeSessionData(req: Request, namespace: string, data: Record<string, string>): void {
  req.session[namespace] = data;
}

export function getSessionData(req: Request, namespace: string): Record<string, string> | null {
  const { session } = req;
  const { [namespace]: data } = session;
  return (typeof data === 'object')
    ? data
    : null;
}

export function clearSessionData(req: Request, namespace: string): void {
  req.session[namespace] = undefined;
}

export function clearAllOriginalFormData(req: Request): void {
  const sessionKeys = Object.keys(req.session);
  const originalDataKeys = sessionKeys.filter(key => key.includes('Original'));

  originalDataKeys.forEach(key => {
    req.session[key] = undefined;
  });
}

export function storeOriginalFormData(req: Request, namespace: string, formData: Record<string, unknown>): void {
  const stringifiedData: Record<string, string> = {};
  for (const [key, value] of Object.entries(formData)) {
    stringifiedData[key] = value?.toString() ?? '';
  }
  storeSessionData(req, namespace, stringifiedData);
}

export function updateSessionData(req: Request, namespace: string, formData: Record<string, string>): void {
  const existing = getSessionData(req, namespace);
  const newSession: Record<string, string> = {
    ...existing,
    ...formData
  };
  storeSessionData(req, namespace, newSession);
}