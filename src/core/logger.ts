import {
  LogLevel,
  LogRecord,
  LogContext,
  LoggerConfig,
  Transport,
  LogProcessor,
  ClockFunction,
  RedactionConfig,
} from './types';
import { shouldLog } from './levels';
import { buildRecord, getClock, mergeContexts } from './record';
import { applyProcessors } from './processors';

/**
 * Internal config for private constructor
 */
interface InternalLoggerConfig extends LoggerConfig {
  _context?: LogContext;
}

/**
 * Core Logger class
 * Framework-agnostic, structured logging implementation
 */
export class Logger {
  private readonly level: LogLevel;
  private readonly transports: Transport[];
  private readonly processors: LogProcessor[];
  private readonly clock: ClockFunction;
  private readonly redact?: RedactionConfig;
  private readonly onError?: (error: unknown) => void;
  private readonly context?: LogContext;

  constructor(config: InternalLoggerConfig = {}) {
    this.level = config.level ?? 'info';
    this.transports = config.transports ?? [];
    this.processors = config.processors ?? [];
    this.clock = getClock(config.clock);
    this.redact = config.redact;
    this.onError = config.onError;
    this.context = config._context;
  }

  /**
   * Log at debug level
   */
  public debug(message: string, meta?: Record<string, unknown>): void {
    this.log('debug', message, meta);
  }

  /**
   * Log at info level
   */
  public info(message: string, meta?: Record<string, unknown>): void {
    this.log('info', message, meta);
  }

  /**
   * Log at warn level
   */
  public warn(message: string, meta?: Record<string, unknown>): void {
    this.log('warn', message, meta);
  }

  /**
   * Log at error level
   */
  public error(message: string, meta?: Record<string, unknown>): void {
    this.log('error', message, meta);
  }

  /**
   * Log at fatal level
   */
  public fatal(message: string, meta?: Record<string, unknown>): void {
    this.log('fatal', message, meta);
  }

  /**
   * Create a child logger with additional context
   * Context is merged immutably
   */
  public child(childContext: LogContext): Logger {
    const mergedContext = mergeContexts(this.context, childContext);

    return new Logger({
      level: this.level,
      transports: this.transports,
      processors: this.processors,
      clock: this.clock,
      redact: this.redact,
      onError: this.onError,
      _context: mergedContext,
    });
  }

  /**
   * Flush all async transports
   * Useful for graceful shutdown
   */
  public async flush(): Promise<void> {
    const promises: Promise<void>[] = [];

    for (const transport of this.transports) {
      try {
        const result = transport.log({
          timestamp: this.clock(),
          level: 'info',
          message: 'flush',
        });

        if (result instanceof Promise) {
          promises.push(result);
        }
      } catch (error) {
        this.handleError(error);
      }
    }

    await Promise.allSettled(promises);
  }

  /**
   * Core logging implementation
   */
  private log(level: LogLevel, message: string, meta?: Record<string, unknown>): void {
    try {
      // Early exit if level is filtered out
      if (!shouldLog(level, this.level)) {
        return;
      }

      // Build the log record
      let record = buildRecord(level, message, meta, this.context, this.clock, this.redact);

      // Apply processors
      if (this.processors.length > 0) {
        record = applyProcessors(record, this.processors);
      }

      // Send to all transports
      this.dispatch(record);
    } catch (error) {
      // Logger must never throw
      this.handleError(error);
    }
  }

  /**
   * Dispatch record to all transports
   */
  private dispatch(record: LogRecord): void {
    for (const transport of this.transports) {
      try {
        const result = transport.log(record);

        // Don't await async transports (fire and forget)
        if (result instanceof Promise) {
          result.catch((error) => this.handleError(error));
        }
      } catch (error) {
        this.handleError(error);
      }
    }
  }

  /**
   * Handle internal errors safely
   */
  private handleError(error: unknown): void {
    if (this.onError) {
      try {
        this.onError(error);
      } catch {
        // Swallow errors from error handler
      }
    }
  }
}
