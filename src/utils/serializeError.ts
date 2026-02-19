import { SerializedError } from '../core/types';

/**
 * Safely serialize an Error object
 * Handles circular references and extracts key properties
 */
export function serializeError(error: unknown): SerializedError {
  if (error instanceof Error) {
    return {
      name: error.name,
      message: error.message,
      stack: error.stack,
    };
  }

  // Handle non-Error objects
  if (typeof error === 'object' && error !== null) {
    const obj = error as Record<string, unknown>;
    return {
      name: String(obj.name ?? 'Error'),
      message: String(obj.message ?? 'Unknown error'),
      stack: typeof obj.stack === 'string' ? obj.stack : undefined,
    };
  }

  // Handle primitives
  return {
    name: 'Error',
    message: String(error),
  };
}

/**
 * Check if value is an Error-like object
 */
export function isErrorLike(value: unknown): boolean {
  return (
    value instanceof Error || (typeof value === 'object' && value !== null && 'message' in value)
  );
}
