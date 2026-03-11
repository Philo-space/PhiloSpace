/**
 * Development-only logger utility.
 *
 * All exports are no-ops in production builds.
 * Vite strips dead code automatically, so production bundles carry zero bytes
 * for these calls.
 *
 * Usage:
 *   import { devLog, devWarn, devError } from '@/lib/logger';
 *   devLog('[AI] something happened');   // visible in dev only
 */

const isDev = import.meta.env.DEV;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type LogFn = (...args: any[]) => void;

const noop: LogFn = () => { };

export const devLog: LogFn = isDev ? console.log.bind(console) : noop;
export const devWarn: LogFn = isDev ? console.warn.bind(console) : noop;
export const devError: LogFn = isDev ? console.error.bind(console) : noop;
export const devDebug: LogFn = isDev ? console.debug.bind(console) : noop;
