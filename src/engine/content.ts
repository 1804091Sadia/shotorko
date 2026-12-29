import type { L10n, Level, ScamType } from './types.ts';

export const SCAM_LABEL: Record<ScamType, L10n> = {
  otp: { en: 'OTP / PIN theft', bn: 'ওটিপি/পিন চুরি' },
  wrongSend: { en: '“Wrong send” refund scam', bn: '“ভুলে টাকা পাঠানো” প্রতারণা' },
  prize: { en: 'Fake prize / lottery', bn: 'ভুয়া পুরস্কার/লটারি' },
  job: { en: 'Fake job offer', bn: 'ভুয়া চাকরির অফার' },
  task: { en: 'Task / commission scam', bn: 'টাস্ক/কমিশন প্রতারণা' },
  investment: { en: 'Investment / Ponzi scam', bn: 'বিনিয়োগ/পঞ্জি প্রতারণা' },
  family: { en: 'Fake relative in trouble', bn: 'আত্মীয় সেজে প্রতারণা' },
  impersonation: { en: 'Impersonating an official', bn: 'অফিসিয়াল সেজে প্রতারণা' },
  phishing: { en: 'Phishing (fake website)', bn: 'ফিশিং (নকল ওয়েবসাইট)' },
  parcel: { en: 'Fake parcel / customs', bn: 'ভুয়া পার্সেল/কাস্টমস' },
  loan: { en: 'Fake loan offer', bn: 'ভুয়া লোন অফার' },
  malware: { en: 'Malicious app / remote access', bn: 'ক্ষতিকর অ্যাপ/রিমোট অ্যাক্সেস' },
  blackmail: { en: 'Blackmail / sextortion', bn: 'ব্ল্যাকমেইল' },
  socialMedia: { en: 'Fake Facebook / Meta warning', bn: 'ভুয়া ফেসবুক/মেটা সতর্কবার্তা' },
};

export const LEVEL_TEXT: Record<Level, { title: L10n; sub: L10n }> = {
  high: {
    title: { en: 'Likely a scam', bn: 'সম্ভবত প্রতারণা' },
    sub: { en: 'Several strong warning signs. Do not send money, codes or details.', bn: 'একাধিক জোরালো সতর্কসংকেত। টাকা, কোড বা তথ্য দেবেন না।' },
  },
  medium: {
    title: { en: 'Suspicious', bn: 'সন্দেহজনক' },
    sub: { en: 'Some clear warning signs. Verify through an official channel before acting.', bn: 'কিছু স্পষ্ট সতর্কসংকেত আছে। কিছু করার আগে অফিসিয়াল উপায়ে যাচাই করুন।' },
  },
  low: {
    title: { en: 'Be careful', bn: 'সাবধান থাকুন' },
    sub: { en: 'A few small warning signs. Probably fine if you know the sender — but double-check.', bn: 'ছোটখাটো কিছু সতর্কসংকেত। প্রেরককে চিনলে সম্ভবত ঠিক আছে — তবু যাচাই করুন।' },
  },
  none: {
    title: { en: 'No common scam signs', bn: 'প্রচলিত প্রতারণার লক্ষণ নেই' },
    sub: { en: 'We didn’t find known red flags. That’s not a guarantee — trust your instincts.', bn: 'পরিচিত কোনো সতর্কসংকেত পাইনি। তবে এটা নিশ্চয়তা নয় — নিজের সন্দেহকে গুরুত্ব দিন।' },
  },
};

const HELPLINES: L10n = {
  en: 'Hang up and call the official helpline yourself: bKash 16247, Nagad 16167, Rocket 16216.',
  bn: 'ফোন রেখে নিজে অফিসিয়াল হেল্পলাইনে ফোন করুন: বিকাশ ১৬২৪৭, নগদ ১৬১৬৭, রকেট ১৬২১৬।',
};

