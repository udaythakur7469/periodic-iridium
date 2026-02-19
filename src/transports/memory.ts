import { Transport, LogRecord } from '../core/types';

/**
 * Memory transport - stores logs in memory for testing
 */
export class MemoryTransport implements Transport {
  private readonly records: LogRecord[] = [];

  public log(record: LogRecord): void {
    // Deep clone to prevent mutations
    this.records.push(JSON.parse(JSON.stringify(record)));
  }

  /**
   * Get all logged records
   */
  public getRecords(): LogRecord[] {
    return [...this.records];
  }

  /**
   * Get records filtered by level
   */
  public getRecordsByLevel(level: string): LogRecord[] {
    return this.records.filter((r) => r.level === level);
  }

  /**
   * Clear all records
   */
  public clear(): void {
    this.records.length = 0;
  }

  /**
   * Get count of records
   */
  public count(): number {
    return this.records.length;
  }
}
