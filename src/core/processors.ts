import { LogRecord, LogProcessor } from './types';

/**
 * Apply all processors to a log record
 * Processors must not mutate the input record
 */
export function applyProcessors(record: LogRecord, processors: LogProcessor[]): LogRecord {
  if (!processors || processors.length === 0) {
    return record;
  }

  let processed = record;

  for (const processor of processors) {
    try {
      processed = processor(processed);
    } catch (error) {
      // Processor errors should not break logging
      // This will be caught by the logger's error handler
      throw error;
    }
  }

  return processed;
}

/**
 * Compose multiple processors into one
 */
export function composeProcessors(...processors: LogProcessor[]): LogProcessor {
  return (record: LogRecord): LogRecord => {
    return applyProcessors(record, processors);
  };
}

/**
 * Create a processor that adds static fields to every log
 */
export function addFieldsProcessor(fields: Record<string, unknown>): LogProcessor {
  return (record: LogRecord): LogRecord => {
    return {
      ...record,
      meta: {
        ...record.meta,
        ...fields,
      },
    };
  };
}

/**
 * Create a processor that adds a correlation ID
 */
export function addCorrelationIdProcessor(getId: () => string): LogProcessor {
  return (record: LogRecord): LogRecord => {
    return {
      ...record,
      meta: {
        ...record.meta,
        correlationId: getId(),
      },
    };
  };
}
