// Shotorko analysis engine. Runs fully on the device: no network calls.
//
// Design rule: every red flag must point at evidence (a span in the text,
// a link, or the sender). The verdict is a noisy-OR of flag weights, so one
// weak sign can never produce a "Likely scam" result on its own.

import { normalizeWithMap, toOriginalSpan } from './normalize.ts';
import type { Normalized } from './normalize.ts';
import {
  CODE_CONTEXT,
  CRED_REQUEST_TEXT,
  CRED_STRONG,
  CRED_WEAK,
  CTX,
  NEGATION,
  PERSONAL_INFO,
  PERSONAL_INFO_TEXT,
  PHONE,
  REQUEST,
  REQUEST_Q,
  RULES,
  TARGET,
  firstMatch,
  has,
  isTeletalkApplication,
} from './lexicon.ts';
import { analyzeLinks } from './urls.ts';
import {
  ADVICE,
  GENERAL_ADVICE,
  NOTES,
  SHORT_CODES,
  namedSenderNote,
  officialLinkNote,
  shortCodeNote,
} from './content.ts';
import type { Analysis, Flag, L10n, Level, ScamType, Severity, Span } from './types.ts';

export type * from './types.ts';
export { SCAM_LABEL, LEVEL_TEXT, ADVICE } from './content.ts';

const CLAUSE = /[^.!?।\n;,]+/g;
const MAX_INPUT = 20000;

/** Number of distinct checks the engine runs (shown to users for transparency). */
export const CHECK_COUNT = RULES.length + 2 + 15 + 11 + 2;

const TYPE_PRIORITY: ScamType[] = [
  'blackmail', 'otp', 'wrongSend', 'malware', 'investment', 'task', 'job', 'prize',
  'parcel', 'loan', 'family', 'socialMedia', 'phishing', 'impersonation',
];

function severityOf(w: number): Severity {
  return w >= 0.45 ? 'high' : w >= 0.2 ? 'medium' : 'low';
}

function flag(
  id: string,
  weight: number,
  types: ScamType[],
  title: L10n,
  detail: L10n,
  spans: Span[],
  source: Flag['source'],
): Flag {
  return { id, weight, severity: severityOf(weight), types, title, detail, spans, source };
}

/** Find clauses that contain a sensitive term AND a request verb, without a negation. */
function clauseRequests(n: Normalized, strong: RegExp, weak: RegExp | null, weakOk: boolean): Span[] {
  const out: Span[] = [];
  for (const c of n.norm.matchAll(CLAUSE)) {
    const clause = c[0];
    const base = c.index ?? 0;
    const question = firstMatch(REQUEST_Q, clause);
    let term = firstMatch(strong, clause);
    if (!term && weak && (weakOk || question || has(TARGET, clause))) term = firstMatch(weak, clause);
    if (!term) continue;
    const req = question ?? firstMatch(REQUEST, clause);
    if (!req) continue;
    if (!question && has(NEGATION, clause)) continue;
    const s = Math.min(term.index, req.index);
    const e = Math.max(term.index + term[0].length, req.index + req[0].length);
    out.push(toOriginalSpan(n, base + s, base + e));
    if (out.length >= 4) break;
  }
  return out;
}

function looksLikeOtpDelivery(norm: string): boolean {
  for (const re of [CRED_STRONG, CRED_WEAK]) {
    for (const m of norm.matchAll(re)) {
      const i = m.index ?? 0;
      const win = norm.slice(Math.max(0, i - 40), i + m[0].length + 40);
      if (/(?<!\d)\d{4,8}(?!\d)/.test(win)) return true;
    }
  }
  return false;
}

function canonicalPhone(raw: string): string {
  const d = raw.replace(/\D/g, '');
  return d.startsWith('88') ? d.slice(2) : d;
}

