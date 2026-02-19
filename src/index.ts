/**
 * @periodic/iridium
 * Production-grade, framework-agnostic structured logging library
 */

// Core
export { Logger } from './core/logger';
export type {
  LogLevel,
  LogRecord,
  LogContext,
  LoggerConfig,
  Transport,
  LogProcessor,
  Formatter,
  RedactionConfig,
  ClockFunction,
  SerializedError,
} from './core/types';

// Import for createLogger function
import { Logger } from './core/logger';
import type { LoggerConfig } from './core/types';

// Utilities
export { shouldLog, isValidLogLevel, getAllLogLevels } from './core/levels';
export {
  applyProcessors,
  composeProcessors,
  addFieldsProcessor,
  addCorrelationIdProcessor,
} from './core/processors';

// Transports
export { ConsoleTransport } from './transports/console';
export type { ConsoleTransportOptions } from './transports/console';
export { MemoryTransport } from './transports/memory';

// Formatters
export { PrettyFormatter } from './formatters/pretty';
export { JsonFormatter } from './formatters/json';

// Utilities
export { serializeError, isErrorLike } from './utils/serializeError';
export { redactPaths } from './utils/redact';

/**
 * Factory function for creating loggers
 */
export function createLogger(config?: LoggerConfig): Logger {
  return new Logger(config);
}
