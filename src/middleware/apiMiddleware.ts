/* eslint-disable @typescript-eslint/no-unnecessary-condition */
// disable for this file since it erroneously picks up enableLogging as always true

import { create } from 'middleware-axios';
import type { Request, Response, NextFunction } from 'express';
import type { AxiosInstanceWrapper } from 'middleware-axios';
import type { InternalAxiosRequestConfig, AxiosError } from 'axios';
import { devLog, devError } from '#src/scripts/helpers/index.js';

const DEFAULT_TIMEOUT = 5000;
const HTTP_UNAUTHORIZED = 401;

export interface ApiMiddlewareConfig {
  timeout?: number;
  defaultHeaders?: Record<string, string>;
  enableLogging?: boolean;
  authService?: AuthServiceInterface | null;
}

export interface AuthServiceInterface {
  getAuthHeader: () => Promise<string>;
  clearTokens: () => void;
}

declare global {
  namespace Express {
    interface Request {
      axiosMiddleware: AxiosInstanceWrapper;
    }
  }
}

function toError(error: unknown): Error {
  return error instanceof Error ? error : new Error(String(error));
}

function isAxiosErrorWithResponse(error: unknown): error is AxiosError & { response: { status: number } } {
  return error !== null
    && typeof error === 'object'
    && 'response' in error
    && error.response !== null
    && typeof error.response === 'object'
    && 'status' in error.response
    && typeof (error.response).status === 'number';
}

export function createApiMiddleware(config: ApiMiddlewareConfig = {}) {
  const {
    timeout = DEFAULT_TIMEOUT,
    defaultHeaders = {},
    enableLogging = true,
    authService = null,
  } = config;

  return (req: Request, res: Response, next: NextFunction): void => {
    const axiosWrapper = create({
      timeout,
      headers: {
        'Content-Type': 'application/json',
        ...defaultHeaders,
      },
    });

    if (enableLogging) {
      axiosWrapper.axiosInstance.interceptors.request.use(
        (config: InternalAxiosRequestConfig) => {
          devLog(`API Request: ${config.method?.toUpperCase()} ${config.baseURL ?? ''}${config.url ?? ''}`);
          return config;
        },
        async (error: unknown) => {
          const e = toError(error);
          devError(`API Request Error: ${e.message}`);
          return await Promise.reject(e);
        }
      );

      axiosWrapper.axiosInstance.interceptors.response.use(
        (response) => {
          devLog(`API Response: ${response.status} ${response.config.method?.toUpperCase()} ${response.config.url}`);
          return response;
        },
        async (error: unknown) => {
          const e = toError(error);
          if (isAxiosErrorWithResponse(error)) {
            devError(`API Response Error: ${error.response.status} ${error.config?.method?.toUpperCase()} ${error.config?.url}`);
          } else {
            devError(`API Network Error: ${e.message}`);
          }
          return await Promise.reject(e);
        }
      );

      if (authService !== null) {
        axiosWrapper.axiosInstance.interceptors.request.use(
          async (config: InternalAxiosRequestConfig) => {
            try {
              config.headers.Authorization = await authService.getAuthHeader();
              if (enableLogging) {
                devLog(`Added JWT authorization to API request`);
              }
            } catch (error) {
              devError(`Failed to add JWT auth header: ${toError(error).message}`);
            }
            return config;
          },
          async (error: unknown) => await Promise.reject(toError(error)),
        );

        axiosWrapper.axiosInstance.interceptors.response.use(
          (response) => response,
          async (error: unknown) => {
            if (isAxiosErrorWithResponse(error) && error.response.status === HTTP_UNAUTHORIZED) {
              if (enableLogging) {
                devError(`API returned 401 Unauthorized - clearing cached tokens`);
              }
              authService.clearTokens();
            }
            return await Promise.reject(toError(error));
          }
        );
      }

      req.axiosMiddleware = axiosWrapper;
      next();
    };
  }
}

export const axiosMiddleware = createApiMiddleware();