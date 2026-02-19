# Contributing to Periodic Iridium

First off, thank you for considering contributing to Iridium! It's people like you that make Iridium a production-grade logging library.

---

## 📜 Code of Conduct

This project and everyone participating in it is governed by our Code of Conduct. By participating, you are expected to uphold this code. Please report unacceptable behavior to the project maintainers.

---

## 🎯 How Can I Contribute?

### Reporting Bugs

Before creating bug reports, please check the [existing issues](https://github.com/YOUR_USERNAME/periodic-iridium/issues) to avoid duplicates.

When creating a bug report, please include:

- **Clear and descriptive title**
- **Exact steps to reproduce the problem**
- **Expected behavior**
- **Actual behavior**
- **Code examples** (minimal reproducible example)
- **Environment details**:
  - Node.js version (`node --version`)
  - npm version (`npm --version`)
  - Operating System
  - @periodic/iridium version

**Example Bug Report:**

```markdown
### Bug: Child logger mutates parent context

**Steps to Reproduce:**
1. Create parent logger with context
2. Create child logger
3. Log from parent

**Expected:** Parent logs should not include child context
**Actual:** Parent context is mutated

**Environment:**
- Node.js: v20.10.0
- @periodic/iridium: v0.1.0
- OS: macOS 14.2

**Code:**
```typescript
const parent = logger.child({ a: 1 });
const child = parent.child({ b: 2 });
parent.info('test'); // Shows { a: 1, b: 2 } instead of { a: 1 }
```
```

---

### Suggesting Enhancements

Enhancement suggestions are tracked as GitHub issues. When creating an enhancement suggestion, please include:

- **Clear and descriptive title**
- **Detailed description** of the suggested enhancement
- **Explain why this would be useful** to most users
- **List examples** of how it would be used
- **Possible implementation** (if you have ideas)

**Example Enhancement:**

```markdown
### Feature Request: File Transport

**Problem:**
Users need to log to files for persistence and log rotation.

**Proposed Solution:**
Add FileTransport with:
- File path configuration
- Automatic log rotation
- Size-based rotation
- Date-based rotation

**Use Cases:**
1. Production apps needing persistent logs
2. Debug file generation
3. Audit trail requirements

**API Example:**
```typescript
new FileTransport({
  path: './logs/app.log',
  maxSize: '10MB',
  maxFiles: 5
})
```
```

---

### Pull Requests

We actively welcome your pull requests!

**Before submitting:**

1. Check if there's an existing issue for your change
2. Fork the repo and create your branch from `main`
3. Add tests for new functionality
4. Update documentation
5. Ensure all tests pass
6. Follow the code style guidelines

**PR Process:**

1. **Fork & Clone**
   ```bash
   git clone https://github.com/YOUR_USERNAME/periodic-iridium.git
   cd periodic-iridium
   npm install
   ```

2. **Create Branch**
   ```bash
   git checkout -b feature/my-new-feature
   # or
   git checkout -b fix/bug-description
   ```

3. **Make Changes**
   - Write code
   - Add tests
   - Update documentation

4. **Test & Lint**
   ```bash
   npm test
   npm run lint
   npm run format
   ```

5. **Commit**
   ```bash
   git commit -m "feat: add file transport"
   # or
   git commit -m "fix: prevent context mutation in child loggers"
   ```

6. **Push & Create PR**
   ```bash
   git push origin feature/my-new-feature
   ```

7. **Fill out PR template** with:
   - Description of changes
   - Related issue number
   - Testing done
   - Screenshots (if applicable)

---

## 🏗️ Development Setup

### Prerequisites

- Node.js >= 18.0.0
- npm >= 9.0.0

### Setup

```bash
# Clone your fork
git clone https://github.com/YOUR_USERNAME/periodic-iridium.git
cd periodic-iridium

# Install dependencies
npm install

# Run tests
npm test

# Build
npm run build
```

### Available Scripts

```bash
npm test              # Run tests once
npm run test:watch    # Run tests in watch mode
npm run test:coverage # Run tests with coverage
npm run lint          # Check linting
npm run lint:fix      # Fix linting issues
npm run format        # Format code
npm run format:check  # Check formatting
npm run build         # Build all (CJS + ESM + types)
npm run clean         # Clean build artifacts
npm run benchmark     # Run performance benchmarks
```

---

## 📐 Code Style Guidelines

### TypeScript

We use **strict TypeScript** mode. Follow these guidelines:

✅ **Do:**
```typescript
// Explicit return types
function buildRecord(level: LogLevel): LogRecord {
  return { level, message: '' };
}

// Interfaces for public APIs
export interface Transport {
  log(record: LogRecord): void | Promise<void>;
}

// Const assertions for readonly data
const LEVELS = ['debug', 'info', 'warn'] as const;
```

❌ **Don't:**
```typescript
// Avoid 'any'
function process(data: any) { } // BAD

// Avoid implicit returns
function buildRecord(level) { // BAD - no type
  return { level };
}

// Avoid non-null assertions unless necessary
const value = obj.prop!; // Prefer optional chaining
```

### Naming Conventions

- **Classes**: PascalCase (`ConsoleTransport`, `Logger`)
- **Interfaces**: PascalCase (`LogRecord`, `Transport`)
- **Functions**: camelCase (`createLogger`, `buildRecord`)
- **Constants**: UPPER_SNAKE_CASE (`LOG_LEVELS`, `DEFAULT_TTL`)
- **Private members**: prefix with `_` (`_dispatch`, `_level`)

### Code Organization

```typescript
// 1. Imports (external, then internal)
import { EventEmitter } from 'events';
import { LogRecord } from './types';

// 2. Constants
const DEFAULT_LEVEL = 'info';

// 3. Interfaces/Types
interface Options {
  level?: LogLevel;
}

// 4. Implementation
export class Logger {
  // Constructor
  // Public methods
  // Private methods
}
```

### Comments

```typescript
// Good: Explain WHY, not WHAT
// Use numeric comparison for performance
if (LogLevelValue[level] >= LogLevelValue[this.level]) {
  
// Bad: Explaining obvious code
// Check if level is greater than or equal
if (LogLevelValue[level] >= LogLevelValue[this.level]) {
```

---

## 🧪 Testing Guidelines

### Test Structure

```typescript
describe('Feature Name', () => {
  describe('Specific Functionality', () => {
    let logger: Logger;
    let transport: MemoryTransport;

    beforeEach(() => {
      transport = new MemoryTransport();
      logger = createLogger({ transports: [transport] });
    });

    it('should do something specific', () => {
      // Arrange
      const input = 'test';
      
      // Act
      logger.info(input);
      
      // Assert
      expect(transport.count()).toBe(1);
      expect(transport.getRecords()[0].message).toBe(input);
    });
  });
});
```

### Test Coverage

- Aim for **80%+ coverage**
- Test both happy paths and edge cases
- Test error conditions
- Test boundary conditions

### Use MemoryTransport for Testing

```typescript
// Good: Use MemoryTransport
const transport = new MemoryTransport();
const logger = createLogger({ transports: [transport] });

logger.info('test');
expect(transport.count()).toBe(1);

// Avoid: Mocking the logger
jest.spyOn(logger, 'info'); // Not necessary
```

---

## 🏛️ Architecture Principles

These principles are **non-negotiable**:

### 1. **No Global State**
```typescript
// ❌ Bad
let globalLogger: Logger;

// ✅ Good
export function createLogger(config: LoggerConfig): Logger {
  return new Logger(config);
}
```

### 2. **Immutable Context**
```typescript
// ❌ Bad
child.context = { ...parent.context, ...childContext }; // Mutation

// ✅ Good
const context = { ...parent.context, ...childContext };
```

### 3. **Never Throw from Logging Methods**
```typescript
// ❌ Bad
public info(message: string): void {
  if (!message) throw new Error('Message required');
}

// ✅ Good
public info(message: string): void {
  try {
    // Log
  } catch (error) {
    this.handleError(error);
  }
}
```

### 4. **Core is Transport-Agnostic**
```typescript
// ❌ Bad - Core knows about console
class Logger {
  log() {
    console.log(message); // Coupled
  }
}

// ✅ Good - Core uses transport interface
class Logger {
  log() {
    this.transport.log(record); // Decoupled
  }
}
```

### 5. **Interface-Driven Extensibility**
```typescript
// ✅ Good
export interface Transport {
  log(record: LogRecord): void | Promise<void>;
}

// Users can implement custom transports
class MyTransport implements Transport {
  log(record: LogRecord): void {
    // Custom implementation
  }
}
```

---

## 📊 Performance Considerations

### Early Returns
```typescript
// ✅ Good - Early exit for filtered logs
if (!shouldLog(level, this.level)) {
  return; // No work done
}
```

### Avoid Allocations in Hot Paths
```typescript
// ❌ Bad
logger.info('test', { ...defaultMeta, ...customMeta }); // Always allocates

// ✅ Good
if (shouldLog('info', this.level)) {
  const meta = { ...defaultMeta, ...customMeta }; // Only if needed
}
```

### Defer Expensive Work
```typescript
// ✅ Good - Stringify only in transports
class ConsoleTransport {
  log(record: LogRecord) {
    console.log(JSON.stringify(record)); // Only here
  }
}
```

---

## 📝 Commit Message Guidelines

We follow [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>(<scope>): <subject>

<body>

<footer>
```

**Types:**
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation only
- `style`: Code style (formatting, missing semicolons, etc.)
- `refactor`: Code change that neither fixes a bug nor adds a feature
- `perf`: Performance improvement
- `test`: Adding or updating tests
- `chore`: Maintenance tasks

**Examples:**
```
feat(transports): add file transport with rotation

Add FileTransport that supports:
- Size-based rotation
- Date-based rotation
- Compression

Closes #42
```

```
fix(logger): prevent context mutation in child loggers

Child loggers were mutating parent context due to shared reference.
Now creates new object for each child.

Fixes #38
```

---

## 🔍 Code Review Process

All submissions require review. We follow these guidelines:

### For Reviewers

- Be kind and constructive
- Ask questions, don't demand changes
- Explain reasoning
- Approve small PRs quickly
- Request changes when necessary

### For Contributors

- Respond to all comments
- Ask questions if unclear
- Update PR based on feedback
- Mark conversations as resolved
- Be patient

---

## 📚 Documentation

### Update README

When adding features:
- Add to feature list
- Add API documentation
- Add usage example
- Update table of contents

### Update CHANGELOG

Follow format:
```markdown
## [Unreleased]

### Added
- File transport with log rotation

### Fixed
- Child logger context mutation
```

### Add JSDoc Comments

```typescript
/**
 * Create a new logger instance
 * 
 * @param config - Logger configuration
 * @returns Configured logger instance
 * 
 * @example
 * ```typescript
 * const logger = createLogger({
 *   level: 'info',
 *   transports: [new ConsoleTransport()]
 * });
 * ```
 */
export function createLogger(config: LoggerConfig): Logger {
  return new Logger(config);
}
```

---

## ❓ Questions?

- **General questions**: Open a [Discussion](https://github.com/YOUR_USERNAME/periodic-iridium/discussions)
- **Bug reports**: Open an [Issue](https://github.com/YOUR_USERNAME/periodic-iridium/issues)
- **Security issues**: Email maintainers directly

---

## 🎉 Recognition

Contributors will be:
- Listed in CHANGELOG
- Mentioned in release notes
- Added to README contributors section (if significant contribution)

---

**Thank you for contributing to Iridium! 🙏**

Your contributions make this project better for everyone.