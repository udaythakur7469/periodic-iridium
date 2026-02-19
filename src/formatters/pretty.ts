import { Formatter, LogRecord, LogLevel } from '../core/types';

/**
 * ANSI color codes
 */
const COLORS = {
  reset: '\x1b[0m',
  dim: '\x1b[2m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  gray: '\x1b[90m',
  bold: '\x1b[1m',
};

/**
 * Level color mapping
 */
const LEVEL_COLORS: Record<LogLevel, string> = {
  debug: COLORS.gray,
  info: COLORS.blue,
  warn: COLORS.yellow,
  error: COLORS.red,
  fatal: `${COLORS.bold}${COLORS.red}`,
};

/**
 * Check if output supports colors (TTY detection)
 */
function supportsColor(): boolean {
  return Boolean(process.stdout.isTTY && process.env.TERM !== 'dumb' && !process.env.NO_COLOR);
}

/**
 * Pretty formatter for human-readable console output
 */
export class PrettyFormatter implements Formatter {
  private readonly colorize: boolean;

  constructor(options: { colorize?: boolean } = {}) {
    // Auto-detect TTY if not explicitly set
    this.colorize = options.colorize ?? supportsColor();
  }

  public format(record: LogRecord): string {
    const parts: string[] = [];

    // Timestamp
    const timestamp = this.formatTimestamp(record.timestamp);
    parts.push(timestamp);

    // Level
    const level = this.formatLevel(record.level);
    parts.push(level);

    // Message
    parts.push(record.message);

    // Context
    if (record.context && Object.keys(record.context).length > 0) {
      parts.push(this.formatContext(record.context));
    }

    // Meta
    if (record.meta && Object.keys(record.meta).length > 0) {
      parts.push(this.formatMeta(record.meta));
    }

    // Error
    if (record.error) {
      parts.push(this.formatError(record.error));
    }

    return parts.join(' ');
  }

  private formatTimestamp(timestamp: string): string {
    const formatted = `[${timestamp}]`;
    return this.colorize ? `${COLORS.dim}${formatted}${COLORS.reset}` : formatted;
  }

  private formatLevel(level: LogLevel): string {
    const formatted = level.toUpperCase().padEnd(5);
    return this.colorize ? `${LEVEL_COLORS[level]}${formatted}${COLORS.reset}` : formatted;
  }

  private formatContext(context: Record<string, unknown>): string {
    const formatted = JSON.stringify(context);
    return this.colorize ? `${COLORS.dim}${formatted}${COLORS.reset}` : formatted;
  }

  private formatMeta(meta: Record<string, unknown>): string {
    const formatted = JSON.stringify(meta);
    return this.colorize ? `${COLORS.dim}${formatted}${COLORS.reset}` : formatted;
  }

  private formatError(error: { name: string; message: string; stack?: string }): string {
    const lines: string[] = [];

    lines.push(`${error.name}: ${error.message}`);

    if (error.stack) {
      lines.push(error.stack);
    }

    const formatted = lines.join('\n');
    return this.colorize ? `${COLORS.red}${formatted}${COLORS.reset}` : formatted;
  }
}
