// Scam-signal patterns for Bangla, English and Banglish (romanised Bangla).
//
// Every pattern is a plain regex source. They are compiled through
// normalizePattern() so that Bangla nukta letters and zero-width joiners
// match no matter how the user's keyboard encoded them.
//
// JS `\b` only understands ASCII words, so for Bangla we use S/E below:
// "not preceded / not followed by another Bangla character".

import { normalizePattern } from './normalize.ts';
import type { L10n, ScamType } from './types.ts';

const BNC = '\\u0980-\\u09FF';
export const S = `(?<![${BNC}])`;
export const E = `(?![${BNC}])`;

export function rx(...parts: string[]): RegExp {
  return new RegExp(parts.map((p) => `(?:${normalizePattern(p)})`).join('|'), 'gi');
}

export function has(re: RegExp, s: string): boolean {
  re.lastIndex = 0;
  const ok = re.test(s);
  re.lastIndex = 0;
  return ok;
}

export function firstMatch(re: RegExp, s: string): RegExpExecArray | null {
  re.lastIndex = 0;
  const m = re.exec(s);
  re.lastIndex = 0;
  return m;
}

// ---------------------------------------------------------------------------
// Context signals (never shown alone; used to combine evidence)
// ---------------------------------------------------------------------------

export const CTX = {
  brand: rx(
    String.raw`\b(?:bkash|b-kash|bikash|nagad|rocket|upay|u-pay|dbbl|dutch[- ]?bangla|mobile banking|bank|sonali|janata|agrani|islami|brac|city ?bank|ebl|prime bank|bangladesh bank|mfs|grameenphone|gp|robi|banglalink|teletalk|airtel)\b`,
    String.raw`${S}(?:বিকাশ|নগদ|রকেট|উপায়|ব্যাংক|ব্যাঙ্ক|মোবাইল ব্যাংকিং|সোনালী|জনতা|অগ্রণী|ইসলামী|ব্র্যাক|ডাচ-বাংলা|ডাচ বাংলা|গ্রামীণফোন|গ্রামীণ ফোন|বাংলালিংক|টেলিটক|এয়ারটেল|রবি${E})`,
  ),
  job: rx(
    String.raw`\b(?:job|jobs|vacancy|vacancies|hiring|recruit(?:ment|ing)?|salary|part[- ]?time|full[- ]?time|work from home|wfh|online (?:job|work|income)|earn(?:ing)?|income|employment|apply now|position|interview|appointment letter|joining)\b`,
    String.raw`${S}(?:চাকরি|চাকুরি|চাকুরী|চাকরী|নিয়োগ|বেতন|পার্ট টাইম|পার্টটাইম|ফুল টাইম|ঘরে বসে|অনলাইন জব|অনলাইনে আয়|আয় করুন|ইনকাম|জব${E}|আবেদন|ইন্টারভিউ|সাক্ষাৎকার|যোগদান|নিয়োগপত্র)`,
    String.raw`\b(?:chakri|chakuri|niyog|beton|ghore boshe|income koren|aay koren)\b`,
  ),
  txn: rx(
    String.raw`\b(?:you have received|received tk|cash ?in|trx ?id|txn ?id|transaction id|balance:? ?tk|money received)\b`,
    String.raw`(?:টাকা গ্রহণ|ক্যাশ ইন|গ্রহণ করেছেন|ট্রানজেকশন আইডি|ট্রানজেকশন|টাকা পেয়েছেন|জমা হয়েছে)`,
  ),
  chat: rx(
    String.raw`\b(?:whatsapp|telegram|imo|signal|viber)\b|wa\.me|t\.me\/`,
    String.raw`হোয়াটসঅ্যাপ|হোয়াটস অ্যাপ|হোয়াটসআপ|টেলিগ্রাম|${S}ইমো${E}`,
  ),
  install: rx(
    String.raw`\b(?:download|install)\b[^.!?\n]{0,30}\b(?:app|apps|application|software)\b`,
    String.raw`(?:অ্যাপ|অ্যাপস|এপস|এপ|সফটওয়্যার)[^।!?\n]{0,20}(?:ডাউনলোড|ইন্সটল|ইনস্টল)`,
  ),
  playStore: rx(String.raw`\b(?:play ?store|google play|app ?store)\b`, String.raw`প্লে ?স্টোর`),
  teletalk: rx(String.raw`\bteletalk\b`, String.raw`টেলিটক`),
  contact: rx(
    String.raw`\b(?:call|contact|whatsapp|imo|telegram|message|sms|text|reach|dial|knock)\b`,
    String.raw`(?:যোগাযোগ|কল|ফোন|মেসেজ|এসএমএস|হোয়াটসঅ্যাপ|ইমো|নাম্বারে|নম্বরে)`,
    String.raw`\b(?:jogajog|call koren|phone koren|number e)\b`,
  ),
};

// ---------------------------------------------------------------------------
// Secret codes, requests and negation (used for clause-level analysis)
// ---------------------------------------------------------------------------

export const CRED_STRONG = rx(
  String.raw`\b(?:otp|o\.t\.p|pin(?: number| no| code)?|password|passcode|pass code|verification code|verify code|security code|secret code|confirmation code|cvv|cvc|one[- ]time (?:password|code|pin))\b`,
  String.raw`${S}(?:ওটিপি|পিন|পাসওয়ার্ড|পাসওয়ার্ড|ভেরিফিকেশন কোড|ভেরিফাই কোড|সিকিউরিটি কোড|কনফার্মেশন কোড|গোপন (?:নম্বর|নাম্বার|কোড|পিন))`,
);

export const CRED_WEAK = rx(String.raw`\bcode\b`, String.raw`${S}কোড`);

/** "a code was sent to your phone" — makes a bare "code" mean a secret code. */
export const CODE_CONTEXT = rx(
  String.raw`\bcode\b[^.!?\n]{0,30}\b(?:you (?:just )?(?:received|got)|sent to (?:your|you)|we (?:just )?sent|came to your|on your (?:phone|mobile|number))\b`,
  String.raw`\b(?:received|got) (?:a |the |an )?(?:\d+[- ]digit )?(?:code|sms|message)\b`,
  String.raw`(?:মোবাইলে|ফোনে|নাম্বারে|নম্বরে)[^।!?\n]{0,25}(?:কোড|মেসেজ|এসএমএস)`,
  String.raw`(?:কোড|মেসেজ|এসএমএস)[^।!?\n]{0,15}(?:গেছে|এসেছে|আসবে|যাবে|পাঠানো হয়েছে|পাঠিয়েছি|পাবেন)`,
  String.raw`\b(?:code|sms|msg)\b[^.!?\n]{0,15}\b(?:geche|eseche|asbe|jabe|pathaisi|pathiyechi)\b`,
);