export function analyze(input: string, senderInput = ''): Analysis {
  const text = input.slice(0, MAX_INPUT);
  const sender = senderInput.trim().slice(0, 60);
  const n = normalizeWithMap(text);
  const norm = n.norm;
  const flags: Flag[] = [];
  const notes: L10n[] = [];
  const hit = new Set<string>();

  // 1. Pattern rules
  for (const rule of RULES) {
    const spans: Span[] = [];
    for (const m of norm.matchAll(rule.re)) {
      if (!m[0]) continue;
      if (rule.guard && !rule.guard(norm, m)) continue;
      const i = m.index ?? 0;
      spans.push(toOriginalSpan(n, i, i + m[0].length));
      if (spans.length >= 4) break;
    }
    if (spans.length) {
      hit.add(rule.id);
      flags.push(flag(rule.id, rule.weight, rule.types, rule.title, rule.detail, spans, 'text'));
    }
  }

  // 2. Requests for secret codes / personal data (clause level, negation-aware)
  const credSpans = clauseRequests(n, CRED_STRONG, CRED_WEAK, has(CODE_CONTEXT, norm));
  if (credSpans.length) {
    hit.add('credRequest');
    flags.push(flag('credRequest', 0.6, ['otp'], CRED_REQUEST_TEXT.title, CRED_REQUEST_TEXT.detail, credSpans, 'text'));
  } else if (looksLikeOtpDelivery(norm)) {
    notes.push(NOTES.otpDelivery);
  }
  const piSpans = clauseRequests(n, PERSONAL_INFO, null, false);
  if (piSpans.length) {
    hit.add('personalInfo');
    flags.push(flag('personalInfo', 0.3, ['phishing', 'impersonation'], PERSONAL_INFO_TEXT.title, PERSONAL_INFO_TEXT.detail, piSpans, 'text'));
  }

  // 3. Phone numbers
  const phones: string[] = [];
  let personalContact = false;
  for (const m of norm.matchAll(PHONE)) {
    const p = canonicalPhone(m[0]);
    if (!phones.includes(p)) phones.push(p);
    const i = m.index ?? 0;
    const win = norm.slice(Math.max(0, i - 35), i + m[0].length + 35);
    if (has(CTX.contact, win)) personalContact = true;
  }
  for (const [code, name] of Object.entries(SHORT_CODES)) {
    if (code.length >= 5 && new RegExp(`(?<!\\d)${code}(?!\\d)`).test(norm)) notes.push(shortCodeNote(code, name));
  }

  // 4. Links
  const links = analyzeLinks(text);
  for (const l of links) {
    for (const f of l.flags) {
      flags.push(f);
      hit.add(f.id);
    }
    if (l.verdict === 'official' && l.official) notes.push(officialLinkNote(l.domain, l.official));
  }
  if (links.some((l) => l.verdict !== 'official')) notes.push(NOTES.linksByAddress);

  // 5. Context + combinations
  const ctx = {
    brand: has(CTX.brand, norm),
    job: has(CTX.job, norm),
    txn: has(CTX.txn, norm),
    chat: has(CTX.chat, norm) || hit.has('linkChat'),
    install: has(CTX.install, norm),
    playStore: has(CTX.playStore, norm),
    teletalk: has(CTX.teletalk, norm),
  };
  const official = ctx.brand || hit.has('officialClaim');
  const anyFee = hit.has('advanceFee') || hit.has('moneyRequest');
  const unofficialLink = links.some((l) => l.verdict !== 'official');

  const combo = (id: string, weight: number, types: ScamType[], title: L10n, detail: L10n) => {
    hit.add(id);
    flags.push(flag(id, weight, types, title, detail, [], 'combo'));
  };

  if (hit.has('credRequest') && official) {
    combo('otpBrand', 0.3, ['otp'],
      { en: 'Pretends to be official AND asks for a code', bn: 'অফিসিয়াল সেজে কোড চাইছে' },
      { en: 'This combination is the most common mobile-money scam in Bangladesh.', bn: 'এই মিশ্রণটাই বাংলাদেশে মোবাইল ব্যাংকিংয়ের সবচেয়ে প্রচলিত প্রতারণা।' });
  }
  if (official && personalContact && phones.length) {
    combo('officialPersonal', 0.4, ['impersonation'],
      { en: 'Says it’s official but gives a personal mobile number', bn: 'অফিসিয়াল বলছে, কিন্তু ব্যক্তিগত মোবাইল নম্বর দিচ্ছে' },
      { en: 'Companies use short helpline numbers (like bKash 16247), not 01X personal numbers.', bn: 'প্রতিষ্ঠানগুলো ছোট হেল্পলাইন নম্বর ব্যবহার করে (যেমন বিকাশ ১৬২৪৭), ০১X দিয়ে শুরু ব্যক্তিগত নম্বর নয়।' });
  }
  if ((hit.has('accountThreat') || hit.has('kycUpdate') || hit.has('socialMedia') || hit.has('parcel')) && unofficialLink) {
    combo('threatLink', 0.3, ['phishing'],
      { en: 'Pushes you to a link to “fix” a problem', bn: 'সমস্যা “ঠিক” করতে লিংকে যেতে চাপ দিচ্ছে' },
      { en: 'A threat plus a link is the classic phishing pattern. Don’t tap it — open the official app yourself.', bn: 'হুমকি + লিংক — ক্লাসিক ফিশিং কৌশল। লিংকে চাপ দেবেন না — নিজে অফিসিয়াল অ্যাপ খুলুন।' });
  }
  if (hit.has('prize') && anyFee) {
    combo('prizeFee', 0.35, ['prize'],
      { en: 'A prize that costs money to claim', bn: 'পুরস্কার পেতে টাকা দিতে হবে' },
      { en: 'Real prizes never require a fee. This is advance-fee fraud.', bn: 'আসল পুরস্কারে কখনো ফি লাগে না। এটি অগ্রিম-ফি প্রতারণা।' });
  }
  if (ctx.job && anyFee) {
    combo('jobFee', 0.45, ['job'],
      { en: 'A job that asks you for money', bn: 'চাকরির জন্য টাকা চাইছে' },
      { en: 'Genuine employers pay you — they never charge registration, training or security fees.', bn: 'আসল চাকরিদাতা আপনাকে বেতন দেয় — রেজিস্ট্রেশন, ট্রেনিং বা জামানতের টাকা নেয় না।' });
  }
  if (ctx.job && ctx.chat) {
    combo('jobChat', 0.15, ['job', 'task'],
      { en: 'The job continues only on WhatsApp/Telegram', bn: 'চাকরির কথা শুধু হোয়াটসঅ্যাপ/টেলিগ্রামে' },
      { en: 'Real companies interview through official email or offices. Task scams run almost entirely on Telegram and WhatsApp.', bn: 'আসল প্রতিষ্ঠান অফিসিয়াল ইমেইল বা অফিসে ইন্টারভিউ নেয়। টাস্ক প্রতারণা প্রায় পুরোটাই টেলিগ্রাম-হোয়াটসঅ্যাপে চলে।' });
  }
  if (hit.has('familyDistress') && hit.has('moneyRequest')) {
    combo('familyMoney', 0.5, ['family'],
      { en: 'Emergency story + a money request', bn: 'বিপদের গল্প + টাকা চাওয়া' },
      { en: 'Call the person on their old number, or ask something only they would know, before sending anything.', bn: 'কিছু পাঠানোর আগে পুরোনো নম্বরে ফোন করুন, বা এমন কিছু জিজ্ঞেস করুন যা শুধু সে-ই জানে।' });
  }
  if (hit.has('parcel') && anyFee) {
    combo('parcelFee', 0.3, ['parcel'],
      { en: 'Parcel is “released” only after a payment', bn: 'টাকা দিলে তবেই পার্সেল “ছাড়া হবে”' },
      { en: 'Couriers and customs don’t collect fees through personal bKash numbers.', bn: 'কুরিয়ার বা কাস্টমস ব্যক্তিগত বিকাশ নম্বরে ফি নেয় না।' });
  }
  if (hit.has('investment') && (hit.has('urgency') || ctx.chat)) {
    combo('investPressure', 0.3, ['investment'],
      { en: 'Big “guaranteed” profit + pressure to join fast', bn: 'বড় “নিশ্চিত” লাভ + দ্রুত যোগ দেওয়ার চাপ' },
      { en: 'Ponzi and fake crypto groups rush people into private WhatsApp/Telegram groups before they can check.', bn: 'পঞ্জি ও ভুয়া ক্রিপ্টো গ্রুপগুলো যাচাইয়ের আগেই মানুষকে হোয়াটসঅ্যাপ/টেলিগ্রাম গ্রুপে ঢোকাতে তাড়া দেয়।' });
  }
  if (hit.has('urgency') && (anyFee || hit.has('credRequest'))) {
    combo('urgentMoney', 0.12, [],
      { en: 'Pressure + a money or code request', bn: 'চাপ + টাকা বা কোড চাওয়া' },
      { en: 'Rushing you is how they stop you from checking with anyone.', bn: 'তাড়াহুড়ো করানোই উদ্দেশ্য, যাতে কারো সাথে যাচাই না করেন।' });
  }
  if (ctx.install && unofficialLink && !ctx.playStore) {
    combo('installLink', 0.35, ['malware'],
      { en: 'Asks you to install an app from a link', bn: 'লিংক থেকে অ্যাপ ইনস্টল করতে বলছে' },
      { en: 'Apps from links can steal OTPs and banking data. Use only Google Play.', bn: 'লিংক থেকে নেওয়া অ্যাপ ওটিপি ও ব্যাংকের তথ্য চুরি করতে পারে। শুধু Google Play ব্যবহার করুন।' });
  }

  // 6. Sender
  if (sender) {
    const sNorm = normalizeWithMap(sender).norm;
    const digits = sNorm.replace(/[^\d+]/g, '');
    const personal = /^(?:\+?88)?01[3-9]\d{8}$/.test(digits) && !/[a-zঀ-৿]/i.test(sNorm);
    if (personal) {
      if (ctx.txn) {
        flags.push(flag('fakeTxnSms', 0.75, ['wrongSend'],
          { en: '“Money received” alert from a personal number', bn: 'ব্যক্তিগত নম্বর থেকে “টাকা এসেছে” মেসেজ' },
          { en: 'Real bKash and Nagad alerts come from the named sender “bKash” or “NAGAD”, never from an 01X number. This SMS is almost certainly fake.', bn: 'আসল বিকাশ ও নগদ মেসেজ আসে “bKash” বা “NAGAD” নামে, কখনো ০১X নম্বর থেকে নয়। এই মেসেজটি প্রায় নিশ্চিতভাবে ভুয়া।' },
          [], 'sender'));
      } else if (official) {
        flags.push(flag('senderPersonal', 0.45, ['impersonation'],
          { en: 'Claims to be official but came from a personal number', bn: 'অফিসিয়াল দাবি, কিন্তু ব্যক্তিগত নম্বর থেকে এসেছে' },
          { en: 'Banks, mobile operators, bKash and Nagad send SMS from named senders or short codes — not from regular 01X numbers.', bn: 'ব্যাংক, মোবাইল অপারেটর, বিকাশ ও নগদ মেসেজ পাঠায় নাম বা ছোট কোড থেকে — সাধারণ ০১X নম্বর থেকে নয়।' },
          [], 'sender'));
      }
    } else if (/[a-z]/i.test(sNorm) && sNorm.length <= 20 && !sNorm.includes('@') && !/\s{2,}/.test(sNorm)) {
      notes.push(namedSenderNote(sender));
    }
  } else if (ctx.txn || hit.has('wrongSend')) {
    notes.push(NOTES.checkBalance);
  }
  if (isTeletalkApplication(norm)) notes.push(NOTES.teletalk);

  // 7. Score, level and type
  flags.sort((a, b) => b.weight - a.weight);
  const risk = 1 - flags.reduce((p, f) => p * (1 - f.weight), 1);
  const level: Level = risk >= 0.7 ? 'high' : risk >= 0.4 ? 'medium' : risk >= 0.15 ? 'low' : 'none';

  const typeScore = new Map<ScamType, number>();
  for (const f of flags) for (const t of f.types) typeScore.set(t, (typeScore.get(t) ?? 0) + f.weight);
  // Prefer a specific story ("fake job") over a generic one ("phishing")
  // whenever the specific one has real support.
  const GENERIC = new Set<ScamType>(['phishing', 'impersonation']);
  const pick = (allowGeneric: boolean, min: number): [ScamType | null, number] => {
    let type: ScamType | null = null;
    let best = 0;
    for (const t of TYPE_PRIORITY) {
      if (!allowGeneric && GENERIC.has(t)) continue;
      const s = typeScore.get(t) ?? 0;
      if (s >= min && s > best + 1e-9) {
        best = s;
        type = t;
      }
    }
    return [type, best];
  };
  let [scamType, best] = pick(false, 0.3);
  if (!scamType) [scamType, best] = pick(true, 0);
  if (level === 'none' || best < 0.1) scamType = null;

  const advice: L10n[] = [];
  const pushUnique = (items: L10n[]) => {
    for (const a of items) if (!advice.some((x) => x.en === a.en)) advice.push(a);
  };
  if (scamType) pushUnique(ADVICE[scamType]);
  pushUnique(GENERAL_ADVICE[level]);

  if (!flags.length && !links.length && !phones.length && !notes.length) notes.push(NOTES.nothingFound);

  return {
    text,
    sender,
    score: Math.round(risk * 100),
    level,
    scamType,
    flags,
    links,
    phones,
    notes,
    advice,
    checked: { patterns: CHECK_COUNT, links: links.length, phones: phones.length },
  };
}

