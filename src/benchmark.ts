import { createLogger, MemoryTransport } from './index';
import type { LogRecord } from './core/types';

/**
 * Simple benchmark utility
 */
function benchmark(name: string, fn: () => void, iterations: number): void {
  const start = performance.now();

  for (let i = 0; i < iterations; i++) {
    fn();
  }

  const end = performance.now();
  const duration = end - start;
  const opsPerSec = Math.round((iterations / duration) * 1000);

  console.log(`${name}: ${opsPerSec.toLocaleString()} ops/sec`);
}

/**
 * Run benchmarks
 */
function runBenchmarks(): void {
  const iterations = 100000;

  console.log('\n📊 Iridium Logger Benchmarks\n');
  console.log(`Iterations: ${iterations.toLocaleString()}\n`);

  // Benchmark 1: Disabled logs (filtered out)
  const disabledLogger = createLogger({
    level: 'error',
    transports: [new MemoryTransport()],
  });

  benchmark('Disabled logs (filtered)', () => disabledLogger.debug('test message'), iterations);

  // Benchmark 2: Active logs (memory transport)
  const memoryLogger = createLogger({
    level: 'info',
    transports: [new MemoryTransport()],
  });

  benchmark('Active logs (memory)', () => memoryLogger.info('test message'), iterations);

  // Benchmark 3: Active logs with metadata
  benchmark(
    'Active logs with metadata',
    () => memoryLogger.info('test message', { userId: '123', action: 'test' }),
    iterations
  );

  // Benchmark 4: Child logger
  const childLogger = memoryLogger.child({ requestId: '123' });

  benchmark('Child logger', () => childLogger.info('test message'), iterations);

  // Benchmark 5: Multi-transport
  const multiLogger = createLogger({
    level: 'info',
    transports: [new MemoryTransport(), new MemoryTransport()],
  });

  benchmark('Multi-transport (2x)', () => multiLogger.info('test message'), iterations);

  // Benchmark 6: With processor
  const processedLogger = createLogger({
    level: 'info',
    transports: [new MemoryTransport()],
    processors: [
      (record: LogRecord) => ({
        ...record,
        meta: { ...record.meta, processed: true },
      }),
    ],
  });

  benchmark('With processor', () => processedLogger.info('test message'), iterations);

  // Benchmark 7: With redaction
  const redactedLogger = createLogger({
    level: 'info',
    transports: [new MemoryTransport()],
    redact: {
      paths: ['password', 'secret'],
    },
  });

  benchmark(
    'With redaction',
    () =>
      redactedLogger.info('test message', {
        password: 'secret',
        data: 'public',
      }),
    iterations
  );

  console.log('\n✅ Benchmarks complete\n');
}

// Run if executed directly
if (require.main === module) {
  runBenchmarks();
}

export { runBenchmarks };