/** Someone to hand the code to: "tell ME", "send to THIS number". */
export const TARGET = rx(
  String.raw`\b(?:me|us|to this number|to the caller|our agent|the agent|our officer)\b`,
  String.raw`${S}(?:আমাকে|আমাদের|আমার কাছে|এই নাম্বারে|এই নম্বরে)`,
  String.raw`\b(?:amake|amader|amar kache)\b`,
);

export const REQUEST = rx(
  String.raw`\b(?:share|send|tell|give|provide|forward|reply(?: with)?|read (?:it |them )?out|say|disclose|text (?:me|us|it)|sms (?:me|us|it))\b`,
  String.raw`${S}(?:বলুন|বলেন|বলো|বল|বলবেন|বলে দিন|বলে দেন|(?<!\d\s?)দিন|(?<!\d\s?)দেন|দাও|দিবেন|দেবেন|দিয়ে দিন|পাঠান|পাঠাবেন|পাঠাও|পাঠিয়ে দিন|জানান|জানাবেন|জানিয়ে দিন|শেয়ার করুন|শেয়ার করেন|শেয়ার করো|লিখে দিন|লিখুন)${E}`,
  String.raw`\b(?:bolen|bolun|bolo|bolben|bole din|bole den|den|din|dao|diben|deben|diye din|pathan|pathaben|pathao|pathiye din|janan|janaben|share koren|share korun|likhe din)\b`,
);

/** Direct questions: "what is the OTP?", "কোডটা কত?" */
export const REQUEST_Q = rx(
  String.raw`\bwhat(?:'s| is) (?:the |your )?(?:otp|code|pin)\b`,
  String.raw`(?:কোড|ওটিপি|পিন)(?:টি|টা)?\s*(?:কত|কী|কি)${E}`,
  String.raw`\b(?:code|otp|pin)\s*(?:ta|ti)?\s*(?:koto|ki)\b`,
);

export const NEGATION = rx(
  String.raw`\b(?:do not|don't|dont|never|not to|no one|nobody|will not|won't|shouldn't|should not|must not)\b`,
  String.raw`(?:বেন|বে|বি|বো)\s*না${E}`,
  String.raw`${S}(?:কখনো|কখনও|কখনোই|কখনই|নিষেধ)`,
  String.raw`চা(?:য়|ইবে|ইবেন)\s*না${E}`,
  String.raw`\b(?:diben|deben|bolben|korben|janaben|pathaben|dibe|bolbe) na\b`,
  String.raw`\b(?:kokhono|kokhonoi)\b`,
);

export const PERSONAL_INFO = rx(
  String.raw`\b(?:nid(?: card| number| no)?|national id|card number|card no|expiry date|account number|bank details|date of birth|mother'?s name|selfie|photo of (?:your )?(?:nid|id))\b`,
  String.raw`${S}(?:এনআইডি|জাতীয় পরিচয়পত্র|জন্ম নিবন্ধন|কার্ড নম্বর|কার্ড নাম্বার|একাউন্ট নম্বর|একাউন্ট নাম্বার|অ্যাকাউন্ট নম্বর|অ্যাকাউন্ট নাম্বার|জন্ম তারিখ|মায়ের নাম|সেলফি)`,
);

/** Bangladeshi mobile numbers: 01XXXXXXXXX, +8801XXXXXXXXX, with optional dashes/spaces. */
export const PHONE = /(?<!\d)(?:\+?88\s?)?01[3-9]\d{2}[-\s]?\d{3}[-\s]?\d{3}(?!\d)/g;

// ---------------------------------------------------------------------------
// Visible rules
// ---------------------------------------------------------------------------

export interface Rule {
  id: string;
  weight: number;
  types: ScamType[];
  re: RegExp;
  title: L10n;
  detail: L10n;
  /** Return false to ignore a particular match. */
  guard?: (norm: string, match: RegExpMatchArray) => boolean;
}

/** A government job notice that collects its fee through Teletalk. */
export function isTeletalkApplication(norm: string): boolean {
  return has(CTX.teletalk, norm) && /আবেদন ফি|application fee/i.test(norm);
}

const nearSecret = (norm: string, m: RegExpMatchArray): boolean => {
  const i = m.index ?? 0;
  const window = norm.slice(Math.max(0, i - 80), i + m[0].length + 80);
  return has(CRED_STRONG, window) || has(CRED_WEAK, window);
};

