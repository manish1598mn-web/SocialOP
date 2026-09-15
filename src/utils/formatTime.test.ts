import { describe, it, expect } from 'vitest';
import { formatRelativeTime } from './formatTime';

describe('formatRelativeTime', () => {
  it('returns empty string for empty/nullish input', () => {
    expect(formatRelativeTime('')).toBe('');
    expect(formatRelativeTime(undefined)).toBe('');
    expect(formatRelativeTime(null)).toBe('');
  });

  it('formats recent ISO timestamps as "Just now"', () => {
    expect(formatRelativeTime(new Date().toISOString())).toBe('Just now');
  });

  it('formats minutes/hours/days ago', () => {
    const now = Date.now();
    expect(formatRelativeTime(now - 5 * 60 * 1000)).toBe('5m ago');
    expect(formatRelativeTime(now - 3 * 3600 * 1000)).toBe('3h ago');
    expect(formatRelativeTime(now - 2 * 86400 * 1000)).toBe('2d ago');
  });

  it('passes through legacy non-date labels unchanged', () => {
    expect(formatRelativeTime('Just now')).toBe('Just now');
    expect(formatRelativeTime('yesterday')).toBe('yesterday');
  });

  it('treats a future timestamp as "Just now"', () => {
    expect(formatRelativeTime(Date.now() + 60000)).toBe('Just now');
  });
});
