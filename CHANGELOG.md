# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Planned
- File transport for disk-based logging
- HTTP transport for remote logging services
- Syslog transport
- Log rotation capabilities
- Automatic log sampling for high-volume scenarios
- OpenTelemetry integration
- Metrics and observability hooks
- Log aggregation utilities
- Performance profiling hooks
- Contextual bindings for request tracing
- Advanced filtering predicates
- Custom serialization strategies
- Webhook transport for alerting

## [0.1.0] - 2025-02-13

### Added
- Initial release of @periodic/iridium
- Core Logger class with five log levels (debug, info, warn, error, fatal)
- Structured logging with first-class metadata support
- Child logger support with immutable context inheritance
- Level-based filtering with early drop optimization
- Error serialization for safe Error object handling
- TypeScript-first design with strict typing
- Zero dependencies on external logging libraries
- ESM + CJS dual package support

### Transports
- ConsoleTransport with stdout/stderr split
- MemoryTransport for testing and development
- Configurable output routing (error/fatal → stderr)

### Formatters
- PrettyFormatter with TTY-aware colorization
- JsonFormatter for structured output
- Auto-detection of TTY for color support
- Custom color schemes per log level

### Features
- Log record processors for extensibility
- Sensitive data redaction with path-based configuration
- Custom clock injection for deterministic testing
- Multiple transport support with parallel dispatch
- Error handling with onError callback
- Non-blocking async transport support
- Flush method for graceful shutdown
- Immutable context merging
- Tag-based metadata organization

### Performance
- Numeric level comparisons for fast filtering
- Early exit for filtered logs (minimal overhead)
- No stringification in core (deferred to transports)
- Minimal object allocations in hot paths
- Benchmark suite included

### Documentation
- Complete README with comprehensive examples
- API reference documentation
- Quick start guide
- Setup and contribution guidelines
- 10 usage examples covering all features
- Performance benchmarks and best practices

### Developer Experience
- Comprehensive test suite with 80%+ coverage
- Jest test configuration
- ESLint and Prettier setup
- GitHub Actions CI/CD pipeline
- Multiple Node.js version testing (18.x, 20.x, 22.x)
- TypeScript declaration files

### Architecture
- Framework-agnostic design (no Express coupling)
- No global state or side effects on import
- Library-safe for use in npm packages
- Clean separation of concerns
- Interface-driven extensibility
- No mutation of shared objects

[Unreleased]: https://github.com/yourusername/periodic-iridium/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/yourusername/periodic-iridium/releases/tag/v0.1.0