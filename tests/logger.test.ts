import {
  Logger,
  createLogger,
  MemoryTransport,
  ConsoleTransport,
  JsonFormatter,
} from "../src";
import type { LogRecord, LogProcessor } from "../src";

describe("Iridium Logger", () => {
  describe("Logger Creation", () => {
    it("should create logger with default config", () => {
      const logger = createLogger();
      expect(logger).toBeInstanceOf(Logger);
    });

    it("should create logger with custom level", () => {
      const transport = new MemoryTransport();
      const logger = createLogger({
        level: "warn",
        transports: [transport],
      });

      logger.info("test");
      logger.warn("test");

      expect(transport.count()).toBe(1);
      expect(transport.getRecords()[0].level).toBe("warn");
    });
  });

  describe("Log Levels", () => {
    let transport: MemoryTransport;
    let logger: Logger;

    beforeEach(() => {
      transport = new MemoryTransport();
      logger = createLogger({
        level: "debug",
        transports: [transport],
      });
    });

    it("should log debug messages", () => {
      logger.debug("debug message");
      expect(transport.count()).toBe(1);
      expect(transport.getRecords()[0].level).toBe("debug");
    });

    it("should log info messages", () => {
      logger.info("info message");
      expect(transport.count()).toBe(1);
      expect(transport.getRecords()[0].level).toBe("info");
    });

    it("should log warn messages", () => {
      logger.warn("warn message");
      expect(transport.count()).toBe(1);
      expect(transport.getRecords()[0].level).toBe("warn");
    });

    it("should log error messages", () => {
      logger.error("error message");
      expect(transport.count()).toBe(1);
      expect(transport.getRecords()[0].level).toBe("error");
    });

    it("should log fatal messages", () => {
      logger.fatal("fatal message");
      expect(transport.count()).toBe(1);
      expect(transport.getRecords()[0].level).toBe("fatal");
    });
  });

  describe("Level Filtering", () => {
    it("should filter logs below configured level", () => {
      const transport = new MemoryTransport();
      const logger = createLogger({
        level: "warn",
        transports: [transport],
      });

      logger.debug("should not appear");
      logger.info("should not appear");
      logger.warn("should appear");
      logger.error("should appear");

      expect(transport.count()).toBe(2);
      expect(transport.getRecordsByLevel("warn").length).toBe(1);
      expect(transport.getRecordsByLevel("error").length).toBe(1);
    });
  });

  describe("Metadata", () => {
    it("should include metadata in log records", () => {
      const transport = new MemoryTransport();
      const logger = createLogger({ transports: [transport] });

      logger.info("test", { userId: "123", action: "login" });

      const record = transport.getRecords()[0];
      expect(record.meta).toEqual({ userId: "123", action: "login" });
    });

    it("should handle empty metadata", () => {
      const transport = new MemoryTransport();
      const logger = createLogger({ transports: [transport] });

      logger.info("test", {});

      const record = transport.getRecords()[0];
      expect(record.meta).toBeUndefined();
    });
  });

  describe("Error Serialization", () => {
    it("should serialize Error objects", () => {
      const transport = new MemoryTransport();
      const logger = createLogger({ transports: [transport] });

      const error = new Error("Test error");
      logger.error("error occurred", { error });

      const record = transport.getRecords()[0];
      expect(record.error).toBeDefined();
      expect(record.error?.name).toBe("Error");
      expect(record.error?.message).toBe("Test error");
      expect(record.error?.stack).toBeDefined();
    });

    it("should handle custom error types", () => {
      const transport = new MemoryTransport();
      const logger = createLogger({ transports: [transport] });

      class CustomError extends Error {
        constructor(message: string) {
          super(message);
          this.name = "CustomError";
        }
      }

      const error = new CustomError("Custom error");
      logger.error("error occurred", { error });

      const record = transport.getRecords()[0];
      expect(record.error?.name).toBe("CustomError");
      expect(record.error?.message).toBe("Custom error");
    });
  });

  describe("Child Loggers", () => {
    it("should create child logger with context", () => {
      const transport = new MemoryTransport();
      const logger = createLogger({ transports: [transport] });

      const child = logger.child({ requestId: "123" });
      child.info("test");

      const record = transport.getRecords()[0];
      expect(record.context).toEqual({ requestId: "123" });
    });

    it("should merge parent and child context", () => {
      const transport = new MemoryTransport();
      const logger = createLogger({ transports: [transport] });

      const parent = logger.child({ service: "api" });
      const child = parent.child({ requestId: "123" });

      child.info("test");

      const record = transport.getRecords()[0];
      expect(record.context).toEqual({ service: "api", requestId: "123" });
    });

    it("should not mutate parent context", () => {
      const transport = new MemoryTransport();
      const logger = createLogger({ transports: [transport] });

      const parent = logger.child({ a: 1 });
      const child = parent.child({ b: 2 });

      parent.info("parent");
      child.info("child");

      const records = transport.getRecords();
      expect(records[0].context).toEqual({ a: 1 });
      expect(records[1].context).toEqual({ a: 1, b: 2 });
    });

    it("should inherit log level from parent", () => {
      const transport = new MemoryTransport();
      const logger = createLogger({
        level: "warn",
        transports: [transport],
      });

      const child = logger.child({ requestId: "123" });

      child.info("should not appear");
      child.warn("should appear");

      expect(transport.count()).toBe(1);
    });
  });

  describe("Processors", () => {
    it("should apply processors to log records", () => {
      const transport = new MemoryTransport();
      const processor: LogProcessor = (record) => ({
        ...record,
        meta: {
          ...record.meta,
          processed: true,
        },
      });

      const logger = createLogger({
        transports: [transport],
        processors: [processor],
      });

      logger.info("test");

      const record = transport.getRecords()[0];
      expect(record.meta?.processed).toBe(true);
    });

    it("should apply multiple processors in order", () => {
      const transport = new MemoryTransport();
      const processor1: LogProcessor = (record) => ({
        ...record,
        meta: { ...record.meta, step: 1 },
      });
      const processor2: LogProcessor = (record) => ({
        ...record,
        meta: { ...record.meta, step: 2 },
      });

      const logger = createLogger({
        transports: [transport],
        processors: [processor1, processor2],
      });

      logger.info("test");

      const record = transport.getRecords()[0];
      expect(record.meta?.step).toBe(2);
    });
  });

  describe("Redaction", () => {
    it("should redact configured paths", () => {
      const transport = new MemoryTransport();
      const logger = createLogger({
        transports: [transport],
        redact: {
          paths: ["password", "secret"],
        },
      });

      logger.info("test", { password: "secret123", secret: "hidden" });

      const record = transport.getRecords()[0];
      expect(record.meta?.password).toBe("[REDACTED]");
      expect(record.meta?.secret).toBe("[REDACTED]");
    });

    it("should redact nested paths", () => {
      const transport = new MemoryTransport();
      const logger = createLogger({
        transports: [transport],
        redact: {
          paths: ["user.password"],
        },
      });

      logger.info("test", {
        user: { password: "secret", name: "john" },
      });

      const record = transport.getRecords()[0];
      const user = record.meta?.user as Record<string, unknown>;
      expect(user.password).toBe("[REDACTED]");
      expect(user.name).toBe("john");
    });

    it("should use custom censor value", () => {
      const transport = new MemoryTransport();
      const logger = createLogger({
        transports: [transport],
        redact: {
          paths: ["apiKey"],
          censor: "***",
        },
      });

      logger.info("test", { apiKey: "secret" });

      const record = transport.getRecords()[0];
      expect(record.meta?.apiKey).toBe("***");
    });
  });

  describe("Timestamp", () => {
    it("should include ISO timestamp by default", () => {
      const transport = new MemoryTransport();
      const logger = createLogger({ transports: [transport] });

      logger.info("test");

      const record = transport.getRecords()[0];
      expect(record.timestamp).toMatch(
        /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/,
      );
    });

    it("should use custom clock function", () => {
      const transport = new MemoryTransport();
      const clock = jest.fn(() => "2024-01-01T00:00:00.000Z");

      const logger = createLogger({
        transports: [transport],
        clock,
      });

      logger.info("test");

      const record = transport.getRecords()[0];
      expect(record.timestamp).toBe("2024-01-01T00:00:00.000Z");
      expect(clock).toHaveBeenCalled();
    });
  });

  describe("Multiple Transports", () => {
    it("should send logs to all transports", () => {
      const transport1 = new MemoryTransport();
      const transport2 = new MemoryTransport();

      const logger = createLogger({
        transports: [transport1, transport2],
      });

      logger.info("test");

      expect(transport1.count()).toBe(1);
      expect(transport2.count()).toBe(1);
    });

    it("should continue if one transport fails", () => {
      const transport1 = new MemoryTransport();
      const transport2 = new MemoryTransport();

      // Override log to throw error
      transport1.log = () => {
        throw new Error("Transport failure");
      };

      const logger = createLogger({
        transports: [transport1, transport2],
      });

      logger.info("test");

      expect(transport2.count()).toBe(1);
    });
  });

  describe("Error Handling", () => {
    it("should not throw on transport errors", () => {
      const transport = new MemoryTransport();
      transport.log = () => {
        throw new Error("Transport error");
      };

      const logger = createLogger({ transports: [transport] });

      expect(() => logger.info("test")).not.toThrow();
    });

    it("should call onError handler for transport errors", () => {
      const transport = new MemoryTransport();
      transport.log = () => {
        throw new Error("Transport error");
      };

      const onError = jest.fn();
      const logger = createLogger({
        transports: [transport],
        onError,
      });

      logger.info("test");

      expect(onError).toHaveBeenCalled();
    });

    it("should not throw even if onError handler fails", () => {
      const transport = new MemoryTransport();
      transport.log = () => {
        throw new Error("Transport error");
      };

      const onError = () => {
        throw new Error("Handler error");
      };

      const logger = createLogger({
        transports: [transport],
        onError,
      });

      expect(() => logger.info("test")).not.toThrow();
    });
  });

  describe("Console Transport", () => {
    it("should create console transport", () => {
      const transport = new ConsoleTransport();
      expect(transport).toBeDefined();
    });

    it("should accept custom formatter", () => {
      const formatter = new JsonFormatter();
      const transport = new ConsoleTransport({ formatter });
      expect(transport).toBeDefined();
    });
  });
});
