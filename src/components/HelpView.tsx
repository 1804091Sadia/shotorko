import { useEffect, useState } from 'react';
import type { L10n, Lang } from '../engine/types.ts';
import type { T } from '../i18n.ts';
import { digits, pick } from '../i18n.ts';
import type { ThemePref } from '../App.tsx';
import { APK_URL, APP_VERSION, REPO_URL } from '../config.ts';
import { isNative } from '../lib/native.ts';
import { canInstall, isIos, isStandalone, onInstallChange, promptInstall } from '../lib/pwa.ts';
import { Icon } from './Icon.tsx';

interface Props {
  t: T;
  lang: Lang;
  setLang: (l: Lang) => void;
  theme: ThemePref;
  setTheme: (t: ThemePref) => void;
}

interface Hotline {
  num: string;
  name: L10n;
  desc: L10n;
  link?: string;
}

const HOTLINES: Hotline[] = [
  {
    num: '01320000888',
    name: { en: 'Police Cyber Support for Women', bn: 'পুলিশ সাইবার সাপোর্ট ফর উইমেন' },
    desc: { en: 'Online harassment, blackmail, fake accounts', bn: 'অনলাইন হয়রানি, ব্ল্যাকমেইল, ভুয়া অ্যাকাউন্ট' },
    link: 'https://www.facebook.com/PCSW.PHQ',
  },
  {
    num: '16247',
    name: { en: 'bKash helpline', bn: 'বিকাশ হেল্পলাইন' },
    desc: { en: 'Block your account, report fraud', bn: 'অ্যাকাউন্ট বন্ধ, প্রতারণার অভিযোগ' },
    link: 'https://www.bkash.com',
  },
  {
    num: '16167',
    name: { en: 'Nagad helpline', bn: 'নগদ হেল্পলাইন' },
    desc: { en: 'Block your account, report fraud', bn: 'অ্যাকাউন্ট বন্ধ, প্রতারণার অভিযোগ' },
    link: 'https://nagad.com.bd',
  },
  {
    num: '16216',
    name: { en: 'Rocket (Dutch-Bangla Bank)', bn: 'রকেট (ডাচ-বাংলা ব্যাংক)' },
    desc: { en: 'Block your account, report fraud', bn: 'অ্যাকাউন্ট বন্ধ, প্রতারণার অভিযোগ' },
    link: 'https://www.dutchbanglabank.com',
  },
];

const STEPS: L10n[] = [
  { en: 'Call your mobile banking or bank helpline right away and ask them to block the account or transaction.', bn: 'সাথে সাথে মোবাইল ব্যাংকিং বা ব্যাংকের হেল্পলাইনে ফোন করে অ্যাকাউন্ট বা লেনদেন আটকাতে বলুন।' },
  { en: 'Change your PIN and passwords, and log out of other devices.', bn: 'পিন ও পাসওয়ার্ড বদলান, অন্য ডিভাইস থেকে লগআউট করুন।' },
  { en: 'Keep evidence: screenshots, phone numbers, transaction IDs, links.', bn: 'প্রমাণ রাখুন: স্ক্রিনশট, ফোন নম্বর, ট্রানজেকশন আইডি, লিংক।' },
  { en: 'File a GD (General Diary) at your nearest police station. For online harassment of women, contact PCSW.', bn: 'নিকটস্থ থানায় জিডি (সাধারণ ডায়েরি) করুন। নারীদের অনলাইন হয়রানির জন্য PCSW-তে যোগাযোগ করুন।' },
  { en: 'Warn family and friends — scammers often try the same trick on people you know.', bn: 'পরিবার ও বন্ধুদের সতর্ক করুন — প্রতারকেরা প্রায়ই পরিচিতদের ওপরও একই কৌশল চালায়।' },
];

function formatNum(n: string, lang: Lang): string {
  const pretty = n.length === 11 ? `${n.slice(0, 5)}-${n.slice(5)}` : n;
  return digits(pretty, lang);
}

