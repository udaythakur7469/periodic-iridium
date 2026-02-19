import { RedactionConfig } from '../core/types';

/**
 * Redact sensitive data from objects based on path configuration
 */
export function redactPaths(
  obj: Record<string, unknown>,
  config: RedactionConfig
): Record<string, unknown> {
  if (!config.paths || config.paths.length === 0) {
    return obj;
  }

  const censor = config.censor ?? '[REDACTED]';
  const result = shallowClone(obj);

  for (const path of config.paths) {
    redactPath(result, path, censor);
  }

  return result;
}

/**
 * Shallow clone an object
 */
function shallowClone(obj: Record<string, unknown>): Record<string, unknown> {
  return { ...obj };
}

/**
 * Redact a specific path in an object (supports nested paths with dot notation)
 */
function redactPath(obj: Record<string, unknown>, path: string, censor: string): void {
  const parts = path.split('.');
  let current: Record<string, unknown> = obj;

  for (let i = 0; i < parts.length - 1; i++) {
    const part = parts[i];
    const next = current[part];

    if (typeof next !== 'object' || next === null) {
      return; // Path doesn't exist, skip
    }

    // Clone nested objects to avoid mutating shared references
    if (!isOwnProperty(current, part)) {
      return;
    }

    current[part] = { ...(next as Record<string, unknown>) };
    current = current[part] as Record<string, unknown>;
  }

  const finalKey = parts[parts.length - 1];
  if (isOwnProperty(current, finalKey)) {
    current[finalKey] = censor;
  }
}

/**
 * Check if object has own property (type-safe)
 */
function isOwnProperty(obj: Record<string, unknown>, key: string): boolean {
  return Object.prototype.hasOwnProperty.call(obj, key);
}