export const RULES: Rule[] = [
  {
    id: 'accountThreat',
    weight: 0.35,
    types: ['phishing', 'impersonation'],
    re: rx(
      String.raw`\b(?:account|a\/c|sim|card|wallet|id|page|profile|number)\b[^.!?\n]{0,40}\b(?:will be|has been|have been|is|are|was|gets?|getting|going to be)\s+(?:permanently\s+|temporarily\s+)?(?:blocked|suspended|closed|deactivated|disabled|locked|terminated|banned|restricted|frozen|deleted)\b`,
      String.raw`\b(?:to avoid|or else|otherwise|failure to|failing which|or your)\b[^.!?\n]{0,60}\b(?:block|suspend|clos|deactivat|disabl|terminat|ban|lock|delet)`,
      String.raw`(?:একাউন্ট|অ্যাকাউন্ট|এ্যাকাউন্ট|হিসাব|সিম|আইডি|পেজ|কার্ড|ওয়ালেট|নাম্বার|নম্বর)[^।!?\n]{0,40}(?:বন্ধ|ব্লক|স্থগিত|বাতিল|নিষ্ক্রিয়|লক|ডিজেবল|ডিএক্টিভ|ডিলিট)[^।!?\n]{0,15}(?:হয়ে যাবে|হবে|করা হবে|হয়েছে|করা হয়েছে|হতে পারে|যাবে|করে দেওয়া হবে|করে দেয়া হবে)`,
      String.raw`\b(?:account|sim|id|page|number)\b[^.!?\n]{0,40}\b(?:bondho|bandho|bondo|block|lock|disable)\s*(?:hoye jabe|hoya jabe|hobe|kora hobe|hoyeche|hoise|hoyse|kore deya hobe)\b`,
    ),
    title: { en: 'Threatens to block or close your account', bn: 'অ্যাকাউন্ট বন্ধ বা ব্লক করার হুমকি' },
    detail: {
      en: "Scammers create panic so you act without thinking. Real companies don't close accounts through a text message — check by calling the official helpline yourself.",
      bn: 'আতঙ্ক তৈরি করে যাতে আপনি না ভেবে কাজ করেন। আসল প্রতিষ্ঠান মেসেজে হুমকি দিয়ে অ্যাকাউন্ট বন্ধ করে না — নিজে অফিসিয়াল হেল্পলাইনে ফোন করে যাচাই করুন।',
    },
  },
  {
    id: 'urgency',
    weight: 0.15,
    types: [],
    re: rx(
      String.raw`\b(?:urgent(?:ly)?|immediately|right now|asap|within \d+ ?(?:hours?|hrs?|minutes?|mins?|days?)|last chance|final (?:notice|warning|reminder)|today only|expires? (?:today|soon|tonight)|act (?:now|fast)|hurry|limited (?:time|seats|slots)|only \d+ (?:seats|slots) left)\b`,
      String.raw`${S}(?:জরুরি|জরুরী|এখনই|এখুনি|অবিলম্বে|তাড়াতাড়ি|আজই|আজকের মধ্যেই?|শেষ সুযোগ|শেষ সময়|সীমিত সময়|সীমিত আসন)`,
      String.raw`\d+\s*(?:ঘণ্টা|ঘন্টা|মিনিট|দিন)(?:ের)?\s*মধ্যে`,
      String.raw`\b(?:joruri|jaruri|ekhoni|ekhuni|taratari|ajkei|shesh shujog|sesh sujog)\b`,
    ),
    title: { en: 'Rushes you to act now', bn: 'এখনই কিছু করতে তাড়া দিচ্ছে' },
    detail: {
      en: 'Pressure like “within 24 hours” or “last chance” is a classic trick to stop you from checking.',
      bn: '“২৪ ঘণ্টার মধ্যে” বা “শেষ সুযোগ” — এমন চাপ দেওয়া পুরোনো কৌশল, যাতে আপনি যাচাই করার সময় না পান।',
    },
    // Official government application deadlines ("pay within 72 hours via Teletalk") are not pressure tactics.
    guard: (norm) => !isTeletalkApplication(norm),
  },
  {
    id: 'prize',
    weight: 0.45,
    types: ['prize'],
    re: rx(
      String.raw`\b(?:you(?:'ve| have)? (?:won|been selected)|you are (?:the |a |our )?(?:lucky )?winner|winner of|lottery|lucky (?:draw|winner|customer|number|coupon)|jackpot|claim (?:your|the) (?:prize|reward|gift|winnings)|selected (?:for|as) (?:a |the )?(?:winner|prize)|won (?:a |an |the )?(?:prize|gift|iphone|car|motorcycle|bike|laptop|tk|taka|bdt|\d))\b`,
      String.raw`${S}(?:লটারি|লটারী|লাকি ড্র|লাকি কুপন|ভাগ্যবান বিজয়ী|পুরস্কার জিতেছেন|পুরস্কার পেয়েছেন|পুরস্কৃত|বিজয়ী হয়েছেন|জিতেছেন|জিতে নিয়েছেন)`,
      String.raw`অভিনন্দন[^।!?\n]{0,60}(?:জিত|পুরস্কার|বিজয়ী|নির্বাচিত)`,
      String.raw`\b(?:lottery|jitechen|jitesen|jitsen|puroskar|purushkar|bijoyi|lucky draw|vaggoban)\b`,
    ),
    title: { en: 'Says you won a prize or lottery', bn: 'পুরস্কার বা লটারি জেতার কথা বলছে' },
    detail: {
      en: "If you didn't enter a contest, you didn't win one. Fake prizes are used to make you pay a “fee” or share your details.",
      bn: 'কোনো প্রতিযোগিতায় অংশ না নিলে আপনি কিছু জেতেননি। ভুয়া পুরস্কারের লোভ দেখিয়ে “ফি” নেওয়া বা তথ্য চুরি করা হয়।',
    },
  },
  {
    id: 'advanceFee',
    weight: 0.4,
    types: ['prize', 'job', 'parcel', 'loan'],
    re: rx(
      String.raw`\b(?:registration|processing|delivery|service|clearance|customs|security|release|activation|verification|application|admission|training|insurance|transfer|handling|file|unlock|withdraw(?:al)?|joining|form|vat|tax)\s*(?:fee|fees|charge|charges|cost|money|deposit|amount)\b`,
      String.raw`\b(?:pay|send|deposit)\b[^.!?\n]{0,30}\b(?:first|in advance|beforehand|before (?:joining|delivery|we|you))\b`,
      String.raw`\bsecurity (?:deposit|money)\b|\badvance (?:payment|money|fee)\b`,
      String.raw`(?:রেজিস্ট্রেশন|রেজিষ্ট্রেশন|নিবন্ধন|প্রসেসিং|ডেলিভারি|সার্ভিস|কাস্টমস|জামানত|সিকিউরিটি|ট্রেনিং|প্রশিক্ষণ|আবেদন|ফাইল|ফরম|ফর্ম|ভ্যাট|ট্যাক্স|ভেরিফিকেশন|এক্টিভেশন|অ্যাক্টিভেশন|উইথড্র|ক্লিয়ারেন্স|জয়েনিং)\s*(?:ফি|ফী|চার্জ|খরচ|বাবদ|মানি)`,
      String.raw`${S}অগ্রিম${E}|${S}অগ্রিম\s*(?:টাকা|ফি|পেমেন্ট)`,
      String.raw`আগে\s*(?:টাকা|ফি)[^।!?\n]{0,20}(?:দিতে|পাঠাতে|জমা)`,
      String.raw`${S}ফি\s*(?:বাবদ|হিসেবে|দিতে হবে|পাঠাতে হবে|জমা দিতে হবে|জমা দিন)|${S}জামানত`,
      String.raw`\b(?:registration fee|processing fee|delivery charge|agrim|advance taka|fee dite hobe|charge dite hobe|jamanot|joma dite hobe)\b`,
    ),
    title: { en: 'Asks you to pay a fee first', bn: 'আগে টাকা বা ফি দিতে বলছে' },
    detail: {
      en: '“Registration”, “processing” or “delivery” fees before you get a job, prize, loan or parcel are the most common trick. Real employers and prizes don’t ask for money.',
      bn: 'চাকরি, পুরস্কার, লোন বা পার্সেলের আগে “রেজিস্ট্রেশন”, “প্রসেসিং” বা “ডেলিভারি” ফি চাওয়া সবচেয়ে প্রচলিত প্রতারণা। আসল চাকরিদাতা বা পুরস্কার টাকা চায় না।',
    },
    // Government job applications legitimately take a fee through Teletalk.
    guard: (norm, m) => {
      if (!isTeletalkApplication(norm)) return true;
      const i = m.index ?? 0;
      return !/আবেদন|application/i.test(norm.slice(Math.max(0, i - 40), i + m[0].length + 40));
    },
  },
  {
    id: 'moneyRequest',
    weight: 0.2,
    types: [],
    re: rx(
      String.raw`(?<!\b(?:we|i|they|will|'ll|who|which|that|to|can|you'll|company|agency)\s)\b(?:send|transfer|pay|deposit|recharge|top ?up)\b[^.!?\n]{0,40}(?:\bto (?:this|my|our|the following|below|given|that) (?:number|account|bkash|nagad|rocket|wallet)|\bto (?:bkash|nagad|rocket|upay)?\s*(?:number\s*)?(?:\+?88)?01[3-9]\d|\bme\b|\bus\b)`,
      String.raw`(?<!\b(?:we|i|they|will|'ll|who|which|that|to|can|you'll|company|agency)\s)\b(?:send|transfer|pay|deposit)\s+(?:me\s+|us\s+)?(?:tk\.?|taka|bdt|৳|\$)\s*\d`,
      String.raw`(?<!\b(?:we|i|they|will|'ll|who|which|that|to|can|you'll|company|agency)\s)\b(?:send|transfer|pay|deposit)\s+(?:me\s+|us\s+)?\d[\d,]*\s*(?:tk|taka|bdt|৳)\b`,
      String.raw`(?:টাকা|টাকাটা|টাকাগুলো|ফি|পেমেন্ট)[^।!?\n]{0,25}(?:পাঠান|পাঠাবেন|পাঠাও|পাঠিয়ে দিন|পাঠিয়ে দেন|(?<!\d\s?)দিন|(?<!\d\s?)দেন|দাও|জমা দিন|জমা করুন|পরিশোধ করুন|রিচার্জ করুন|সেন্ড মানি করুন|সেন্ড মানি করেন|বিকাশ করুন|বিকাশ করেন|বিকাশ করো|নগদ করুন|নগদ করেন)${E}`,
      String.raw`(?:সেন্ড মানি|ক্যাশ আউট|ক্যাশআউট)\s*(?:করুন|করেন|করো|করে দিন)${E}`,
      String.raw`\b(?:taka|tk)\b[^.!?\n]{0,25}\b(?:pathan|pathaben|pathao|pathiye din|pathay den|den|din|dao|send koren|send korun|bkash koren|bkash korun|bikash koren|nagad koren)\b`,
      String.raw`\b(?:send money|cash ?out) (?:koren|korun|koro)\b`,
    ),
    title: { en: 'Asks you to send money', bn: 'টাকা পাঠাতে বলছে' },
    detail: {
      en: "Never send money to someone you can't verify, especially to a personal bKash or Nagad number.",
      bn: 'যাচাই করতে পারছেন না এমন কাউকে টাকা পাঠাবেন না — বিশেষ করে ব্যক্তিগত বিকাশ বা নগদ নম্বরে।',
    },
  },
  {
    id: 'wrongSend',
    weight: 0.65,
    types: ['wrongSend'],
    re: rx(
      String.raw`\b(?:sent|transferred|send|deposited|recharged)\b[^.!?\n]{0,30}\b(?:by mistake|mistakenly|wrongly|accidentally|by accident|wrong number|to the wrong)\b`,
      String.raw`\b(?:mistakenly|accidentally|wrongly)\b[^.!?\n]{0,20}\b(?:sent|transferred|deposited)\b`,
      String.raw`\b(?:please |pls |plz |kindly )?(?:return|send back|give back|refund)\s+(?:the |my |that |this )?(?:money|tk|taka|amount)\b`,
      String.raw`${S}(?:ভুল|ভূল|ভুলে|ভুলবশত|ভুলক্রমে)[^।!?\n]{0,30}(?:টাকা|পাঠি|চলে গেছে|সেন্ড|ঢুকে|রিচার্জ)`,
      String.raw`(?:টাকা|টাকাটা|টাকাগুলো)[^।!?\n]{0,15}ফেরত\s*(?:দিন|দেন|দাও|পাঠান|পাঠাবেন|দিবেন|দেবেন|চাই|দিয়ে দিন)`,
      String.raw`\b(?:vul|vhul|bhul|vule|bhule)\b[^.!?\n]{0,25}\b(?:taka|tk|pathaisi|pathiyechi|pathaichi|pathiye|chole geche|send|recharge)\b`,
      String.raw`\b(?:taka|tk)\b[^.!?\n]{0,15}\b(?:ferot|ferat|feroth)\b`,
    ),
    title: { en: '“Sent money by mistake” — asks for it back', bn: '“ভুল করে টাকা পাঠিয়েছি” — ফেরত চাইছে' },
    detail: {
      en: 'A very common scam in Bangladesh: they send a fake “money received” SMS, then call begging you to return it. Check your real balance first — usually no money arrived.',
      bn: 'বাংলাদেশে খুব প্রচলিত প্রতারণা: ভুয়া “টাকা এসেছে” মেসেজ পাঠিয়ে ফোন করে ফেরত চায়। আগে আসল ব্যালেন্স দেখুন — সাধারণত কোনো টাকাই আসেনি।',
    },
  },
  {
    id: 'familyDistress',
    weight: 0.12,
    types: ['family'],
    re: rx(
      String.raw`\b(?:i(?:'m| am) in (?:trouble|danger|hospital|police custody)|had an accident|met with an accident|(?:this is|it'?s) my new number|my new number|lost my phone|phone (?:got |was )?(?:stolen|lost)|i(?:'m| am) stuck|need money urgently)\b`,
      String.raw`${S}(?:বিপদে আছি|বিপদে পড়েছি|বিপদে পড়ছি|এক্সিডেন্ট|দুর্ঘটনা|হাসপাতালে|নতুন নাম্বার|নতুন নম্বর|ফোন হারিয়ে|ফোন চুরি|পুলিশে ধরেছে|পুলিশ ধরেছে|আটকে আছি|আটকা পড়েছি|খুব দরকার|খুব প্রয়োজন)`,
      String.raw`\b(?:bipode|bipod e|accident|hospital e|notun number|new number|phone harai|phone churi|police dhorse|police dhoreche|atke achi|khub dorkar|khub proyojon)\b`,
    ),
    title: { en: 'Claims an emergency or a new number', bn: 'বিপদ বা “নতুন নম্বর”-এর কথা বলছে' },
    detail: {
      en: 'Scammers pretend to be a relative or friend in trouble. Call the person on the number you already know before doing anything.',
      bn: 'প্রতারকেরা আত্মীয় বা বন্ধু সেজে বিপদের কথা বলে। কিছু করার আগে আপনার জানা পুরোনো নম্বরে ফোন করে নিশ্চিত হোন।',
    },
  },
  {
    id: 'officialClaim',
    weight: 0.1,
    types: ['impersonation'],
    re: rx(
      String.raw`\b(?:customer (?:care|service|support)|head ?office|help ?desk|support team|security team|from (?:bkash|nagad|rocket|upay|the bank|bangladesh bank|btrc|grameenphone|robi|banglalink|teletalk)|bkash office|nagad office|bank office|police|rab|detective branch|db police|btrc|magistrate|ministry|govt\.? office|government office|meta support|facebook (?:team|support|security))\b`,
      String.raw`${S}(?:কাস্টমার কেয়ার|কাস্টমার সার্ভিস|হেড অফিস|প্রধান কার্যালয়|অফিস থেকে|কর্মকর্তা|কর্তৃপক্ষ|পুলিশ|র্যাব|ডিবি${E}|গোয়েন্দা|বিটিআরসি|আদালত|ম্যাজিস্ট্রেট|মন্ত্রণালয়|প্রশাসন)`,
      String.raw`\b(?:head office|office theke|customer care theke|police theke|bkash theke|nagad theke)\b`,
    ),
    title: { en: 'Claims to be from an office or authority', bn: 'অফিস বা কর্তৃপক্ষের নামে কথা বলছে' },
    detail: {
      en: 'Anyone can type “bKash head office” or “police”. Official bodies won’t ask for codes, PINs or money over SMS or calls.',
      bn: 'যে কেউ “বিকাশ হেড অফিস” বা “পুলিশ” লিখতে পারে। অফিসিয়াল প্রতিষ্ঠান কখনো ফোন বা মেসেজে কোড, পিন বা টাকা চায় না।',
    },
  },
  {
    id: 'tooGoodIncome',
    weight: 0.35,
    types: ['job', 'task', 'investment'],
    re: rx(
      String.raw`\b(?:earn|income|salary|profit|make|get paid)\b[^.!?\n]{0,30}\d[\d,.]*\s*(?:k\b|tk\b|taka\b|bdt\b|৳|\$|usd\b|dollars?\b)?[^.!?\n]{0,20}\b(?:daily|per day|a day|every day|each day|per hour|an hour|weekly|per week|a week|per task)\b`,
      String.raw`\b(?:no experience (?:needed|required|necessary)|without (?:any )?experience|no qualification|only (?:a )?(?:mobile|smartphone|phone) (?:needed|required)|easy (?:money|income)|work (?:only )?\d+ ?(?:hours?|hrs?|minutes?|mins?) (?:a|per) day)\b`,
      String.raw`${S}(?:প্রতিদিন|দৈনিক|দিনে|ঘণ্টায়|ঘন্টায়|সাপ্তাহিক|সপ্তাহে)[^।!?\n]{0,25}\d[\d,]*\s*(?:টাকা|৳|ডলার)`,
      String.raw`\d[\d,]*\s*(?:টাকা|৳)[^।!?\n]{0,20}(?:প্রতিদিন|দৈনিক|দিনে|সপ্তাহে)`,
      String.raw`(?:অভিজ্ঞতা|অভিজ্ঞতার)\s*(?:লাগবে না|প্রয়োজন নেই|দরকার নেই|ছাড়াই)`,
      String.raw`শুধু\s*(?:একটি|একটা)?\s*(?:মোবাইল|স্মার্টফোন)|ঘরে বসে\s*(?:আয়|ইনকাম|টাকা|উপার্জন)|সহজে\s*(?:আয়|ইনকাম|টাকা)`,
      String.raw`\b(?:ghore boshe (?:income|aay|ay|taka)|ovigggota lagbe na|ovigota lagbe na|abhiggota lagbe na|experience lagbe na|protidin \d+|daily \d+ taka)\b`,
    ),
    title: { en: 'Promises easy or very high income', bn: 'সহজে বা অনেক বেশি আয়ের প্রতিশ্রুতি' },
    detail: {
      en: '“Earn ৳3,000 a day from home, no experience needed” is almost never real. These offers end in fees or task scams.',
      bn: '“ঘরে বসে দিনে ৩,০০০ টাকা আয়, অভিজ্ঞতা লাগবে না” — প্রায় কখনোই সত্যি নয়। এগুলোর শেষে ফি বা টাস্ক প্রতারণা থাকে।',
    },
  },
  {
    id: 'task',
    weight: 0.45,
    types: ['task'],
    re: rx(
      String.raw`\b(?:like (?:and|&) (?:subscribe|share)|like (?:youtube |facebook |tiktok |instagram )?(?:videos?|posts?|pages?)|subscribe (?:to )?(?:youtube )?channels?|rate (?:products?|hotels?|apps?|movies?)|review (?:products?|hotels?)|complete (?:simple |easy |daily )?tasks?|task[- ]based|daily tasks?|per task|commission (?:per|on|for)|recharge (?:to|and) (?:unlock|upgrade)|vip (?:level|package|membership|account)|upgrade (?:your )?level|prepaid task|merchant task|order grabbing|boost (?:sales|orders))\b`,
      String.raw`(?:ভিডিও|পোস্ট|পেজ|পেইজ)\s*(?:লাইক|সাবস্ক্রাইব|শেয়ার)`,
      String.raw`লাইক\s*(?:দিয়ে|দিলেই|দিলে|করে)\s*(?:আয়|টাকা|ইনকাম)`,
      String.raw`${S}টাস্ক[^।!?\n]{0,30}(?:টাকা|আয়|ইনকাম|কমিশন|পেমেন্ট)|(?:টাকা|আয়|ইনকাম)[^।!?\n]{0,30}টাস্ক`,
      String.raw`(?:প্রতি\s*(?:টাস্ক|অর্ডার|কাজে)|টাস্ক)[^।!?\n]{0,20}কমিশন`,
      String.raw`রিভিউ\s*(?:দিয়ে|দিলে)\s*(?:আয়|টাকা)|ভিআইপি\s*(?:লেভেল|প্যাকেজ)|লেভেল আপগ্রেড`,
      String.raw`\b(?:like diye (?:income|taka|aay)|task kore|video like kore|vip package)\b`,
    ),
    title: { en: 'Pays for likes, reviews or “tasks”', bn: 'লাইক, রিভিউ বা “টাস্ক”-এর বিনিময়ে টাকা' },
    detail: {
      en: 'Task scams pay small amounts at first, then ask you to “recharge” or buy a “VIP level” to unlock bigger earnings — and you lose it all.',
      bn: 'টাস্ক প্রতারণায় প্রথমে অল্প টাকা দেয়, পরে “রিচার্জ” বা “ভিআইপি লেভেল” কিনতে বলে — শেষে সব টাকা হারিয়ে যায়।',
    },
  },
  {
    id: 'investment',
    weight: 0.55,
    types: ['investment'],
    re: rx(
      String.raw`\b(?:double (?:your |the )?(?:money|investment|profit|amount)|(?:money|investment) (?:will be )?doubled?|guaranteed (?:profit|returns?|income|earnings?)|risk[- ]free (?:profit|investment|returns?|income)|\d+(?:\.\d+)? ?% (?:daily|per day|a day|weekly|per week)|(?:daily|weekly) (?:profit|returns?) of|ponzi|mlm|multi[- ]level marketing)\b`,
      String.raw`(?:টাকা|বিনিয়োগ|ইনভেস্ট)[^।!?\n]{0,25}(?:দ্বিগুণ|ডাবল|তিনগুণ|তিন গুণ)`,
      String.raw`নিশ্চিত\s*(?:লাভ|মুনাফা|আয়|রিটার্ন|প্রফিট)|গ্যারান্টি(?:সহ|ড)?\s*(?:লাভ|মুনাফা|আয়|ইনকাম|প্রফিট)|ঝুঁকিমুক্ত|ঝুঁকি ছাড়া`,
      String.raw`(?:দৈনিক|প্রতিদিন|সাপ্তাহিক|প্রতি সপ্তাহে)[^।!?\n]{0,15}\d+(?:\.\d+)?\s*%|\d+(?:\.\d+)?\s*%[^।!?\n]{0,10}(?:দৈনিক|প্রতিদিন|সাপ্তাহিক)`,
      String.raw`\b(?:taka double|double hobe|nishchit lav|nischit lav|guaranteed lav|guarantee lav)\b`,
    ),
    title: { en: 'Promises guaranteed or doubled profit', bn: 'নিশ্চিত বা দ্বিগুণ লাভের প্রতিশ্রুতি' },
    detail: {
      en: 'No real investment is guaranteed. “Double your money” and fixed daily profits are signs of Ponzi, MLM or fake crypto schemes.',
      bn: 'কোনো আসল বিনিয়োগে লাভের গ্যারান্টি থাকে না। “টাকা দ্বিগুণ” বা প্রতিদিন নির্দিষ্ট লাভ — পঞ্জি, এমএলএম বা ভুয়া ক্রিপ্টো স্কিমের লক্ষণ।',
    },
  },
  {
    id: 'parcel',
    weight: 0.35,
    types: ['parcel'],
    re: rx(
      String.raw`\b(?:your (?:parcel|package|shipment|delivery|order|gift) (?:is|has been|was) (?:held|on hold|pending|stuck|returned|seized|detained|undelivered|waiting)|delivery (?:failed|attempt failed|unsuccessful)|customs (?:clearance|duty|charge|fee|department|office)|update (?:your )?(?:delivery )?address|redelivery|re-?schedule (?:the |your )?delivery)\b`,
      String.raw`\b(?:gift|package|parcel|box)\b[^.!?\n]{0,40}\b(?:from (?:uk|usa|london|america|abroad|dubai|canada|australia)|at (?:the )?airport)\b`,
      String.raw`(?:পার্সেল|প্যাকেজ|কুরিয়ার|ডেলিভারি|উপহার|গিফট)[^।!?\n]{0,40}(?:আটকে|আটক|হোল্ড|পেন্ডিং|জব্দ)`,
      String.raw`${S}কাস্টমস|এয়ারপোর্টে|বিমানবন্দরে|বিদেশ থেকে\s*(?:উপহার|গিফট|পার্সেল)`,
      String.raw`\b(?:parcel atke|customs fee|airport e atke|gift atke)\b`,
    ),
    title: { en: 'Says a parcel is stuck or needs a fee', bn: 'পার্সেল আটকে আছে বা ফি লাগবে বলছে' },
    detail: {
      en: 'Fake courier and “customs” messages — often about a “gift from abroad” — ask for a fee or your details. Check tracking only on the courier’s official site.',
      bn: 'ভুয়া কুরিয়ার বা “কাস্টমস” মেসেজ — প্রায়ই “বিদেশ থেকে উপহার” — ফি বা তথ্য চায়। ট্র্যাকিং শুধু কুরিয়ারের অফিসিয়াল সাইটে দেখুন।',
    },
  },
  {
    id: 'loan',
    weight: 0.3,
    types: ['loan'],
    re: rx(
      String.raw`\b(?:instant loan|quick loan|easy loan|loan (?:without|with no) (?:any )?(?:documents?|collateral|guarantor|security)|(?:your )?loan (?:is |has been )?approved|pre-?approved loan|get (?:a )?loan (?:in|within) \d+ ?(?:minutes?|mins?|hours?)|low[- ]interest loan|interest[- ]free loan)\b`,
      String.raw`(?:${S}লোন|${S}ঋণ)[^।!?\n]{0,30}(?:সহজ শর্তে|জামানত ছাড়া|জামানত ছাড়াই|কাগজপত্র ছাড়া|ডকুমেন্ট ছাড়া|মিনিটে|ঘণ্টায়|অনুমোদিত|সুদমুক্ত|বিনা সুদে|কম সুদে)`,
      String.raw`(?:সহজ শর্তে|জামানত ছাড়া|জামানত ছাড়াই|বিনা সুদে|সুদমুক্ত)[^।!?\n]{0,20}(?:লোন|ঋণ)`,
      String.raw`\b(?:sohoj shorte loan|loan nin|instant loan|loan paben)\b`,
    ),
    title: { en: 'Offers an instant or no-document loan', bn: 'তাৎক্ষণিক বা কাগজ ছাড়া লোনের অফার' },
    detail: {
      en: 'Fake loan offers take an “approval fee” and disappear. Some loan apps steal your contacts and photos to harass you. Borrow only from banks or registered institutions.',
      bn: 'ভুয়া লোন অফার “অনুমোদন ফি” নিয়ে উধাও হয়। কিছু লোন অ্যাপ কন্টাক্ট ও ছবি চুরি করে হয়রানি করে। শুধু ব্যাংক বা নিবন্ধিত প্রতিষ্ঠান থেকে লোন নিন।',
    },
  },
  {
    id: 'apk',
    weight: 0.55,
    types: ['malware'],
    re: rx(String.raw`\.apk\b|\bapk\b`, String.raw`এপিকে`),
    title: { en: 'Asks you to install an app file (APK)', bn: 'অ্যাপ ফাইল (APK) ইনস্টল করতে বলছে' },
    detail: {
      en: 'APK files sent by message can be fake banking apps that steal your OTPs and money. Only install apps from Google Play.',
      bn: 'মেসেজে পাঠানো APK ফাইল ভুয়া ব্যাংকিং অ্যাপ হতে পারে, যা আপনার ওটিপি ও টাকা চুরি করে। অ্যাপ শুধু Google Play থেকে নিন।',
    },
  },
  {
    id: 'remoteAccess',
    weight: 0.55,
    types: ['malware'],
    re: rx(
      String.raw`\b(?:any ?desk|team ?viewer|quick ?support|rust ?desk|airdroid|screen ?shar(?:e|ing)|share (?:your )?screen|remote (?:access|support|control))\b`,
      String.raw`স্ক্রিন শেয়ার|এনিডেস্ক|অ্যানিডেস্ক|টিমভিউয়ার|টিম ভিউয়ার`,
    ),
    title: { en: 'Asks for screen sharing or remote access', bn: 'স্ক্রিন শেয়ার বা রিমোট অ্যাক্সেস চাইছে' },
    detail: {
      en: 'Apps like AnyDesk or TeamViewer let a stranger see your screen and read your OTPs. Never install them because a caller asked.',
      bn: 'AnyDesk বা TeamViewer-এর মতো অ্যাপ দিয়ে অপরিচিত কেউ আপনার স্ক্রিন ও ওটিপি দেখতে পারে। কেউ ফোনে বললে এগুলো কখনো ইনস্টল করবেন না।',
    },
  },
  {
    id: 'secrecy',
    weight: 0.2,
    types: ['family', 'blackmail'],
    re: rx(
      String.raw`\b(?:don'?t|do not|never)\s+(?:tell|inform|let)\s+(?:anyone|anybody|your (?:family|parents|wife|husband|mom|dad|mother|father)|the (?:bank|police))\b`,
      String.raw`\bkeep (?:this|it) (?:a )?(?:secret|confidential|between us)\b`,
      String.raw`(?:${S}কাউকে|কারো কাছে|পরিবারের কাউকে|বাসায়|বাড়িতে)\s*(?:কিছু\s*)?(?:বলবেন না|বলবে না|বলবি না|বলো না|জানাবেন না|জানাবে না)`,
      String.raw`গোপন রাখ(?:ুন|বেন|বে|বি)`,
      String.raw`\b(?:kauke bolben na|kauke bolo na|kauke bolbi na|kauke janaben na|gopon rakhen|gopon rakhben|gopon rakhbe)\b`,
      String.raw`\b[a-z]+ ?ke (?:kichu )?(?:bolben|bolbe|bolbi|janaben|janabe) na\b`,
    ),
    title: { en: 'Tells you to keep it secret', bn: 'গোপন রাখতে বলছে' },
    detail: {
      en: 'Scammers say “don’t tell anyone” so family or the bank can’t warn you. Talk to someone you trust first.',
      bn: 'প্রতারকেরা “কাউকে বলবেন না” বলে, যাতে পরিবার বা ব্যাংক আপনাকে সতর্ক করতে না পারে। আগে বিশ্বস্ত কারো সাথে কথা বলুন।',
    },
    // "Don't tell this OTP to anyone" is a normal safety line, not secrecy.
    guard: (norm, m) => !nearSecret(norm, m),
  },
  {
    id: 'blackmail',
    weight: 0.6,
    types: ['blackmail'],
    re: rx(
      String.raw`\b(?:your (?:private|intimate|nude|personal|secret) (?:photos?|pictures?|pics|videos?|chats?)|i have your (?:photos?|videos?|pictures?|pics)|(?:make|go|will go|goes) (?:it |them |your (?:photos?|videos?) )?viral|leak (?:your |the )?(?:photos?|videos?|pictures?|pics|chats?)|send (?:them |it )?to (?:your )?(?:family|friends|contacts|parents)|expose you|ruin your (?:life|reputation|marriage))\b`,
      String.raw`(?:ছবি|ভিডিও|চ্যাট|স্ক্রিনশট)[^।!?\n]{0,30}(?:ভাইরাল|ছড়িয়ে|ফাঁস|লিক|পোস্ট করে|সবাইকে পাঠি|পরিবারকে পাঠি|বাসায় পাঠি)`,
      String.raw`ভাইরাল করে দি(?:ব|বো|মু|য়ে দিব)`,
      String.raw`\b(?:viral kore dibo|viral kore dimu|chobi chhoriye|chobi soriye|video viral)\b`,
    ),
    title: { en: 'Threatens to leak photos, videos or chats', bn: 'ছবি, ভিডিও বা চ্যাট ফাঁস করার হুমকি' },
    detail: {
      en: 'This is blackmail and a crime. Don’t pay — paying usually brings more demands. Save the evidence and get help (Police Cyber Support for Women: 01320000888, or 999).',
      bn: 'এটি ব্ল্যাকমেইল ও অপরাধ। টাকা দেবেন না — দিলে আরও চাইবে। প্রমাণ (স্ক্রিনশট) রাখুন এবং সাহায্য নিন (পুলিশ সাইবার সাপোর্ট ফর উইমেন: ০১৩২০০০০৮৮৮, অথবা ৯৯৯)।',
    },
  },
  {
    id: 'socialMedia',
    weight: 0.35,
    types: ['socialMedia', 'phishing'],
    re: rx(
      String.raw`\b(?:your (?:facebook |fb |instagram |meta )?(?:page|account|profile) (?:will be|has been|is being|is going to be) (?:disabled|deleted|removed|restricted|unpublished|suspended|banned)|copyright (?:violation|infringement|strike)|violat(?:ed|ion of|ing) (?:our )?community standards|meta (?:business )?(?:support|team|help ?center)|facebook (?:security|team|support|help)|blue (?:tick|badge|verification)|appeal (?:form|request|the decision))\b`,
      String.raw`(?:ফেসবুক|এফবি|পেজ|পেইজ|আইডি)[^।!?\n]{0,30}(?:ডিজেবল|ডিসেবল|রিমুভ|ডিলিট|নষ্ট)[^।!?\n]{0,15}(?:হবে|যাবে|হয়ে যাবে|করা হবে)`,
      String.raw`ব্লু ব্যাজ|ভেরিফাইড ব্যাজ|কপিরাইট`,
      String.raw`\b(?:id disable hoye jabe|page disable hoye jabe|id disable hobe)\b`,
    ),
    title: { en: 'Says your Facebook account or page will be disabled', bn: 'ফেসবুক আইডি বা পেজ বন্ধ হওয়ার কথা বলছে' },
    detail: {
      en: 'Fake “Meta Support” messages push you to a login page to steal your account. Meta doesn’t send warnings through Messenger links.',
      bn: 'ভুয়া “মেটা সাপোর্ট” মেসেজ আপনাকে লগইন পেজে নিয়ে অ্যাকাউন্ট চুরি করে। মেটা মেসেঞ্জারে লিংক পাঠিয়ে সতর্ক করে না।',
    },
  },
  {
    id: 'kycUpdate',
    weight: 0.25,
    types: ['phishing'],
    re: rx(
      String.raw`\b(?:update|verify|confirm|re-?verify|validate|reactivate|unlock)\b[^.!?\n]{0,25}\b(?:kyc|nid|account|details|information|info|identity|sim|card|biometric|wallet)\b`,
      String.raw`(?:তথ্য|কেওয়াইসি|এনআইডি|একাউন্ট|অ্যাকাউন্ট|সিম|বায়োমেট্রিক|ওয়ালেট)[^।!?\n]{0,20}(?:হালনাগাদ|আপডেট|ভেরিফাই|যাচাই|রিনিউ|পুনঃনিবন্ধন|রি-রেজিস্ট্রেশন)\s*(?:করুন|করেন|করতে হবে|না করলে)`,
      String.raw`\b(?:account|info|nid|sim)\b[^.!?\n]{0,20}\b(?:update|verify) (?:korun|koren|korte hobe)\b`,
    ),
    title: { en: 'Asks you to “update” or “verify” your account', bn: 'অ্যাকাউন্ট বা তথ্য “আপডেট/ভেরিফাই” করতে বলছে' },
    detail: {
      en: 'Fake verification requests lead to pages that steal your PIN or NID details. Update information only inside the official app.',
      bn: 'ভুয়া ভেরিফিকেশন অনুরোধ এমন পেজে নিয়ে যায় যা আপনার পিন বা এনআইডি তথ্য চুরি করে। তথ্য হালনাগাদ শুধু অফিসিয়াল অ্যাপের ভেতরে করুন।',
    },
  },
  {
    id: 'legalThreat',
    weight: 0.3,
    types: ['impersonation'],
    re: rx(
      String.raw`\b(?:arrest warrant|legal action|(?:a )?case (?:will be|has been) filed|you will be arrested|court (?:notice|summons)|police case|pay (?:a )?fine|fine of)\b`,
      String.raw`(?:${S}মামলা|গ্রেফতার|গ্রেপ্তার|ওয়ারেন্ট|আইনি ব্যবস্থা|জরিমানা)[^।!?\n]{0,20}(?:হবে|করা হবে|হয়েছে|নেওয়া হবে|নেয়া হবে|দিতে হবে)`,
      String.raw`\b(?:mamla hobe|case hobe|arrest hoben|grefter|greftar)\b`,
    ),
    title: { en: 'Threatens arrest, a case or a fine', bn: 'মামলা, গ্রেফতার বা জরিমানার ভয় দেখাচ্ছে' },
    detail: {
      en: 'Police and courts don’t settle cases by bKash or phone calls. Fear is used to make you pay quickly.',
      bn: 'পুলিশ বা আদালত বিকাশে টাকা নিয়ে বা ফোনে মামলা মেটায় না। ভয় দেখিয়ে দ্রুত টাকা আদায় করাই উদ্দেশ্য।',
    },
  },
  {
    id: 'giftOffer',
    weight: 0.06,
    types: [],
    re: rx(
      String.raw`\b(?:free (?:gift|recharge|data|internet|minutes|bonus|iphone)|cash ?back|bonus|reward points?|gift (?:card|box|hamper))\b`,
      String.raw`${S}(?:ফ্রি|বিনামূল্যে|ক্যাশব্যাক|বোনাস|উপহার|গিফট)`,
    ),
    title: { en: 'Offers a free gift, bonus or cashback', bn: 'ফ্রি উপহার, বোনাস বা ক্যাশব্যাক অফার' },
    detail: {
      en: 'Real offers exist, but scammers copy them. Check the offer in the official app, not through a link.',
      bn: 'আসল অফারও থাকে, কিন্তু প্রতারকেরা নকল করে। লিংকে না গিয়ে অফিসিয়াল অ্যাপে অফারটি যাচাই করুন।',
    },
  },
];