export function HelpView({ t, lang, setLang, theme, setTheme }: Props) {
  const [installable, setInstallable] = useState(canInstall());
  useEffect(() => onInstallChange(() => setInstallable(canInstall())), []);
  const standalone = isStandalone();

  return (
    <div className="help-view">
      <section className="section-head">
        <h1>{t('helpTitle')}</h1>
        <p className="muted">{t('helpSub')}</p>
      </section>

      <a className="sos" href="tel:999">
        <span className="sos-num">{digits('999', lang)}</span>
        <span className="sos-text">
          <strong>{lang === 'bn' ? 'জাতীয় জরুরি সেবা' : 'National Emergency Service'}</strong>
          <small>{lang === 'bn' ? 'পুলিশ, ফায়ার সার্ভিস, অ্যাম্বুলেন্স — বিনা খরচে, ২৪ ঘণ্টা' : 'Police, fire service, ambulance — free, 24/7'}</small>
        </span>
        <span className="sos-call">
          <Icon name="phone" size={20} />
        </span>
      </a>

      <div className="card">
        <h3 className="card-title">
          <Icon name="phone" size={18} /> {t('hotlines')}
        </h3>
        <ul className="hotlines">
          {HOTLINES.map((h) => (
            <li key={h.num}>
              <div className="hl-main">
                <strong>{pick(h.name, lang)}</strong>
                <small className="muted">{pick(h.desc, lang)}</small>
                {h.link && (
                  <a className="small" href={h.link} target="_blank" rel="noopener noreferrer">
                    {h.link.replace(/^https?:\/\/(www\.)?/, '')}
                  </a>
                )}
              </div>
              <a className="btn btn-call" href={`tel:${h.num}`} aria-label={`${t('call')} ${h.num}`}>
                <Icon name="phone" size={16} />
                {formatNum(h.num, lang)}
              </a>
            </li>
          ))}
        </ul>
      </div>

      <div className="card">
        <h3 className="card-title">
          <Icon name="alert" size={18} /> {t('scammedTitle')}
        </h3>
        <ol className="steps">
          {STEPS.map((s, i) => (
            <li key={s.en}>
              <span className="step-n">{digits(i + 1, lang)}</span>
              <span>{pick(s, lang)}</span>
            </li>
          ))}
        </ol>
      </div>

      {!isNative && (
        <div className="card get-app">
          <h3 className="card-title">
            <Icon name="smartphone" size={18} /> {t('getApp')}
          </h3>
          <p className="muted small">{t('getAppSub')}</p>
          <a className="btn btn-primary btn-block" href={APK_URL}>
            <Icon name="download" size={18} />
            <span className="btn-stack">
              {t('androidApk')}
              <small>{t('androidApkSub')}</small>
            </span>
          </a>
          {installable && !standalone && (
            <button className="btn btn-secondary btn-block" onClick={() => void promptInstall()}>
              <Icon name="download" size={18} />
              {t('installPwa')}
            </button>
          )}
          {isIos() && !standalone && <p className="muted small">{t('iosHint')}</p>}
        </div>
      )}

      <div className="card">
        <h3 className="card-title">
          <Icon name="monitor" size={18} /> {t('settings')}
        </h3>
        <div className="setting">
          <span>{t('language')}</span>
          <div className="seg">
            <button className={lang === 'bn' ? 'on' : ''} onClick={() => setLang('bn')} lang="bn">
              বাংলা
            </button>
            <button className={lang === 'en' ? 'on' : ''} onClick={() => setLang('en')} lang="en">
              English
            </button>
          </div>
        </div>
        <div className="setting">
          <span>{t('theme')}</span>
          <div className="seg">
            {(['system', 'light', 'dark'] as ThemePref[]).map((th) => (
              <button key={th} className={theme === th ? 'on' : ''} onClick={() => setTheme(th)}>
                {t(th === 'system' ? 'themeSystem' : th === 'light' ? 'themeLight' : 'themeDark')}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="card card-soft">
        <h3 className="card-title">
          <Icon name="lock" size={18} /> {t('privacyTitle')}
        </h3>
        <p>{t('privacyBody')}</p>
      </div>

      <div className="card">
        <h3 className="card-title">
          <Icon name="info" size={18} /> {t('aboutTitle')}
        </h3>
        <p>{t('aboutBody')}</p>
        <a className="btn btn-ghost" href={REPO_URL} target="_blank" rel="noopener noreferrer">
          <Icon name="code" size={18} />
          {t('sourceCode')}
          <Icon name="external" size={14} />
        </a>
        <p className="fine">v{APP_VERSION}</p>
      </div>
    </div>
  );
}
