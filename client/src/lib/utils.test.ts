import { describe, it, expect } from 'vitest';
import { cn, initials, colorIndex } from './utils';

describe('cn', () => {
  it('merges conflicting tailwind classes, last wins', () => {
    expect(cn('p-2', 'p-4')).toBe('p-4');
  });
  it('ignores falsy values', () => {
    expect(cn('text-sm', false, undefined, 'font-bold')).toBe('text-sm font-bold');
  });
});

describe('initials', () => {
  it('builds up to two initials', () => {
    expect(initials('Jane Cooper')).toBe('JC');
    expect(initials('Aarav')).toBe('A');
  });
  it('falls back to ? for empty input', () => {
    expect(initials('')).toBe('?');
    expect(initials(null)).toBe('?');
  });
});

describe('colorIndex', () => {
  it('is deterministic and within 1..5', () => {
    const a = colorIndex('meeting-1');
    expect(a).toBe(colorIndex('meeting-1'));
    expect(a).toBeGreaterThanOrEqual(1);
    expect(a).toBeLessThanOrEqual(5);
  });
});
