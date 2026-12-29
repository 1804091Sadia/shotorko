import type { L10n, Level, ScamType } from '../engine/types.ts';

export interface Sample {
  id: string;
  text: string;
  sender?: string;
  truth: 'scam' | 'safe';
  /** Short name shown on example chips. */
  label: L10n;
  /** One-line lesson shown after a quiz answer. */
  lesson: L10n;
  /** Used by the test-suite. */
  expect?: { level?: Level[]; type?: ScamType };
  quiz?: boolean;
  example?: boolean;
}

// All names, numbers and links below are invented for demonstration.
export const SAMPLES: Sample[] = [
  {
    id: 'otp-bn',
    text: 'প্রিয় গ্রাহক, আমি বিকাশ হেড অফিস থেকে বলছি। আপনার একাউন্টে সমস্যা হয়েছে, ২৪ ঘণ্টার মধ্যে বন্ধ হয়ে যাবে। আপনার মোবাইলে একটি ৬ সংখ্যার কোড গেছে, কোডটি আমাকে বলুন।',
    truth: 'scam',
    label: { en: 'OTP call script', bn: 'ওটিপি চাওয়া' },
    lesson: { en: 'bKash never asks for your code. Anyone asking for it is a scammer.', bn: 'বিকাশ কখনো কোড চায় না। যে চাইবে, সে-ই প্রতারক।' },
    expect: { level: ['high'], type: 'otp' },
    quiz: true,
    example: true,
  },
  {
    id: 'otp-legit',
    sender: 'bKash',
    text: 'Your bKash verification code is 482913. It will expire in 2 minutes. Never share this code with anyone. bKash never asks for your PIN or OTP.',
    truth: 'safe',
    label: { en: 'Real OTP SMS', bn: 'আসল ওটিপি এসএমএস' },
    lesson: { en: 'A normal code message — safe, as long as you never tell the code to anyone.', bn: 'সাধারণ কোড মেসেজ — নিরাপদ, যদি কোডটি কাউকে না বলেন।' },
    expect: { level: ['none'] },
    quiz: true,
    example: true,
  },
  {
    id: 'wrongsend-bn',
    sender: '01712-558304',
    text: 'ভাই, আমি ভুল করে আপনার নাম্বারে ৫,০০০ টাকা পাঠিয়ে ফেলেছি। প্লিজ টাকাটা ফেরত দিন, আমার মা হাসপাতালে।',
    truth: 'scam',
    label: { en: '“Sent by mistake”', bn: '“ভুলে পাঠিয়েছি”' },
    lesson: { en: 'Check your real balance first — the “money received” SMS is usually fake.', bn: 'আগে আসল ব্যালেন্স দেখুন — “টাকা এসেছে” মেসেজ সাধারণত ভুয়া।' },
    expect: { level: ['high'], type: 'wrongSend' },
    quiz: true,
    example: true,
  },
  {
    id: 'fake-txn',
    sender: '01938-221704',
    text: 'You have received Tk 5,000.00 from 01755-123987. Fee Tk 0.00. Balance Tk 5,312.40. TrxID 9KD7TQ2XLP at 30/12/2026 11:42',
    truth: 'scam',
    label: { en: 'Fake “money received”', bn: 'ভুয়া “টাকা এসেছে”' },
    lesson: { en: 'Real alerts come from “bKash”, not from an 01X number.', bn: 'আসল মেসেজ আসে “bKash” নামে, ০১X নম্বর থেকে নয়।' },
    expect: { level: ['high'], type: 'wrongSend' },
    quiz: true,
  },
  {
    id: 'job-en',
    text: 'URGENT HIRING!! Part-time online job for students. Earn 3000-5000 tk daily from home, no experience needed. Registration fee only 500 tk (refundable). Contact on WhatsApp: 01611-904532',
    truth: 'scam',
    label: { en: 'Fake job ad', bn: 'ভুয়া চাকরি' },
    lesson: { en: 'Real jobs pay you. A “registration fee” means it’s a scam.', bn: 'আসল চাকরি বেতন দেয়। “রেজিস্ট্রেশন ফি” মানেই প্রতারণা।' },
    expect: { level: ['high'], type: 'job' },
    quiz: true,
    example: true,
  },
  {
    id: 'job-legit',
    text: 'We are hiring a Junior Software Engineer for our Dhaka office. Salary: BDT 45,000–60,000 per month. Apply through bdjobs.com by 15 January 2027. Shortlisted candidates will be invited for an interview.',
    truth: 'safe',
    label: { en: 'Normal job post', bn: 'সাধারণ চাকরির বিজ্ঞপ্তি' },
    lesson: { en: 'Normal salary, a trusted job site and no fee — looks fine.', bn: 'স্বাভাবিক বেতন, বিশ্বস্ত জব সাইট, কোনো ফি নেই — ঠিক আছে।' },
    expect: { level: ['none'] },
    quiz: true,
  },
  {
    id: 'phishing-en',
    text: 'Dear customer, your bKash account will be suspended within 24 hours due to incomplete KYC. Verify your account now: http://bkash-kyc-verify.xyz/login',
    truth: 'scam',
    label: { en: 'Fake bKash link', bn: 'নকল বিকাশ লিংক' },
    lesson: { en: 'bKash’s only website is bkash.com. Anything else is fake.', bn: 'বিকাশের একমাত্র ওয়েবসাইট bkash.com। অন্য সব নকল।' },
    expect: { level: ['high'], type: 'phishing' },
    quiz: true,
    example: true,
  },
  {
    id: 'family-banglish',
    text: 'Ammu ami Rafi, eta amar notun number. Ekta accident hoyeche, khub dorkar, ekhoni 8000 taka ei number e bkash koren. Abbu ke kichu bolben na plz.',
    truth: 'scam',
    label: { en: '“New number” relative', bn: '“নতুন নম্বর” আত্মীয়' },
    lesson: { en: 'Call the person’s old number first. “New number + urgent money + don’t tell anyone” is a classic.', bn: 'আগে পুরোনো নম্বরে ফোন করুন। “নতুন নম্বর + জরুরি টাকা + কাউকে বলবেন না” — পুরোনো কৌশল।' },
    expect: { level: ['high'], type: 'family' },
    quiz: true,
    example: true,
  },
  {
    id: 'friend-safe',
    text: 'Hi! Are we still meeting at Dhanmondi Lake at 5pm tomorrow? I’ll bring the notes for the exam.',
    truth: 'safe',
    label: { en: 'Friend’s message', bn: 'বন্ধুর মেসেজ' },
    lesson: { en: 'No money, codes or links — nothing to worry about.', bn: 'টাকা, কোড বা লিংক নেই — চিন্তার কিছু নেই।' },
    expect: { level: ['none'] },
    quiz: true,
  },
  {
    id: 'prize-bn',
    text: 'অভিনন্দন! আপনি গ্রামীণফোন লাকি ড্র-তে ৫ লক্ষ টাকা জিতেছেন। পুরস্কার পেতে প্রসেসিং ফি ১৫০০ টাকা এই নম্বরে বিকাশ করুন: 01822-367415',
    truth: 'scam',
    label: { en: 'Lottery prize', bn: 'লটারি পুরস্কার' },
    lesson: { en: 'A prize that needs a fee is not a prize.', bn: 'যে পুরস্কারে ফি লাগে, সেটা পুরস্কার নয়।' },
    expect: { level: ['high'], type: 'prize' },
    quiz: true,
    example: true,
  },
  {
    id: 'teletalk-safe',
    text: 'সরকারি চাকরির আবেদন: অনলাইনে আবেদন ফরম পূরণের পর ৭২ ঘণ্টার মধ্যে আবেদন ফি ২২৩ টাকা টেলিটক প্রিপেইড মোবাইল থেকে এসএমএস করে জমা দিতে হবে। বিস্তারিত: http://bpsc.teletalk.com.bd',
    truth: 'safe',
    label: { en: 'Govt. job via Teletalk', bn: 'টেলিটকে সরকারি চাকরি' },
    lesson: { en: 'Government application fees through Teletalk are normal. A fee to a personal bKash number is not.', bn: 'টেলিটকের মাধ্যমে সরকারি আবেদন ফি স্বাভাবিক। ব্যক্তিগত বিকাশ নম্বরে ফি স্বাভাবিক নয়।' },
    expect: { level: ['none'] },
    quiz: true,
  },
  {
    id: 'task-telegram',
    text: 'Hello! I’m Ayesha from an online marketing agency. We pay ৳120 per task for liking YouTube videos. Complete 10 daily tasks and earn ৳1,500+ every day. Join our Telegram: t.me/earn_daily_bd',
    truth: 'scam',
    label: { en: 'Telegram task job', bn: 'টেলিগ্রাম টাস্ক জব' },
    lesson: { en: 'Paid “likes” are the start of a task scam — next they ask you to deposit money.', bn: 'টাকার বিনিময়ে “লাইক” — টাস্ক প্রতারণার শুরু; পরে টাকা জমা দিতে বলে।' },
    expect: { level: ['high'], type: 'task' },
    quiz: true,
  },
  {
    id: 'parcel-en',
    text: 'DHL: Your parcel is on hold at customs. A gift from your friend in London is waiting at the airport. Pay customs clearance fee Tk 6,500 to release it. Call 01909-118826.',
    truth: 'scam',
    label: { en: 'Gift stuck at customs', bn: 'কাস্টমসে আটকা উপহার' },
    lesson: { en: '“Gift from abroad + customs fee” is a well-known scam.', bn: '“বিদেশ থেকে উপহার + কাস্টমস ফি” — পরিচিত প্রতারণা।' },
    expect: { level: ['high'], type: 'parcel' },
  },
  {
    id: 'marketing-safe',
    sender: 'bKash',
    text: 'bKash অ্যাপে মোবাইল রিচার্জ করলেই পাচ্ছেন ১০% ক্যাশব্যাক! অফারটি চলবে ৩১ ডিসেম্বর পর্যন্ত। বিস্তারিত: www.bkash.com',
    truth: 'safe',
    label: { en: 'Real cashback offer', bn: 'আসল ক্যাশব্যাক অফার' },
    lesson: { en: 'Official sender, official website, no code or money request.', bn: 'অফিসিয়াল প্রেরক, অফিসিয়াল ওয়েবসাইট, কোড বা টাকা চাওয়া নেই।' },
    expect: { level: ['none'] },
    quiz: true,
  },
  {
    id: 'invest-en',
    text: 'Invest 10,000 taka and get 3% daily profit — guaranteed! Your money will be doubled in 35 days. Limited slots, join our WhatsApp group now.',
    truth: 'scam',
    label: { en: '“Double your money”', bn: '“টাকা দ্বিগুণ”' },
    lesson: { en: 'Guaranteed daily profit doesn’t exist. This is a Ponzi scheme.', bn: 'নিশ্চিত দৈনিক লাভ বলে কিছু নেই। এটি পঞ্জি স্কিম।' },
    expect: { level: ['high'], type: 'investment' },
    example: true,
  },
  {
    id: 'loan-apk',
    text: 'Instant loan up to 50,000 tk without documents! Approval in 5 minutes. Download our app: https://cash-loan-bd.top/app.apk',
    truth: 'scam',
    label: { en: 'Loan app (APK)', bn: 'লোন অ্যাপ (APK)' },
    lesson: { en: 'Never install apps from links, especially loan apps.', bn: 'লিংক থেকে কখনো অ্যাপ ইনস্টল করবেন না, বিশেষ করে লোন অ্যাপ।' },
    expect: { level: ['high'], type: 'malware' },
  },
  {
    id: 'fb-page',
    text: 'Meta Support: Your Facebook page will be disabled for copyright violation. To avoid this, submit an appeal within 24 hours: https://meta-appeal-center.vercel.app',
    truth: 'scam',
    label: { en: 'Fake Meta warning', bn: 'ভুয়া মেটা সতর্কবার্তা' },
    lesson: { en: 'Meta doesn’t send appeals through random links. Check Settings → Account Status.', bn: 'মেটা অচেনা লিংকে আপিল চায় না। Settings → Account Status দেখুন।' },
    expect: { level: ['high'], type: 'socialMedia' },
  },
];

export const QUIZ = SAMPLES.filter((s) => s.quiz);
export const EXAMPLES = SAMPLES.filter((s) => s.example);
