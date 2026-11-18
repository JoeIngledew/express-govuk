import type { AxiosInstance } from 'axios';
import type { Middleware } from 'middleware-axios';

export type AxiosInstanceWrapper = {
  use: <R = unknown>(middleware: Middleware<R>) => AxiosInstanceWrapper;
} & AxiosInstance;