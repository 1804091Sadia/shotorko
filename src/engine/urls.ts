// Offline link analysis: we only look at the address itself. Nothing is fetched.

import type { Flag, L10n, LinkReport, LinkVerdict, Span } from './types.ts';

interface Brand {
  name: string;
  domains: string[];
  keywords: string[];
}

export const BRANDS: Brand[] = [
  { name: 'bKash', domains: ['bkash.com'], keywords: ['bkash', 'bikash'] },
  { name: 'Nagad', domains: ['nagad.com.bd'], keywords: ['nagad'] },
  { name: 'Rocket (Dutch-Bangla Bank)', domains: ['dutchbanglabank.com'], keywords: ['dutchbangla', 'dbbl'] },
  { name: 'upay', domains: ['upaybd.com'], keywords: ['upay'] },
  { name: 'Facebook', domains: ['facebook.com', 'fb.com', 'fb.me', 'fb.watch', 'meta.com', 'messenger.com', 'm.me'], keywords: ['facebook', 'faceb00k', 'messenger', 'meta'] },
  { name: 'Instagram', domains: ['instagram.com'], keywords: ['instagram'] },
  { name: 'WhatsApp', domains: ['whatsapp.com', 'whatsapp.net', 'wa.me'], keywords: ['whatsapp'] },
  { name: 'Telegram', domains: ['telegram.org', 'telegram.me', 't.me'], keywords: ['telegram'] },
  { name: 'Google', domains: ['google.com', 'google.com.bd', 'youtube.com', 'youtu.be', 'youtube-nocookie.com', 'gmail.com', 'g.co', 'forms.gle', 'googleusercontent.com', 'googleapis.com', 'gstatic.com', 'android.com'], keywords: ['google', 'gmail', 'youtube'] },
  { name: 'Daraz', domains: ['daraz.com.bd', 'daraz.com'], keywords: ['daraz'] },
  { name: 'Bdjobs', domains: ['bdjobs.com'], keywords: ['bdjobs'] },
  { name: 'Grameenphone', domains: ['grameenphone.com'], keywords: ['grameenphone', 'mygp'] },
  { name: 'Robi', domains: ['robi.com.bd'], keywords: ['robi'] },
  { name: 'Banglalink', domains: ['banglalink.net'], keywords: ['banglalink'] },
  { name: 'Teletalk', domains: ['teletalk.com.bd'], keywords: ['teletalk'] },
  { name: 'Airtel', domains: ['airtel.com.bd', 'airtel.in', 'airtel.com'], keywords: ['airtel'] },
  { name: 'Bangladesh Bank', domains: ['bb.org.bd'], keywords: ['bangladeshbank'] },
  { name: 'Sonali Bank', domains: ['sonalibank.com.bd'], keywords: ['sonalibank'] },
  { name: 'Islami Bank', domains: ['islamibankbd.com'], keywords: ['islamibank'] },
  { name: 'BRAC Bank', domains: ['bracbank.com'], keywords: ['bracbank'] },
  { name: 'City Bank', domains: ['thecitybank.com'], keywords: ['citybank'] },
  { name: 'Pathao', domains: ['pathao.com'], keywords: ['pathao'] },
  { name: 'foodpanda', domains: ['foodpanda.com.bd', 'foodpanda.com'], keywords: ['foodpanda'] },
  { name: 'Steadfast Courier', domains: ['steadfast.com.bd'], keywords: ['steadfast'] },
  { name: 'RedX', domains: ['redx.com.bd'], keywords: ['redx'] },
  { name: 'DHL', domains: ['dhl.com'], keywords: ['dhl'] },
  { name: 'FedEx', domains: ['fedex.com'], keywords: ['fedex'] },
  { name: 'PayPal', domains: ['paypal.com', 'paypal.me'], keywords: ['paypal'] },
  { name: 'Amazon', domains: ['amazon.com', 'amazonaws.com'], keywords: ['amazon'] },
  { name: 'Netflix', domains: ['netflix.com'], keywords: ['netflix'] },
  { name: 'Microsoft', domains: ['microsoft.com', 'microsoftonline.com', 'live.com', 'outlook.com', 'office.com', 'office365.com'], keywords: ['microsoft', 'office365'] },
  { name: 'Apple', domains: ['apple.com', 'icloud.com'], keywords: ['icloud', 'appleid'] },
  { name: 'Binance', domains: ['binance.com'], keywords: ['binance'] },
  { name: 'Bangladesh Government', domains: [], keywords: ['govbd', 'bdgov'] },
];