export const ADVICE: Record<ScamType, L10n[]> = {
  otp: [
    { en: 'Do not share any code, OTP or PIN — with anyone.', bn: 'কোনো কোড, ওটিপি বা পিন কাউকে দেবেন না।' },
    HELPLINES,
    { en: 'Already shared it? Call the helpline right now to block your account, then change your PIN.', bn: 'ইতিমধ্যে দিয়ে ফেলেছেন? এখনই হেল্পলাইনে ফোন করে অ্যাকাউন্ট বন্ধ করান, তারপর পিন বদলান।' },
  ],
  wrongSend: [
    { en: 'Check your real balance in the app or by USSD (bKash *247#, Nagad *167#) — the “money received” SMS is often fake.', bn: 'অ্যাপে বা ইউএসএসডি (বিকাশ *২৪৭#, নগদ *১৬৭#) দিয়ে আসল ব্যালেন্স দেখুন — “টাকা এসেছে” মেসেজটি প্রায়ই ভুয়া।' },
    { en: 'Don’t send money back yourself. If money truly arrived by mistake, the sender must ask the provider’s helpline to reverse it.', bn: 'নিজে টাকা ফেরত পাঠাবেন না। সত্যিই ভুলে টাকা এলে প্রেরককেই হেল্পলাইনে যোগাযোগ করে ফেরত নিতে হবে।' },
    { en: 'Never share an OTP or PIN while “helping” them.', bn: '“সাহায্য” করতে গিয়ে কখনো ওটিপি বা পিন দেবেন না।' },
  ],
  prize: [
    { en: 'Real prizes never ask for a fee, tax or “processing charge” first.', bn: 'আসল পুরস্কারে আগে কোনো ফি, ট্যাক্স বা “প্রসেসিং চার্জ” লাগে না।' },
    { en: 'Don’t call the number in the message. If unsure, contact the company through its official website or helpline.', bn: 'মেসেজের নম্বরে ফোন করবেন না। সন্দেহ হলে কোম্পানির অফিসিয়াল ওয়েবসাইট বা হেল্পলাইনে যোগাযোগ করুন।' },
  ],
  job: [
    { en: 'Never pay to get a job — no registration, training, uniform or security fee.', bn: 'চাকরি পেতে কখনো টাকা দেবেন না — রেজিস্ট্রেশন, ট্রেনিং, ইউনিফর্ম বা জামানত, কোনো ফি নয়।' },
    { en: 'Check the company: official website, a real office address, and listings on trusted sites like bdjobs.com.', bn: 'প্রতিষ্ঠানটি যাচাই করুন: অফিসিয়াল ওয়েবসাইট, আসল অফিসের ঠিকানা, এবং bdjobs.com-এর মতো বিশ্বস্ত সাইটে বিজ্ঞপ্তি।' },
    { en: 'Government jobs are announced on official .gov.bd websites; application fees go only through Teletalk.', bn: 'সরকারি চাকরির বিজ্ঞপ্তি থাকে .gov.bd ওয়েবসাইটে; আবেদন ফি শুধু টেলিটকের মাধ্যমে।' },
  ],
  task: [
    { en: 'Stop now. Paying to “unlock” tasks or a VIP level only grows your loss.', bn: 'এখনই থামুন। টাস্ক বা ভিআইপি লেভেল “আনলক” করতে টাকা দিলে ক্ষতি শুধু বাড়বে।' },
    { en: 'The small first payments are bait — don’t add more money to “withdraw”.', bn: 'প্রথম দিকের অল্প টাকা টোপ মাত্র — “তোলার” জন্য আর টাকা দেবেন না।' },
  ],
  investment: [
    { en: 'No real investment guarantees profit. Fixed daily returns are a Ponzi warning sign.', bn: 'কোনো আসল বিনিয়োগে লাভের গ্যারান্টি নেই। প্রতিদিন নির্দিষ্ট লাভ পঞ্জি স্কিমের লক্ষণ।' },
    { en: 'Check whether the company is licensed by Bangladesh Bank or BSEC before investing.', bn: 'বিনিয়োগের আগে দেখুন প্রতিষ্ঠানটি বাংলাদেশ ব্যাংক বা বিএসইসি-র লাইসেন্সপ্রাপ্ত কি না।' },
  ],
  family: [
    { en: 'Call the person on the number you already know, or ask another family member.', bn: 'আপনার জানা পুরোনো নম্বরে ফোন করুন, বা পরিবারের অন্য কাউকে জিজ্ঞেস করুন।' },
    { en: 'Ask a question only the real person would know.', bn: 'এমন প্রশ্ন করুন যার উত্তর শুধু আসল মানুষটিই জানে।' },
  ],
  impersonation: [
    { en: 'Hang up and call the organisation’s official number yourself (from its website or the back of your card).', bn: 'ফোন রেখে নিজে প্রতিষ্ঠানের অফিসিয়াল নম্বরে ফোন করুন (ওয়েবসাইট বা কার্ডের পেছন থেকে নম্বর নিন)।' },
    { en: 'Police, courts and companies never ask you to pay by bKash or read out codes over the phone.', bn: 'পুলিশ, আদালত বা কোনো প্রতিষ্ঠান কখনো ফোনে বিকাশে টাকা দিতে বা কোড বলতে বলে না।' },
  ],
  phishing: [
    { en: 'Don’t open the link or type anything into it.', bn: 'লিংকটি খুলবেন না, সেখানে কিছু লিখবেন না।' },
    { en: 'Open the official app, or type the official website address yourself.', bn: 'নিজে অফিসিয়াল অ্যাপ খুলুন, বা অফিসিয়াল ঠিকানা নিজে টাইপ করুন।' },
    { en: 'Already entered your details? Change your password or PIN now and call the helpline.', bn: 'ইতিমধ্যে তথ্য দিয়ে ফেলেছেন? এখনই পাসওয়ার্ড বা পিন বদলান এবং হেল্পলাইনে ফোন করুন।' },
  ],
  parcel: [
    { en: 'Track parcels only on the courier’s official website or app.', bn: 'পার্সেল ট্র্যাক করুন শুধু কুরিয়ারের অফিসিয়াল ওয়েবসাইট বা অ্যাপে।' },
    { en: 'A “gift from abroad” stuck at customs is a common romance scam — don’t pay.', bn: '“বিদেশ থেকে উপহার” কাস্টমসে আটকে আছে — এটি প্রচলিত প্রতারণা; টাকা দেবেন না।' },
  ],
  loan: [
    { en: 'Borrow only from banks or registered microfinance institutions.', bn: 'লোন নিন শুধু ব্যাংক বা নিবন্ধিত ক্ষুদ্রঋণ প্রতিষ্ঠান থেকে।' },
    { en: 'Never pay an “approval fee”, and don’t give loan apps access to your contacts or photos.', bn: 'কখনো “অনুমোদন ফি” দেবেন না, এবং লোন অ্যাপকে কন্টাক্ট বা ছবির অনুমতি দেবেন না।' },
  ],
  malware: [
    { en: 'Don’t install apps from links or APK files — only from Google Play.', bn: 'লিংক বা APK ফাইল থেকে অ্যাপ ইনস্টল করবেন না — শুধু Google Play থেকে।' },
    { en: 'Never install AnyDesk, TeamViewer or similar apps because a caller asked.', bn: 'কেউ ফোনে বললে AnyDesk, TeamViewer বা এমন অ্যাপ কখনো ইনস্টল করবেন না।' },
    { en: 'Already installed one? Uninstall it, turn on airplane mode, and call your bank or bKash helpline.', bn: 'ইনস্টল করে ফেলেছেন? আনইনস্টল করুন, এয়ারপ্লেন মোড চালু করুন, এবং ব্যাংক বা বিকাশ হেল্পলাইনে ফোন করুন।' },
  ],
  blackmail: [
    { en: 'Don’t pay and don’t send more photos — paying usually leads to more demands.', bn: 'টাকা দেবেন না, আর কোনো ছবি পাঠাবেন না — টাকা দিলে সাধারণত আরও চায়।' },
    { en: 'Save screenshots and links as evidence, then block the account.', bn: 'স্ক্রিনশট ও লিংক প্রমাণ হিসেবে রাখুন, তারপর অ্যাকাউন্টটি ব্লক করুন।' },
    { en: 'Get help: Police Cyber Support for Women 01320000888, or 999 in an emergency. It is not your fault.', bn: 'সাহায্য নিন: পুলিশ সাইবার সাপোর্ট ফর উইমেন ০১৩২০০০০৮৮৮, জরুরি হলে ৯৯৯। এতে আপনার কোনো দোষ নেই।' },
  ],
  socialMedia: [
    { en: 'Meta never asks for your password through Messenger or a form link.', bn: 'মেটা কখনো মেসেঞ্জার বা ফর্ম লিংকে আপনার পাসওয়ার্ড চায় না।' },
    { en: 'Check real warnings only in Facebook Settings → Account Status.', bn: 'আসল সতর্কবার্তা দেখুন শুধু ফেসবুকের Settings → Account Status-এ।' },
    { en: 'Turn on two-factor authentication for your account.', bn: 'অ্যাকাউন্টে টু-ফ্যাক্টর অথেনটিকেশন চালু করুন।' },
  ],
};

