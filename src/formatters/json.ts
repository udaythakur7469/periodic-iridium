import { Formatter, LogRecord } from '../core/types';

/**
 * JSON formatter for structured logging
 */
export class JsonFormatter implements Formatter {
  private readonly pretty: boolean;

  constructor(options: { pretty?: boolean } = {}) {
    this.pretty = options.pretty ?? false;
  }

  public format(record: LogRecord): string {
    return this.pretty ? JSON.stringify(record, null, 2) : JSON.stringify(record);
  }
}
