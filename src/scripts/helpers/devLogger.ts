export function devLog(message: string): void {
  if (isDevelopment()) {
    console.log(message);
  }
}

export function devWarn(message: string): void {
  if (isDevelopment()) {
    console.warn(message);
  }
}

export function devError(message: string): void {
  if (isDevelopment()) {
    console.error(message);
  }
}

export function devDebug(message: string): void {
  if (isDevelopment()) {
    console.debug(message);
  }
}

export function isDevelopment(): boolean {
  return process.env.NODE_ENV === 'development' || process.env.NODE_ENV === undefined;
}