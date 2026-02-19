import { LogRecord, LogLevel, LogContext, ClockFunction, RedactionConfig } from './types';
import { serializeError, isErrorLike } from '../utils/serializeError';
import { redactPaths } from '../utils/redact';

/**
 * Default clock function
 */
const defaultClock: ClockFunction = () => new Date().toISOString();

/**
 * Build a log record from inputs
 */
export function buildRecord(
  level: LogLevel,
  message: string,
  meta: Record<string, unknown> | undefined,
  context: LogContext | undefined,
  clock: ClockFunction,
  redact?: RedactionConfig
): LogRecord {
  const record: LogRecord = {
    timestamp: clock(),
    level,
    message,
  };

  // Add metadata if present
  if (meta && Object.keys(meta).length > 0) {
    record.meta = redact ? redactPaths(meta, redact) : meta;
  }

  // Add context if present
  if (context && Object.keys(context).length > 0) {
    record.context = context;
  }

  // Extract error if present in meta
  if (meta?.error && isErrorLike(meta.error)) {
    record.error = serializeError(meta.error);
  }

  return record;
}

/**
 * Get clock function (default or injected)
 */
export function getClock(clock?: ClockFunction): ClockFunction {
  return clock ?? defaultClock;
}

/**
 * Merge contexts immutably
 */
export function mergeContexts(parent: LogContext | undefined, child: LogContext): LogContext {
  if (!parent || Object.keys(parent).length === 0) {
    return { ...child };
  }

  return { ...parent, ...child };
}