const TWO_LEVEL_SUFFIXES = new Set([
  'com.bd', 'net.bd', 'org.bd', 'gov.bd', 'edu.bd', 'ac.bd', 'info.bd', 'mil.bd',
  'co.uk', 'org.uk', 'ac.uk', 'gov.uk', 'com.au', 'co.in', 'com.pk', 'co.jp', 'com.my', 'com.sg', 'com.br', 'co.id',
]);

const RISKY_TLDS = new Set([
  'xyz', 'top', 'click', 'shop', 'online', 'site', 'icu', 'buzz', 'live', 'info', 'club', 'work', 'win', 'loan',
  'gq', 'tk', 'ml', 'cf', 'ga', 'rest', 'cyou', 'sbs', 'cfd', 'bond', 'monster', 'vip', 'today', 'fun', 'space',
  'website', 'life', 'lol', 'quest', 'mom', 'beauty', 'autos', 'zip', 'mov', 'cam', 'country', 'stream', 'download',
]);

const SHORTENERS = new Set([
  'bit.ly', 'bitly.com', 'tinyurl.com', 'cutt.ly', 't.ly', 'is.gd', 'v.gd', 'rb.gy', 'shorturl.at', 'tiny.cc', 'ow.ly',
  'rebrand.ly', 's.id', 't.co', 'shorte.st', 'adf.ly', 'tiny.one', 'u.to', 'qrco.de', 'bl.ink', 'short.gy', 'surl.li',
  'lnkd.in', 'goo.gl', 'shorturl.asia', 'tinu.be',
]);

const FREE_HOSTS = new Set([
  'blogspot.com', 'wixsite.com', 'weebly.com', '000webhostapp.com', 'firebaseapp.com', 'web.app', 'netlify.app',
  'vercel.app', 'github.io', 'glitch.me', 'ngrok.io', 'ngrok-free.app', 'ngrok.app', 'pages.dev', 'workers.dev',
  'repl.co', 'replit.app', 'onrender.com', 'herokuapp.com', 'wordpress.com', 'godaddysites.com', 'webflow.io',
  'framer.app', 'framer.website', 'carrd.co', 'mystrikingly.com', 'site123.me', 'tilda.ws', 'notion.site',
  'glide.page', 'surge.sh', 'square.site', 'jimdosite.com',
]);

const CHAT_DOMAINS = new Set(['wa.me', 't.me', 'telegram.me']);

const BAIT = /(?:log-?in|sign-?in|verif|secure|update|account|wallet|bonus|claim|gift|free|reward|prize|otp|kyc|unlock|recover|support|helpdesk|offer|refund)/i;

/** Links with a scheme or www., or bare domains on common endings. */
const URL_RE =
  /(?:https?:\/\/|www\.)[^\s<>"'`]+|(?<![@\w.-])(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+(?:com|net|org|info|biz|xyz|top|bd|io|app|me|ly|gl|co|site|online|shop|click|link|live|club|store|tk|ml|ga|cf|gq|icu|buzz|win|loan|work|rest|cyou|sbs|cfd|bond|monster|today|vip|pro|in|pk|us|uk|cc|ws|to|gd|gy|id|ru|cn|tv|page|dev|apk)(?![a-z0-9-])(?:[/?#][^\s<>"'`]*)?/gi;

function registrableDomain(host: string): string {
  const labels = host.split('.').filter(Boolean);
  if (labels.length <= 2) return labels.join('.');
  const lastTwo = labels.slice(-2).join('.');
  if (TWO_LEVEL_SUFFIXES.has(lastTwo)) return labels.slice(-3).join('.');
  return lastTwo;
}

function skeleton(s: string): string {
  return s
    .toLowerCase()
    .replace(/rn/g, 'm')
    .replace(/vv/g, 'w')
    .replace(/0/g, 'o')
    .replace(/[1|]/g, 'l')
    .replace(/3/g, 'e')
    .replace(/5/g, 's')
    .replace(/@/g, 'a')
    .replace(/-/g, '');
}

/** Optimal string alignment distance (Levenshtein + adjacent swaps). */
function editDistance(a: string, b: string): number {
  const d: number[][] = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
    }
  }
  return d[a.length][b.length];
}