export interface Segment {
  text: string;
  start: number;
  severity: Severity | null;
  ids: string[];
}

/** Split the text into plain and highlighted pieces for display. */
export function segments(text: string, flags: Flag[]): Segment[] {
  const rank: Record<Severity, number> = { low: 1, medium: 2, high: 3 };
  const marks = new Array<{ sev: Severity; ids: Set<string> } | null>(text.length).fill(null);
  for (const f of flags) {
    for (const s of f.spans) {
      for (let i = Math.max(0, s.start); i < Math.min(text.length, s.end); i++) {
        const cur = marks[i];
        if (!cur) marks[i] = { sev: f.severity, ids: new Set([f.id]) };
        else {
          cur.ids.add(f.id);
          if (rank[f.severity] > rank[cur.sev]) cur.sev = f.severity;
        }
      }
    }
  }
  const out: Segment[] = [];
  let i = 0;
  while (i < text.length) {
    const m = marks[i];
    let j = i + 1;
    const key = m ? `${m.sev}|${[...m.ids].sort().join(',')}` : '';
    while (j < text.length) {
      const n = marks[j];
      const k = n ? `${n.sev}|${[...n.ids].sort().join(',')}` : '';
      if (k !== key) break;
      j++;
    }
    out.push({ text: text.slice(i, j), start: i, severity: m?.sev ?? null, ids: m ? [...m.ids] : [] });
    i = j;
  }
  return out;
}
