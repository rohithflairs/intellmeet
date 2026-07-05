import { randomInt } from 'crypto';

const ALPHABET = 'abcdefghijkmnpqrstuvwxyz'; // no ambiguous l/o
const DIGITS = '23456789';

function pick(source: string, n: number): string {
  let out = '';
  for (let i = 0; i < n; i++) out += source[randomInt(source.length)];
  return out;
}

/** Generate a human-friendly meeting code like "abc-mn5-pqx". */
export function generateMeetingCode(): string {
  const chars = ALPHABET + DIGITS;
  return [pick(chars, 3), pick(chars, 3), pick(chars, 3)].join('-');
}
