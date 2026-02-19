import { Transport, LogRecord, Formatter } from '../core/types';
import { PrettyFormatter } from '../formatters/pretty';

/**
 * Console transport options
 */
export interface ConsoleTransportOptions {
  formatter?: Formatter;
  colorize?: boolean;
  stderr?: boolean; // Use stderr for error and fatal
}

/**
 * Console transport - outputs to stdout/stderr
 */
export class ConsoleTransport implements Transport {
  private readonly formatter: Formatter;
  private readonly useStderr: boolean;

  constructor(options: ConsoleTransportOptions = {}) {
    this.formatter = options.formatter ?? new PrettyFormatter({ colorize: options.colorize });
    this.useStderr = options.stderr ?? true;
  }

  public log(record: LogRecord): void {
    const formatted = this.formatter.format(record);

    // Route error and fatal to stderr, others to stdout
    if (this.useStderr && (record.level === 'error' || record.level === 'fatal')) {
      process.stderr.write(formatted + '\n');
    } else {
      process.stdout.write(formatted + '\n');
    }
  }
}
