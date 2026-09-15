/**
 * Small, dependency-free localStorage helpers with validation and logged
 * failures (no silent empty catches). Every persisted read runs through a
 * validator so a corrupt or stale-shaped value falls back to a known default
 * instead of flowing into typed code as-is.
 */

/** A validator narrows unknown JSON to T, or returns null if the shape is wrong. */
export type Validator<T> = (value: unknown) => T | null;

/**
 * Read + JSON.parse + validate a localStorage key. Returns `fallback` if the
 * key is missing, unparseable, or fails validation. Failures are logged (warn),
 * never swallowed silently.
 */
export function readJson<T>(key: string, validate: Validator<T>, fallback: T): T {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(key);
  } catch (err) {
    console.warn(`[storage] read failed for "${key}":`, err);
    return fallback;
  }
  if (raw === null) return fallback;

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch (err) {
    console.warn(`[storage] JSON.parse failed for "${key}"; using fallback:`, err);
    return fallback;
  }

  const validated = validate(parsed);
  if (validated === null) {
    console.warn(`[storage] value at "${key}" failed validation; using fallback`);
    return fallback;
  }
  return validated;
}

/** JSON.stringify + write a localStorage key. Failures are logged, not thrown. */
export function writeJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.warn(`[storage] write failed for "${key}":`, err);
  }
}

/** Remove a key, logging (not swallowing) any failure. */
export function removeKey(key: string): void {
  try {
    localStorage.removeItem(key);
  } catch (err) {
    console.warn(`[storage] remove failed for "${key}":`, err);
  }
}

// --- Reusable validators -------------------------------------------------

/** Accepts any array (elements are trusted to match T; use for arrays of records). */
export function isArrayOf<T>(): Validator<T[]> {
  return (v: unknown) => (Array.isArray(v) ? (v as T[]) : null);
}

/** Accepts a non-null object (record-like). */
export function isObject<T extends object>(): Validator<T> {
  return (v: unknown) => (v !== null && typeof v === 'object' && !Array.isArray(v) ? (v as T) : null);
}

/** Accepts a plain string. */
export const isString: Validator<string> = (v: unknown) => (typeof v === 'string' ? v : null);
