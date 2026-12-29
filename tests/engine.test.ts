// Run with: npm test   (Node 24 runs TypeScript directly)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { analyze, segments } from '../src/engine/index.ts';
import { analyzeLink } from '../src/engine/urls.ts';
import { SAMPLES } from '../src/data/samples.ts';

const ids = (a: ReturnType<typeof analyze>) => a.flags.map((f) => f.id);

for (const s of SAMPLES) {
  test(`sample "${s.id}" is judged ${s.truth}`, () => {
    const a = analyze(s.text, s.sender);
    const detail = `score=${a.score} level=${a.level} type=${a.scamType} flags=${ids(a).join(',')}`;
    if (s.truth === 'scam') assert.ok(a.level === 'high' || a.level === 'medium', detail);
    else assert.ok(a.level === 'none' || a.level === 'low', detail);
    if (s.expect?.level) assert.ok(s.expect.level.includes(a.level), detail);
    if (s.expect?.type) assert.equal(a.scamType, s.expect.type, detail);
  });
}

test('OTP warnings with negation are not treated as requests', () => {
  const cases = [
    'Do not share your OTP with anyone.',
    'আপনার ওটিপি কাউকে দিবেন না।',
    'বিকাশ কখনো আপনার পিন বা ওটিপি জানতে চায় না।',
    'pin number kauke diben na',
  ];
  for (const c of cases) assert.ok(!ids(analyze(c)).includes('credRequest'), c);
});

test('OTP requests are caught in Bangla, English and Banglish', () => {
  const cases = [
    'Please share the OTP sent to your phone.',
    'আপনার পিন নম্বরটি বলুন',
    'apnar mobile e ekta code geche, code ta bolen',
    'Sir, what is the OTP?',
    'কোডটা কত?',
  ];
  for (const c of cases) assert.ok(ids(analyze(c)).includes('credRequest'), c);
});

test('a normal OTP message gets the reassuring note, not a red flag', () => {
  const a = analyze('আপনার নগদ ওটিপি ৪৮২৯১৩। এই কোড কাউকে দিবেন না।', 'NAGAD');
  assert.equal(a.level, 'none');
  assert.ok(a.notes.some((n) => n.en.includes('one-time code')));
});

test('Bangla digits and precomposed letters still highlight the right text', () => {
  // "য়" written as the single precomposed code point U+09DF
  const text = 'ভাই ভুল করে ৫০০০ টাকা পাঠিয়ে ফেলেছি, টাকাটা ফেরত দিন';
  const a = analyze(text);
  const wrong = a.flags.find((f) => f.id === 'wrongSend');
  assert.ok(wrong, 'wrongSend should be detected');
  const span = wrong.spans[0];
  assert.ok(text.slice(span.start, span.end).startsWith('ভুল'));
  const joined = segments(text, a.flags).map((s) => s.text).join('');
  assert.equal(joined, text);
});

test('links: brand look-alikes, official domains and shorteners', () => {
  const span = { start: 0, end: 1 };
  assert.equal(analyzeLink('https://www.bkash.com/offer', span)?.verdict, 'official');
  assert.equal(analyzeLink('bkash-reward.xyz', span)?.verdict, 'danger');
  assert.equal(analyzeLink('https://bkassh.com/login', span)?.flags[0].id, 'linkLookalike');
  assert.equal(analyzeLink('http://103.21.44.7/nagad', span)?.verdict, 'danger');
  assert.equal(analyzeLink('https://services.nidw.gov.bd', span)?.verdict, 'official');
  assert.ok(analyzeLink('bit.ly/3xYz', span)?.flags.some((f) => f.id === 'linkShort'));
  assert.ok(analyzeLink('https://login.microsoftonline.com', span)?.verdict === 'official');
});

test('sender: an official claim from a personal number is flagged', () => {
  const a = analyze('Your Grameenphone SIM will be blocked today. Call our office now.', '01711-000111');
  assert.ok(ids(a).includes('senderPersonal'));
});

test('sender: a named sender adds a reassuring note', () => {
  const a = analyze('Your Daraz order #4812 has been shipped.', 'Daraz');
  assert.ok(a.notes.some((n) => n.en.includes('named sender')));
  assert.equal(a.level, 'none');
});

test('a single weak sign never says "Likely scam"', () => {
  for (const t of ['Urgent: meeting moved to 3pm', 'Get 20% cashback this Eid!', 'Call me when you are free 01711223344']) {
    const a = analyze(t);
    assert.ok(a.level === 'none' || a.level === 'low', `${t} → ${a.level}`);
  }
});

test('blackmail is high risk with help advice', () => {
  const a = analyze('তোমার ছবি ভাইরাল করে দিব, ২০০০০ টাকা বিকাশ করো আজকের মধ্যেই');
  assert.equal(a.level, 'high');
  assert.equal(a.scamType, 'blackmail');
  assert.ok(a.advice.some((x) => x.en.includes('01320000888')));
});

test('empty input is handled', () => {
  const a = analyze('   ');
  assert.equal(a.level, 'none');
  assert.equal(a.score, 0);
});
