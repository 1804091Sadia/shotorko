export type Lang = 'en' | 'bn';

/** A string in both UI languages. */
export interface L10n {
  en: string;
  bn: string;
}

export type Severity = 'high' | 'medium' | 'low';

export type Level = 'high' | 'medium' | 'low' | 'none';

export type ScamType =
  | 'otp'
  | 'wrongSend'
  | 'prize'
  | 'job'
  | 'task'
  | 'investment'
  | 'family'
  | 'impersonation'
  | 'phishing'
  | 'parcel'
  | 'loan'
  | 'malware'
  | 'blackmail'
  | 'socialMedia';

/** Character range in the ORIGINAL input text: [start, end). */
export interface Span {
  start: number;
  end: number;
}

export interface Flag {
  id: string;
  severity: Severity;
  /** Contribution to the overall risk, 0..1. */
  weight: number;
  types: ScamType[];
  title: L10n;
  detail: L10n;
  /** Where the evidence is in the input text. Empty for sender/combination flags. */
  spans: Span[];
  source: 'text' | 'link' | 'sender' | 'combo';
}

export type LinkVerdict = 'official' | 'danger' | 'caution' | 'unknown';

export interface LinkReport {
  raw: string;
  host: string;
  domain: string;
  span: Span;
  verdict: LinkVerdict;
  risk: number;
  /** Name of the organisation when the link goes to its official site. */
  official?: string;
  flags: Flag[];
}

export interface Analysis {
  text: string;
  sender: string;
  /** 0..100 */
  score: number;
  level: Level;
  scamType: ScamType | null;
  flags: Flag[];
  links: LinkReport[];
  phones: string[];
  /** Reassuring or neutral observations, so we never only accuse. */
  notes: L10n[];
  advice: L10n[];
  checked: { patterns: number; links: number; phones: number };
}
