// Text normalisation that keeps a map back to the original string, so every
// red flag can be highlighted at the exact place the user typed it.

const BN_DIGITS = '০১২৩৪৫৬৭৮৯';
const ZERO_WIDTH = /[​-‍⁠﻿­]/;
// Precomposed Bangla nukta letters -> decomposed form (what NFC produces).
const NUKTA: Record<string, string> = {
  'ড়': 'ড়', // ড়
  'ঢ়': 'ঢ়', // ঢ়
  'য়': 'য়', // য়
};

export interface Normalized {
  norm: string;
  /** map[i] = index in the original string of norm[i] */
  map: number[];
}

export function normalizeWithMap(input: string): Normalized {
  let norm = '';
  const map: number[] = [];
  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    if (ZERO_WIDTH.test(ch)) continue;
    const digit = BN_DIGITS.indexOf(ch);
    if (digit >= 0) {
      norm += String(digit);
      map.push(i);
      continue;
    }
    const nukta = NUKTA[ch];
    if (nukta) {
      for (const c of nukta) {
        norm += c;
        map.push(i);
      }
      continue;
    }
    if (ch === '’' || ch === '‘' || ch === 'ʼ') {
      norm += "'";
      map.push(i);
      continue;
    }
    if (ch === '৳') {
      // ৳ stays, but make sure it's a single unit
      norm += ch;
      map.push(i);
      continue;
    }
    norm += ch;
    map.push(i);
  }
  return { norm, map };
}

/** Same normalisation for regex sources (no digit mapping needed beyond Bangla digits). */
export function normalizePattern(src: string): string {
  let out = '';
  for (const ch of src) {
    if (ZERO_WIDTH.test(ch)) continue;
    const digit = BN_DIGITS.indexOf(ch);
    if (digit >= 0) {
      out += String(digit);
      continue;
    }
    out += NUKTA[ch] ?? ch;
  }
  return out;
}

export function toOriginalSpan(n: Normalized, start: number, end: number): { start: number; end: number } {
  if (n.map.length === 0) return { start: 0, end: 0 };
  const s = n.map[Math.min(start, n.map.length - 1)];
  const e = n.map[Math.min(Math.max(end - 1, 0), n.map.length - 1)] + 1;
  return { start: s, end: Math.max(e, s) };
}

/** Lower-cased, whitespace-collapsed form used for substring grounding checks. */
export function looseForm(s: string): string {
  return normalizePattern(s).toLowerCase().replace(/\s+/g, ' ').trim();
}
