// Optional "AI second opinion". Only runs when the user taps the button.

import type { Lang } from '../engine/types.ts';

export type AiVerdict = 'likely_scam' | 'suspicious' | 'probably_safe' | 'uncertain';

export interface AiReason {
  quote: string;
  explanation: string;
}

export interface AiResult {
  verdict: AiVerdict;
  scamType: string;
  summary: string;
  reasons: AiReason[];
  advice: string[];
  dropped: number;
  model: string;
}

const API_BASE: string = (import.meta.env.VITE_API_BASE as string | undefined) ?? '';

let statusCache: Promise<boolean> | null = null;

export function aiAvailable(): Promise<boolean> {
  if (!statusCache) {
    statusCache = fetch(`${API_BASE}/api/analyze`, { method: 'GET' })
      .then(async (r) => (r.ok ? Boolean((await r.json()).enabled) : false))
      .catch(() => false);
  }
  return statusCache;
}

/** Hide phone numbers, emails and long digit runs (OTPs, account numbers) before sending. */
export function maskForAi(text: string): string {
  return text
    .replace(/[০-৯]/g, (d) => String('০১২৩৪৫৬৭৮৯'.indexOf(d)))
    .replace(/(?:\+?88\s?)?01[3-9]\d{2}[-\s]?\d{3}[-\s]?\d{3}/g, '[PHONE]')
    .replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, '[EMAIL]')
    .replace(/\d{4,}/g, '[NUMBER]');
}

export async function askAi(text: string, lang: Lang, localSummary: string): Promise<AiResult> {
  const r = await fetch(`${API_BASE}/api/analyze`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ text: maskForAi(text), lang, local: localSummary }),
  });
  if (!r.ok) throw new Error(`AI request failed (${r.status})`);
  return (await r.json()) as AiResult;
}
