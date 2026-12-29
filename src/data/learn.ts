import type { L10n, ScamType } from '../engine/types.ts';
import type { IconName } from '../components/Icon.tsx';

export interface LearnCard {
  type: ScamType;
  icon: IconName;
  how: L10n;
  signs: L10n[];
  sampleId?: string;
}

export const LEARN: LearnCard[] = [
  {
    type: 'otp',
    icon: 'lock',
    how: {
      en: 'Someone calls or texts pretending to be bKash, Nagad, a bank or your mobile operator. They talk about a problem or a prize, then ask for the code that just arrived on your phone. With it, they empty your account in minutes.',
      bn: 'কেউ বিকাশ, নগদ, ব্যাংক বা মোবাইল অপারেটরের লোক সেজে ফোন বা মেসেজ করে। কোনো সমস্যা বা পুরস্কারের কথা বলে, তারপর আপনার ফোনে আসা কোডটি চায়। কোড পেলেই কয়েক মিনিটে অ্যাকাউন্ট খালি করে দেয়।',
    },
    signs: [
      { en: 'Asks for an OTP, PIN or “the code that just came”', bn: 'ওটিপি, পিন বা “এইমাত্র আসা কোড” চায়' },
      { en: 'Claims to be “head office” or “customer care”', bn: '“হেড অফিস” বা “কাস্টমার কেয়ার” পরিচয় দেয়' },
      { en: 'Says your account will be blocked', bn: 'বলে অ্যাকাউন্ট বন্ধ হয়ে যাবে' },
    ],
    sampleId: 'otp-bn',
  },
  {
    type: 'wrongSend',
    icon: 'rotate',
    how: {
      en: 'You get a fake “money received” SMS from a regular number, then a call: “I sent it by mistake, please send it back.” No money ever arrived — you would be sending your own.',
      bn: 'সাধারণ নম্বর থেকে ভুয়া “টাকা এসেছে” মেসেজ আসে, তারপর ফোন: “ভুল করে পাঠিয়েছি, ফেরত দিন।” আসলে কোনো টাকাই আসেনি — আপনি নিজের টাকাই পাঠাবেন।',
    },
    signs: [
      { en: 'Transaction SMS from an 01X number', bn: '০১X নম্বর থেকে লেনদেনের মেসেজ' },
      { en: 'Emotional story and begging', bn: 'আবেগী গল্প আর অনুনয়' },
      { en: 'Wants the money back right away', bn: 'সাথে সাথে টাকা ফেরত চায়' },
    ],
    sampleId: 'wrongsend-bn',
  },
  {
    type: 'job',
    icon: 'briefcase',
    how: {
      en: 'Ads promise high pay for easy work, then ask for a registration, training or security fee. After you pay, they disappear — or invent another fee.',
      bn: 'সহজ কাজে বেশি বেতনের লোভ দেখায়, তারপর রেজিস্ট্রেশন, ট্রেনিং বা জামানতের ফি চায়। টাকা দিলে উধাও হয়ে যায় — অথবা নতুন কোনো ফি চায়।',
    },
    signs: [
      { en: 'Any fee before you start', bn: 'কাজ শুরুর আগে যেকোনো ফি' },
      { en: '“No experience, earn ৳3,000 a day”', bn: '“অভিজ্ঞতা লাগবে না, দিনে ৩,০০০ টাকা”' },
      { en: 'Interview only on WhatsApp or Telegram', bn: 'ইন্টারভিউ শুধু হোয়াটসঅ্যাপ বা টেলিগ্রামে' },
    ],
    sampleId: 'job-en',
  },
  {
    type: 'task',
    icon: 'thumbsUp',
    how: {
      en: 'You are paid small amounts to like videos or rate products. Then you must “recharge” or buy a VIP level to unlock bigger tasks. The more you pay, the more you lose.',
      bn: 'ভিডিও লাইক বা পণ্য রেটিংয়ের জন্য অল্প টাকা দেয়। তারপর বড় টাস্ক খুলতে “রিচার্জ” বা ভিআইপি লেভেল কিনতে বলে। যত টাকা দেবেন, তত হারাবেন।',
    },
    signs: [
      { en: 'Money for likes, reviews or “orders”', bn: 'লাইক, রিভিউ বা “অর্ডার”-এর জন্য টাকা' },
      { en: 'You must deposit to withdraw', bn: 'টাকা তুলতে আগে জমা দিতে হয়' },
      { en: 'Run from a Telegram group', bn: 'টেলিগ্রাম গ্রুপ থেকে চালানো হয়' },
    ],
    sampleId: 'task-telegram',
  },
  {
    type: 'prize',
    icon: 'gift',
    how: {
      en: 'You “won” a lottery or lucky draw you never entered. To claim it, you must first pay a processing fee or tax — and the prize never comes.',
      bn: 'যে লটারি বা লাকি ড্র-তে অংশই নেননি, সেখানে আপনি “জিতেছেন”। পুরস্কার পেতে আগে প্রসেসিং ফি বা ট্যাক্স দিতে হবে — কিন্তু পুরস্কার কখনো আসে না।',
    },
    signs: [
      { en: 'A prize you never entered for', bn: 'অংশ না নিয়েও পুরস্কার' },
      { en: 'Fee or tax to claim it', bn: 'পুরস্কার পেতে ফি বা ট্যাক্স' },
      { en: 'Personal bKash number for payment', bn: 'টাকা পাঠাতে ব্যক্তিগত বিকাশ নম্বর' },
    ],
    sampleId: 'prize-bn',
  },
  {
    type: 'family',
    icon: 'users',
    how: {
      en: 'A message from a “new number” claims to be your child, sibling or relative in trouble and asks for money urgently — and secretly.',
      bn: '“নতুন নম্বর” থেকে কেউ আপনার সন্তান, ভাই-বোন বা আত্মীয় সেজে বিপদের কথা বলে, আর জরুরি — এবং গোপনে — টাকা চায়।',
    },
    signs: [
      { en: '“This is my new number”', bn: '“এটা আমার নতুন নম্বর”' },
      { en: 'Accident, hospital or police story', bn: 'দুর্ঘটনা, হাসপাতাল বা পুলিশের গল্প' },
      { en: '“Don’t tell anyone”', bn: '“কাউকে বলবেন না”' },
    ],
    sampleId: 'family-banglish',
  },
  {
    type: 'phishing',
    icon: 'link',
    how: {
      en: 'A message with a link to a fake bKash, bank or Facebook page. Whatever you type there — PIN, password, NID — goes straight to the scammers.',
      bn: 'মেসেজে নকল বিকাশ, ব্যাংক বা ফেসবুক পেজের লিংক থাকে। সেখানে যা লিখবেন — পিন, পাসওয়ার্ড, এনআইডি — সরাসরি প্রতারকদের কাছে যায়।',
    },
    signs: [
      { en: 'Brand name in a strange address (bkash-verify.xyz)', bn: 'অদ্ভুত ঠিকানায় ব্র্যান্ডের নাম (bkash-verify.xyz)' },
      { en: '“Verify now or lose your account”', bn: '“এখনই ভেরিফাই না করলে অ্যাকাউন্ট বন্ধ”' },
      { en: 'Short links that hide the site', bn: 'ছোট লিংক যা আসল সাইট লুকায়' },
    ],
    sampleId: 'phishing-en',
  },
  {
    type: 'investment',
    icon: 'trending',
    how: {
      en: 'Groups promise guaranteed daily profit or to double your money. Early members are paid with new members’ money — until it collapses and everyone else loses.',
      bn: 'নিশ্চিত দৈনিক লাভ বা টাকা দ্বিগুণের প্রতিশ্রুতি দেয়। নতুন সদস্যদের টাকা দিয়ে পুরোনোদের লাভ দেওয়া হয় — একসময় সব ভেঙে পড়ে, বাকিরা সব হারায়।',
    },
    signs: [
      { en: '“Guaranteed” or fixed daily profit', bn: '“নিশ্চিত” বা নির্দিষ্ট দৈনিক লাভ' },
      { en: 'Pressure to join fast and recruit', bn: 'দ্রুত যোগ দেওয়া ও লোক আনার চাপ' },
      { en: 'No licence from Bangladesh Bank or BSEC', bn: 'বাংলাদেশ ব্যাংক বা বিএসইসি-র লাইসেন্স নেই' },
    ],
    sampleId: 'invest-en',
  },
  {
    type: 'parcel',
    icon: 'package',
    how: {
      en: 'A courier or “customs officer” says a parcel — often a gift from a foreign friend — is stuck and needs a fee to be released.',
      bn: 'কুরিয়ার বা “কাস্টমস কর্মকর্তা” বলে একটি পার্সেল — প্রায়ই বিদেশি বন্ধুর উপহার — আটকে আছে, ছাড়াতে ফি লাগবে।',
    },
    signs: [
      { en: '“Gift from abroad” you didn’t expect', bn: 'অপ্রত্যাশিত “বিদেশি উপহার”' },
      { en: 'Customs fee paid to a personal number', bn: 'ব্যক্তিগত নম্বরে কাস্টমস ফি' },
      { en: 'Tracking link on a strange website', bn: 'অদ্ভুত ওয়েবসাইটে ট্র্যাকিং লিংক' },
    ],
    sampleId: 'parcel-en',
  },
  {
    type: 'loan',
    icon: 'banknote',
    how: {
      en: 'Instant “no document” loans ask for an approval fee, or push an app that steals your contacts and photos to harass you later.',
      bn: 'কাগজ ছাড়া তাৎক্ষণিক লোনের অফার অনুমোদন ফি চায়, অথবা এমন অ্যাপ দেয় যা কন্টাক্ট ও ছবি চুরি করে পরে হয়রানি করে।',
    },
    signs: [
      { en: 'Loan in minutes, no documents', bn: 'কয়েক মিনিটে লোন, কাগজ লাগবে না' },
      { en: 'Approval fee before money', bn: 'টাকার আগে অনুমোদন ফি' },
      { en: 'App asks for contacts and photos', bn: 'অ্যাপ কন্টাক্ট ও ছবির অনুমতি চায়' },
    ],
    sampleId: 'loan-apk',
  },
  {
    type: 'malware',
    icon: 'smartphone',
    how: {
      en: 'You’re asked to install an APK or a screen-sharing app like AnyDesk. It lets scammers read your OTPs and control your phone while you watch.',
      bn: 'আপনাকে APK বা AnyDesk-এর মতো স্ক্রিন শেয়ারিং অ্যাপ ইনস্টল করতে বলে। এতে প্রতারকেরা আপনার ওটিপি পড়তে ও ফোন নিয়ন্ত্রণ করতে পারে।',
    },
    signs: [
      { en: 'APK file or app link in a message', bn: 'মেসেজে APK ফাইল বা অ্যাপের লিংক' },
      { en: '“Install AnyDesk so I can help you”', bn: '“AnyDesk ইনস্টল করুন, আমি সাহায্য করব”' },
      { en: 'Asks you to allow SMS or accessibility access', bn: 'এসএমএস বা অ্যাক্সেসিবিলিটির অনুমতি চায়' },
    ],
  },
  {
    type: 'blackmail',
    icon: 'eyeOff',
    how: {
      en: 'Someone threatens to leak private photos, videos or chats unless you pay. Paying never ends it — they come back for more. It is a crime, and it is not your fault.',
      bn: 'কেউ টাকা না দিলে ব্যক্তিগত ছবি, ভিডিও বা চ্যাট ফাঁস করার হুমকি দেয়। টাকা দিলেও থামে না — আরও চায়। এটি অপরাধ, এবং এতে আপনার দোষ নেই।',
    },
    signs: [
      { en: 'Threat to make photos “viral”', bn: 'ছবি “ভাইরাল” করার হুমকি' },
      { en: 'Demand for money or more photos', bn: 'টাকা বা আরও ছবির দাবি' },
      { en: 'Deadline to pay', bn: 'টাকা দেওয়ার সময়সীমা' },
    ],
  },
];
