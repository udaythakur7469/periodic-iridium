import { LogLevel, LogLevelValue } from './types';

/**
 * Check if a log level should be emitted based on configured minimum level
 */
export function shouldLog(recordLevel: LogLevel, configuredLevel: LogLevel): boolean {
  return LogLevelValue[recordLevel] >= LogLevelValue[configuredLevel];
}

/**
 * Validate log level
 */
export function isValidLogLevel(level: string): level is LogLevel {
  return level in LogLevelValue;
}

/**
 * Get all log levels in order
 */
export function getAllLogLevels(): LogLevel[] {
  return ['debug', 'info', 'warn', 'error', 'fatal'];
}
