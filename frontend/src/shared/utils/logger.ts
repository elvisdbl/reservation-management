const isDev = import.meta.env.DEV;

export const logger = {
  log: (...args: unknown[]) => (isDev ? console.log(...args) : undefined),
  warn: (...args: unknown[]) => (isDev ? console.warn(...args) : undefined),
  error: (...args: unknown[]) => console.error(...args),
};