export const GENERAL_ADVICE: Record<Level, L10n[]> = {
  high: [
    { en: 'Talk to someone you trust before you do anything.', bn: 'কিছু করার আগে বিশ্বস্ত কারো সাথে কথা বলুন।' },
    { en: 'Lost money? Call your provider’s helpline immediately, then file a GD at your nearest police station.', bn: 'টাকা হারিয়েছেন? সাথে সাথে প্রোভাইডারের হেল্পলাইনে ফোন করুন, তারপর নিকটস্থ থানায় জিডি করুন।' },
  ],
  medium: [
    { en: 'Don’t reply, call back, or tap links until you have verified it through an official channel.', bn: 'অফিসিয়াল উপায়ে যাচাই না করা পর্যন্ত উত্তর দেবেন না, কল ব্যাক করবেন না, লিংকে চাপ দেবেন না।' },
    { en: 'Talk to someone you trust before you do anything.', bn: 'কিছু করার আগে বিশ্বস্ত কারো সাথে কথা বলুন।' },
  ],
  low: [
    { en: 'Probably fine if you know the sender — but verify through an official channel before sharing money or details.', bn: 'প্রেরককে চিনলে সম্ভবত ঠিক আছে — তবে টাকা বা তথ্য দেওয়ার আগে অফিসিয়াল উপায়ে যাচাই করুন।' },
  ],
  none: [
    { en: 'Still unsure? Contact the person or company through a number or website you already trust.', bn: 'এখনও সন্দেহ? আগে থেকে জানা নম্বর বা ওয়েবসাইটের মাধ্যমে যোগাযোগ করে নিশ্চিত হোন।' },
  ],
};