function officialBrand(host: string, domain: string): string | undefined {
  if (host === 'gov.bd' || host.endsWith('.gov.bd')) return 'Bangladesh Government';
  for (const b of BRANDS) if (b.domains.includes(domain) || b.domains.includes(host)) return b.name;
  return undefined;
}

function hostHasKeyword(host: string, kw: string): boolean {
  const tokens = host.split(/[.-]/);
  if (tokens.includes(kw)) return true;
  return kw.length >= 6 && host.includes(kw);
}

function mk(
  id: string,
  weight: number,
  title: L10n,
  detail: L10n,
  span: Span,
  types: Flag['types'] = ['phishing'],
): Flag {
  return {
    id,
    weight,
    severity: weight >= 0.45 ? 'high' : weight >= 0.2 ? 'medium' : 'low',
    types,
    title,
    detail,
    spans: [span],
    source: 'link',
  };
}

export function extractLinks(text: string): { raw: string; span: Span }[] {
  const found: { raw: string; span: Span }[] = [];
  const seen = new Set<string>();
  for (const m of text.matchAll(URL_RE)) {
    let raw = m[0];
    const trimmed = raw.replace(/[).,!?;:'"\]}।]+$/u, '');
    raw = trimmed;
    if (raw.length < 4) continue;
    const key = raw.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    const start = m.index ?? 0;
    found.push({ raw, span: { start, end: start + raw.length } });
    if (found.length >= 10) break;
  }
  return found;
}

export function analyzeLink(raw: string, span: Span): LinkReport | null {
  const hasScheme = /^https?:\/\//i.test(raw);
  let url: URL;
  try {
    url = new URL(hasScheme ? raw : `http://${raw}`);
  } catch {
    return null;
  }
  const host = url.hostname.toLowerCase().replace(/\.$/, '');
  if (!host || !host.includes('.')) return null;
  const domain = registrableDomain(host);
  const labels = host.split('.');
  const tld = labels[labels.length - 1];
  const sld = domain.split('.')[0];
  const official = officialBrand(host, domain);
  const flags: Flag[] = [];
  const isIp = /^\d{1,3}(?:\.\d{1,3}){3}$/.test(host) || host.startsWith('[');

  if (!official && !isIp) {
    // 1. Brand name inside a domain that isn't the brand's.
    for (const b of BRANDS) {
      const kw = b.keywords.find((k) => hostHasKeyword(host, k));
      if (!kw) continue;
      const realSite = b.domains[0] ?? '.gov.bd';
      flags.push(
        mk(
          'linkBrand',
          0.7,
          { en: `Link pretends to be ${b.name}`, bn: `লিংকটি ${b.name}-এর নকল` },
          {
            en: `The address contains “${kw}”, but ${b.name}'s real website is ${realSite}. This is a look-alike site made to steal your details.`,
            bn: `ঠিকানায় “${kw}” আছে, কিন্তু ${b.name}-এর আসল ওয়েবসাইট হলো ${realSite}। তথ্য চুরির জন্য বানানো নকল সাইট।`,
          },
          span,
        ),
      );
      break;
    }
    // 2. Look-alike spelling (bkassh.com, nagaad.com, faceb0ok.com).
    if (!flags.length && sld.length >= 4) {
      const sk = skeleton(sld);
      outer: for (const b of BRANDS) {
        for (const d of b.domains) {
          const target = d.split('.')[0];
          if (target.length < 5) continue;
          const dist = editDistance(sk, skeleton(target));
          const limit = target.length >= 7 ? 2 : 1;
          if ((dist > 0 && dist <= limit) || (dist === 0 && sld !== target)) {
            flags.push(
              mk(
                'linkLookalike',
                0.6,
                { en: `Address is spelled like ${d}`, bn: `ঠিকানাটি ${d}-এর মতো করে লেখা` },
                {
                  en: `“${domain}” is spelled to look like ${d} (${b.name}). Changing one letter is enough to fool people.`,
                  bn: `“${domain}” এমনভাবে লেখা যেন ${d} (${b.name}) মনে হয়। একটা অক্ষর বদলালেই মানুষ ধোঁকা খায়।`,
                },
                span,
              ),
            );
            break outer;
          }
        }
      }
    }
  }

  if (isIp) {
    flags.push(
      mk(
        'linkIp',
        0.45,
        { en: 'Link uses a bare IP address', bn: 'লিংকে ওয়েবসাইটের নাম নেই, শুধু আইপি নম্বর' },
        { en: 'Real services use names, not numbers like 103.4.5.6. This often hides a fake page.', bn: 'আসল প্রতিষ্ঠান নাম ব্যবহার করে, ১০৩.৪.৫.৬-এর মতো নম্বর নয়। এভাবে প্রায়ই নকল পেজ লুকানো থাকে।' },
        span,
      ),
    );
  }
  if (host.includes('xn--')) {
    flags.push(
      mk(
        'linkPunycode',
        0.4,
        { en: 'Address uses look-alike letters', bn: 'ঠিকানায় দেখতে-একই-রকম অক্ষর' },
        { en: 'Special international letters can make a fake address look exactly like a real one.', bn: 'বিশেষ আন্তর্জাতিক অক্ষর দিয়ে নকল ঠিকানাকে হুবহু আসলের মতো দেখানো যায়।' },
        span,
      ),
    );
  }
  if (url.username || /^[^/]*@/.test(raw.replace(/^https?:\/\//i, ''))) {
    flags.push(
      mk(
        'linkAt',
        0.4,
        { en: 'Link hides its real destination with “@”', bn: '“@” দিয়ে আসল ঠিকানা লুকানো' },
        { en: 'The browser ignores everything before “@”. The real website is the part after it.', bn: 'ব্রাউজার “@”-এর আগের অংশ বাদ দেয়। আসল ওয়েবসাইট হলো এর পরের অংশ।' },
        span,
      ),
    );
  }
  if (/\.apk(?:$|[?#])/i.test(url.pathname + url.search) || tld === 'apk') {
    flags.push(
      mk(
        'linkApk',
        0.6,
        { en: 'Link downloads an app file (APK)', bn: 'লিংক থেকে অ্যাপ ফাইল (APK) নামবে' },
        { en: 'Apps from links can read your SMS and OTPs. Install apps only from Google Play.', bn: 'লিংক থেকে নামানো অ্যাপ আপনার এসএমএস ও ওটিপি পড়তে পারে। অ্যাপ শুধু Google Play থেকে নিন।' },
        span,
        ['malware'],
      ),
    );
  }
  if (SHORTENERS.has(domain) || SHORTENERS.has(host)) {
    flags.push(
      mk(
        'linkShort',
        0.2,
        { en: 'Short link hides where it goes', bn: 'ছোট লিংক — আসল ঠিকানা দেখা যাচ্ছে না' },
        { en: 'Shorteners like bit.ly have honest uses too, but you can’t see the real website before opening it.', bn: 'bit.ly-এর মতো ছোট লিংকের ভালো ব্যবহারও আছে, কিন্তু খোলার আগে আসল ওয়েবসাইট দেখা যায় না।' },
        span,
      ),
    );
  }
  if (!official && RISKY_TLDS.has(tld)) {
    flags.push(
      mk(
        'linkTld',
        0.25,
        { en: `Unusual address ending (.${tld})`, bn: `অস্বাভাবিক ঠিকানার শেষাংশ (.${tld})` },
        { en: `Cheap endings like .${tld} are popular with scam sites. Not always bad — but banks and bKash never use them.`, bn: `.${tld}-এর মতো সস্তা ঠিকানা প্রতারণার সাইটে বেশি দেখা যায়। সবসময় খারাপ নয় — তবে ব্যাংক বা বিকাশ কখনো এগুলো ব্যবহার করে না।` },
        span,
      ),
    );
  }
  if (!official && (FREE_HOSTS.has(domain) || host.startsWith('sites.google.com'))) {
    flags.push(
      mk(
        'linkFreeHost',
        0.2,
        { en: 'Made on a free website builder', bn: 'ফ্রি ওয়েবসাইট বিল্ডারে বানানো' },
        { en: `Anyone can create a page on ${domain} in minutes. Official companies use their own domain.`, bn: `${domain}-এ যে কেউ কয়েক মিনিটে পেজ বানাতে পারে। অফিসিয়াল প্রতিষ্ঠান নিজস্ব ডোমেইন ব্যবহার করে।` },
        span,
      ),
    );
  }
  if (domain === 'forms.gle' || (host === 'docs.google.com' && url.pathname.startsWith('/forms')) || host === 'forms.office.com') {
    flags.push(
      mk(
        'linkForm',
        0.2,
        { en: 'Link opens an online form', bn: 'লিংকটি একটি অনলাইন ফর্ম' },
        { en: 'Fine for surveys, but never type passwords, PINs, OTPs or NID numbers into a form someone sent you.', bn: 'জরিপের জন্য ঠিক আছে, কিন্তু কারো পাঠানো ফর্মে কখনো পাসওয়ার্ড, পিন, ওটিপি বা এনআইডি নম্বর লিখবেন না।' },
        span,
      ),
    );
  }
  if (CHAT_DOMAINS.has(domain) || host === 'chat.whatsapp.com') {
    flags.push(
      mk(
        'linkChat',
        0.08,
        { en: 'Moves you to a private WhatsApp/Telegram chat', bn: 'ব্যক্তিগত হোয়াটসঅ্যাপ/টেলিগ্রাম চ্যাটে নিয়ে যাচ্ছে' },
        { en: 'Not bad by itself, but job and investment scams prefer private chats where they’re harder to report.', bn: 'নিজে খারাপ নয়, তবে চাকরি ও বিনিয়োগ প্রতারকেরা ব্যক্তিগত চ্যাট পছন্দ করে, যেখানে রিপোর্ট করা কঠিন।' },
        span,
        ['task', 'job'],
      ),
    );
  }
  if (hasScheme && url.protocol === 'http:') {
    flags.push(
      mk(
        'linkHttp',
        0.1,
        { en: 'Link is not secure (http)', bn: 'লিংকটি নিরাপদ নয় (http)' },
        { en: 'Anything typed on an http page can be read by others on the network.', bn: 'http পেজে যা লিখবেন, নেটওয়ার্কের অন্যরা তা দেখতে পারে।' },
        span,
      ),
    );
  }
  if (!official && !isIp) {
    const sub = labels.length - domain.split('.').length;
    const hyphens = (sld.match(/-/g) ?? []).length;
    if (sub >= 3 || hyphens >= 2 || host.length > 40) {
      flags.push(
        mk(
          'linkMessy',
          0.15,
          { en: 'Long, confusing address', bn: 'লম্বা, বিভ্রান্তিকর ঠিকানা' },
          { en: 'Extra parts like “secure-login.verify.example.top” are added to look official. Read the part right before the ending.', bn: '“secure-login.verify.example.top”-এর মতো বাড়তি অংশ অফিসিয়াল দেখানোর জন্য জোড়া হয়। শেষাংশের ঠিক আগের নামটি দেখুন।' },
          span,
        ),
      );
    }
    if (BAIT.test(host.replace(domain, sld) + url.pathname)) {
      flags.push(
        mk(
          'linkBait',
          0.12,
          { en: 'Address uses bait words (login, verify, bonus…)', bn: 'ঠিকানায় টোপ শব্দ (login, verify, bonus…)' },
          { en: 'Words like “verify”, “login” or “bonus” in an unknown address are a common phishing trick.', bn: 'অচেনা ঠিকানায় “verify”, “login” বা “bonus”-এর মতো শব্দ ফিশিংয়ের সাধারণ কৌশল।' },
          span,
        ),
      );
    }
  }
  if (url.port && url.port !== '80' && url.port !== '443') {
    flags.push(
      mk(
        'linkPort',
        0.15,
        { en: 'Link uses an unusual port', bn: 'লিংকে অস্বাভাবিক পোর্ট' },
        { en: 'Normal websites don’t need numbers like “:8080” in the address.', bn: 'সাধারণ ওয়েবসাইটের ঠিকানায় “:৮০৮০”-এর মতো নম্বর লাগে না।' },
        span,
      ),
    );
  }

  const risk = 1 - flags.reduce((p, f) => p * (1 - f.weight), 1);
  let verdict: LinkVerdict;
  if (official && risk <= 0.2) verdict = 'official';
  else if (risk >= 0.5) verdict = 'danger';
  else if (risk >= 0.15) verdict = 'caution';
  else verdict = 'unknown';

  return { raw, host, domain, span, verdict, risk, official, flags };
}

export function analyzeLinks(text: string): LinkReport[] {
  return extractLinks(text)
    .map((l) => analyzeLink(l.raw, l.span))
    .filter((l): l is LinkReport => l !== null);
}
