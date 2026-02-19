/**
 * Log level types
 */
export type LogLevel = 'debug' | 'info' | 'warn' | 'error' | 'fatal';

/**
 * Numeric level mapping for performance
 */
export const LogLevelValue: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
  fatal: 4,
};

/**
 * Serialized error structure
 */
export interface SerializedError {
  name: string;
  message: string;
  stack?: string;
}

/**
 * Structured log record
 */
export interface LogRecord {
  timestamp: string;
  level: LogLevel;
  message: string;
  meta?: Record<string, unknown>;
  error?: SerializedError;
  context?: Record<string, unknown>;
}

/**
 * Transport interface - handles log output
 */
export interface Transport {
  log(record: LogRecord): Promise<void> | void;
}

/**
 * Log processor interface - transforms records before output
 */
export type LogProcessor = (record: LogRecord) => LogRecord;

/**
 * Formatter interface - converts records to output format
 */
export interface Formatter {
  format(record: LogRecord): string | object;
}

/**
 * Redaction configuration
 */
export interface RedactionConfig {
  paths: string[];
  censor?: string;
}

/**
 * Clock function for timestamp injection (testing)
 */
export type ClockFunction = () => string;

/**
 * Logger configuration
 */
export interface LoggerConfig {
  level?: LogLevel;
  transports?: Transport[];
  processors?: LogProcessor[];
  redact?: RedactionConfig;
  clock?: ClockFunction;
  onError?: (error: unknown) => void;
}

/**
 * Child logger context
 */
export type LogContext = Record<string, unknown>;