export const NOTES = {
  otpDelivery: {
    en: 'This looks like a normal one-time code message. The code is only for you — never tell it to anyone, even someone who says they’re from bKash, a bank or a company.',
    bn: 'এটি দেখতে সাধারণ ওটিপি মেসেজের মতো। কোডটি শুধু আপনার জন্য — কাউকে বলবেন না, এমনকি কেউ বিকাশ, ব্যাংক বা কোনো প্রতিষ্ঠানের লোক দাবি করলেও।',
  },
  teletalk: {
    en: 'Government job applications take the fee only through Teletalk SMS or teletalk.com.bd — never through bKash to a personal number.',
    bn: 'সরকারি চাকরির আবেদন ফি শুধু টেলিটক এসএমএস বা teletalk.com.bd-এর মাধ্যমে নেওয়া হয় — কখনো ব্যক্তিগত বিকাশ নম্বরে নয়।',
  },
  nothingFound: {
    en: 'No links, money requests or code requests found.',
    bn: 'কোনো লিংক, টাকা চাওয়া বা কোড চাওয়া পাওয়া যায়নি।',
  },
  linksByAddress: {
    en: 'We check links by their address only and never open them. If you don’t recognise a website, don’t open it.',
    bn: 'আমরা শুধু লিংকের ঠিকানা দেখে যাচাই করি, লিংক খুলি না। ওয়েবসাইটটি না চিনলে খুলবেন না।',
  },
  checkBalance: {
    en: 'Got a “money received” SMS? Check your real balance in the app or by dialing *247# (bKash) / *167# (Nagad) before doing anything.',
    bn: '“টাকা এসেছে” মেসেজ পেয়েছেন? কিছু করার আগে অ্যাপে বা *২৪৭# (বিকাশ) / *১৬৭# (নগদ) ডায়াল করে আসল ব্যালেন্স দেখুন।',
  },
} satisfies Record<string, L10n>;

export function officialLinkNote(domain: string, name: string): L10n {
  return {
    en: `${domain} belongs to ${name} (official website).`,
    bn: `${domain} হলো ${name}-এর অফিসিয়াল ওয়েবসাইট।`,
  };
}

export function namedSenderNote(sender: string): L10n {
  return {
    en: `Sent by a named sender (“${sender}”) — a good sign, but names can be faked too.`,
    bn: `নামযুক্ত প্রেরক (“${sender}”) থেকে এসেছে — ভালো লক্ষণ, তবে নামও নকল হতে পারে।`,
  };
}

export const SHORT_CODES: Record<string, string> = {
  '16247': 'bKash',
  '16167': 'Nagad',
  '16216': 'Rocket (DBBL)',
  '999': 'National Emergency Service',
};

export function shortCodeNote(code: string, name: string): L10n {
  return {
    en: `${code} is the official ${name} helpline.`,
    bn: `${code} হলো ${name}-এর অফিসিয়াল হেল্পলাইন।`,
  };
}
