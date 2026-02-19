# ⚡ Quick Start Guide

Get up and running with Periodic Iridium in 5 minutes!

---

## 📦 Installation

```bash
npm install @periodic/iridium
```

**No other dependencies required!** Iridium is dependency-free.

---

## 🚀 Basic Usage

### 1. Setup Your Logger

```typescript
import { createLogger, ConsoleTransport } from '@periodic/iridium';

const logger = createLogger({
  level: 'info',
  transports: [new ConsoleTransport()],
});
```

### 2. Start Logging

```typescript
logger.info('Application started');
logger.warn('Low memory detected', { available: '512MB' });
logger.error('Database connection failed', { host: 'db.example.com' });
```

### 3. Add Metadata

```typescript
logger.info('User logged in', {
  userId: 'user_123',
  email: 'john@example.com',
  ipAddress: '192.168.1.1',
});
```

---

## 🎯 Common Patterns

### Error Logging

```typescript
try {
  await connectToDatabase();
} catch (error) {
  logger.error('Database connection failed', { error });
}
```

### Child Loggers with Context

```typescript
// Create a child logger for each request
app.use((req, res, next) => {
  req.logger = logger.child({
    requestId: req.id,
    method: req.method,
    path: req.path,
  });
  next();
});

// Use request-specific logger
app.get('/api/users', (req, res) => {
  req.logger.info('Fetching users'); // Includes requestId, method, path
  res.json(users);
});
```

### JSON Output for Production

```typescript
import { JsonFormatter } from '@periodic/iridium';

const logger = createLogger({
  level: 'info',
  transports: [
    new ConsoleTransport({
      formatter: new JsonFormatter(),
    }),
  ],
});

logger.info('Production log');
// Output: {"timestamp":"2024-02-13T10:30:00.000Z","level":"info","message":"Production log"}
```

### Sensitive Data Redaction

```typescript
const logger = createLogger({
  level: 'info',
  transports: [new ConsoleTransport()],
  redact: {
    paths: ['password', 'apiKey', 'user.ssn'],
    censor: '[REDACTED]',
  },
});

logger.info('User registered', {
  username: 'john_doe',
  password: 'super_secret', // Will be redacted
  apiKey: 'sk_live_123',     // Will be redacted
});
```

### Add Environment Context

```typescript
import { addFieldsProcessor } from '@periodic/iridium';

const logger = createLogger({
  level: 'info',
  transports: [new ConsoleTransport()],
  processors: [
    addFieldsProcessor({
      environment: process.env.NODE_ENV,
      version: process.env.APP_VERSION,
      hostname: require('os').hostname(),
    }),
  ],
});

logger.info('Application started');
// Every log includes environment, version, hostname
```

---

## 🎨 Production Setup

### Complete Production Configuration

```typescript
import {
  createLogger,
  ConsoleTransport,
  JsonFormatter,
  addFieldsProcessor,
} from '@periodic/iridium';

const logger = createLogger({
  level: process.env.LOG_LEVEL || 'info',
  transports: [
    new ConsoleTransport({
      formatter: new JsonFormatter(),
      stderr: true, // error/fatal go to stderr
    }),
  ],
  processors: [
    addFieldsProcessor({
      service: 'api',
      environment: process.env.NODE_ENV,
      version: process.env.npm_package_version,
    }),
  ],
  redact: {
    paths: ['password', 'token', 'apiKey', 'secret'],
  },
  onError: (error) => {
    console.error('Logger error:', error);
  },
});

export default logger;
```

---

## 📊 Multiple Transports

```typescript
import { MemoryTransport } from '@periodic/iridium';

const memory = new MemoryTransport();

const logger = createLogger({
  level: 'info',
  transports: [
    new ConsoleTransport(),
    memory, // Also store in memory
  ],
});

logger.info('test');

// Later: check memory logs
console.log(`Logged ${memory.count()} records`);
console.log(memory.getRecords());
```

---

## 🧪 Testing with Memory Transport

```typescript
import { MemoryTransport } from '@periodic/iridium';

describe('My Service', () => {
  let logger;
  let memory;

  beforeEach(() => {
    memory = new MemoryTransport();
    logger = createLogger({
      level: 'debug',
      transports: [memory],
    });
  });

  it('should log user creation', () => {
    myService.createUser('john', logger);
    
    const logs = memory.getRecordsByLevel('info');
    expect(logs).toHaveLength(1);
    expect(logs[0].message).toBe('User created');
  });
});
```

---

## ⚡ Graceful Shutdown

```typescript
async function shutdown() {
  logger.info('Starting graceful shutdown');
  
  // Flush all async transports
  await logger.flush();
  
  process.exit(0);
}

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
```

---

## 📚 Next Steps

- Read the full [README](README.md) for advanced features
- Check [examples/usage.ts](examples/usage.ts) for 10 detailed examples
- See [SETUP.md](SETUP.md) for development and publishing guide
- Explore [API documentation](README.md#api-reference) for all options
- Run `npm run benchmark` to test performance

---

## 💡 Pro Tips

1. **Use child loggers** instead of adding context to every log
2. **Set level via environment variables** for different environments
3. **Redact sensitive data** by default in production
4. **Use JSON formatting** for log aggregation systems
5. **Add processors** for cross-cutting concerns (correlation IDs, metrics)
6. **Test with MemoryTransport** instead of mocking the logger

---

**Happy logging! 🎉**