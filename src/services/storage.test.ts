import { describe, it, expect, beforeEach, vi } from 'vitest';
import { readJson, writeJson, removeKey, isArrayOf, isObject, isString } from './storage';

beforeEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
});

describe('storage.readJson', () => {
  it('returns the fallback when the key is missing', () => {
    expect(readJson('missing', isString, 'fb')).toBe('fb');
  });

  it('returns the fallback and warns on unparseable JSON', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    localStorage.setItem('k', '{not json');
    expect(readJson('k', isObject(), { a: 1 })).toEqual({ a: 1 });
    expect(warn).toHaveBeenCalled();
  });

  it('returns the fallback and warns when validation fails', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    localStorage.setItem('k', JSON.stringify('a string'));
    // Expecting an array, got a string -> fallback
    expect(readJson('k', isArrayOf<number>(), [])).toEqual([]);
    expect(warn).toHaveBeenCalled();
  });

  it('returns the parsed value when validation passes', () => {
    localStorage.setItem('k', JSON.stringify([1, 2, 3]));
    expect(readJson('k', isArrayOf<number>(), [])).toEqual([1, 2, 3]);
  });
});

describe('storage.writeJson / removeKey', () => {
  it('round-trips a value', () => {
    writeJson('k', { x: 1 });
    expect(readJson('k', isObject<{ x: number }>(), { x: 0 })).toEqual({ x: 1 });
  });

  it('removeKey deletes the key', () => {
    writeJson('k', 5);
    removeKey('k');
    expect(localStorage.getItem('k')).toBeNull();
  });
});

describe('validators', () => {
  it('isObject rejects arrays and null', () => {
    const v = isObject();
    expect(v([])).toBeNull();
    expect(v(null)).toBeNull();
    expect(v({ a: 1 })).toEqual({ a: 1 });
  });

  it('isArrayOf rejects non-arrays', () => {
    const v = isArrayOf<number>();
    expect(v({})).toBeNull();
    expect(v([1])).toEqual([1]);
  });
});
