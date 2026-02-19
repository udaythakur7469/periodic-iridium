import {
  createLogger,
  ConsoleTransport,
  MemoryTransport,
  JsonFormatter,
  PrettyFormatter,
  addFieldsProcessor,
  addCorrelationIdProcessor,
} from "../src";

/**
 * Example 1: Basic Usage
 */
function example1_basicUsage(): void {
  console.log("\n=== Example 1: Basic Usage ===\n");

  const logger = createLogger({
    level: "info",
    transports: [new ConsoleTransport()],
  });

  logger.debug("This will not appear (level is info)");
  logger.info("Application started");
  logger.warn("Low memory warning");
  logger.error("Connection failed");
  logger.fatal("System shutdown");
}

/**
 * Example 2: Structured Logging with Metadata
 */
function example2_structuredLogging(): void {
  console.log("\n=== Example 2: Structured Logging ===\n");

  const logger = createLogger({
    level: "info",
    transports: [new ConsoleTransport()],
  });

  logger.info("User logged in", {
    userId: "user_123",
    email: "john@example.com",
    ipAddress: "192.168.1.1",
  });

  logger.error("Payment failed", {
    userId: "user_456",
    amount: 99.99,
    currency: "USD",
    reason: "insufficient_funds",
  });
}

/**
 * Example 3: Error Logging
 */
function example3_errorLogging(): void {
  console.log("\n=== Example 3: Error Logging ===\n");

  const logger = createLogger({
    level: "info",
    transports: [new ConsoleTransport()],
  });

  try {
    throw new Error("Database connection failed");
  } catch (error) {
    logger.error("Failed to connect to database", { error });
  }
}

/**
 * Example 4: Child Loggers with Context
 */
function example4_childLoggers(): void {
  console.log("\n=== Example 4: Child Loggers ===\n");

  const logger = createLogger({
    level: "info",
    transports: [new ConsoleTransport()],
  });

  // Create a child logger for a specific request
  const requestLogger = logger.child({
    requestId: "req_123",
    userId: "user_456",
  });

  requestLogger.info("Request started");
  requestLogger.info("Processing payment");
  requestLogger.info("Request completed");
}

/**
 * Example 5: Multiple Transports
 */
function example5_multipleTransports(): void {
  console.log("\n=== Example 5: Multiple Transports ===\n");

  const memory = new MemoryTransport();

  const logger = createLogger({
    level: "info",
    transports: [new ConsoleTransport(), memory],
  });

  logger.info("Logged to both console and memory");

  console.log(`Memory transport has ${memory.count()} records`);
}

/**
 * Example 6: JSON Formatting
 */
function example6_jsonFormatting(): void {
  console.log("\n=== Example 6: JSON Formatting ===\n");

  const logger = createLogger({
    level: "info",
    transports: [
      new ConsoleTransport({
        formatter: new JsonFormatter(),
      }),
    ],
  });

  logger.info("JSON formatted log", {
    service: "api",
    version: "1.0.0",
  });
}

/**
 * Example 7: Custom Processors
 */
function example7_processors(): void {
  console.log("\n=== Example 7: Custom Processors ===\n");

  const logger = createLogger({
    level: "info",
    transports: [new ConsoleTransport()],
    processors: [
      addFieldsProcessor({ environment: "production", service: "api" }),
      addCorrelationIdProcessor(() => Math.random().toString(36).substring(7)),
    ],
  });

  logger.info("Log with processors");
}

/**
 * Example 8: Sensitive Data Redaction
 */
function example8_redaction(): void {
  console.log("\n=== Example 8: Redaction ===\n");

  const logger = createLogger({
    level: "info",
    transports: [new ConsoleTransport()],
    redact: {
      paths: ["password", "apiKey", "user.ssn"],
      censor: "***REDACTED***",
    },
  });

  logger.info("User registration", {
    username: "john_doe",
    password: "super_secret_123",
    apiKey: "sk_live_1234567890",
    user: {
      name: "John Doe",
      ssn: "123-45-6789",
    },
  });
}

/**
 * Example 9: Error Handling
 */
function example9_errorHandling(): void {
  console.log("\n=== Example 9: Error Handling ===\n");

  const logger = createLogger({
    level: "info",
    transports: [new ConsoleTransport()],
    onError: (error) => {
      console.error("Logger error:", error);
    },
  });

  logger.info("Application running with error handler");
}

/**
 * Example 10: Deterministic Testing
 */
function example10_deterministicTesting(): void {
  console.log("\n=== Example 10: Deterministic Testing ===\n");

  const memory = new MemoryTransport();
  const fixedTime = "2024-01-01T00:00:00.000Z";

  const logger = createLogger({
    level: "info",
    transports: [memory],
    clock: () => fixedTime,
  });

  logger.info("Test log");

  const records = memory.getRecords();
  console.log("Timestamp:", records[0].timestamp);
  console.log("Is deterministic:", records[0].timestamp === fixedTime);
}

/**
 * Run all examples
 */
function runExamples(): void {
  console.log("\n🎯 Iridium Logger Examples\n");

  example1_basicUsage();
  example2_structuredLogging();
  example3_errorLogging();
  example4_childLoggers();
  example5_multipleTransports();
  example6_jsonFormatting();
  example7_processors();
  example8_redaction();
  example9_errorHandling();
  example10_deterministicTesting();

  console.log("\n✅ All examples completed\n");
}

// Run if executed directly
if (require.main === module) {
  runExamples();
}

export { runExamples };