export const CRED_REQUEST_TEXT = {
  title: { en: 'Asks for your OTP, PIN or password', bn: 'আপনার ওটিপি, পিন বা পাসওয়ার্ড চাইছে' },
  detail: {
    en: 'This is the #1 sign of a scam. bKash, Nagad, banks and companies NEVER ask for your OTP or PIN — not by call, SMS or chat.',
    bn: 'এটাই প্রতারণার সবচেয়ে বড় লক্ষণ। বিকাশ, নগদ, ব্যাংক বা কোনো প্রতিষ্ঠান কখনোই ফোন, এসএমএস বা চ্যাটে ওটিপি বা পিন চায় না।',
  },
};

export const PERSONAL_INFO_TEXT = {
  title: { en: 'Asks for your NID, card or account details', bn: 'এনআইডি, কার্ড বা অ্যাকাউন্টের তথ্য চাইছে' },
  detail: {
    en: 'Your NID, card number and date of birth can be used to open accounts or take loans in your name. Share them only on official sites you opened yourself.',
    bn: 'আপনার এনআইডি, কার্ড নম্বর ও জন্ম তারিখ দিয়ে আপনার নামে অ্যাকাউন্ট খোলা বা লোন নেওয়া যায়। নিজে খোলা অফিসিয়াল সাইট ছাড়া কোথাও দেবেন না।',
  },
};
