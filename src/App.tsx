import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { analyze } from './engine/index.ts';
import type { Analysis, Lang, Level, ScamType } from './engine/types.ts';
import { initialLang, makeT } from './i18n.ts';
import type { UIKey } from './i18n.ts';
import { load, save } from './lib/storage.ts';
import { exitApp, isNative, listenForShares, onBackButton, setSystemBars } from './lib/native.ts';
import { Icon, Logo } from './components/Icon.tsx';
import type { IconName } from './components/Icon.tsx';
import { CheckView } from './components/CheckView.tsx';
import { LearnView } from './components/LearnView.tsx';
import { HistoryView } from './components/HistoryView.tsx';
import { HelpView } from './components/HelpView.tsx';

export type Tab = 'check' | 'learn' | 'history' | 'help';
export type ThemePref = 'system' | 'light' | 'dark';

export interface HistoryItem {
  id: string;
  text: string;
  sender: string;
  score: number;
  level: Level;
  scamType: ScamType | null;
  at: number;
}

const TABS: { id: Tab; icon: IconName; label: UIKey }[] = [
  { id: 'check', icon: 'scan', label: 'navCheck' },
  { id: 'learn', icon: 'book', label: 'navLearn' },
  { id: 'history', icon: 'history', label: 'navHistory' },
  { id: 'help', icon: 'help', label: 'navHelp' },
];

function prefersDark(): boolean {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches;
}

export function App() {
  const [lang, setLang] = useState<Lang>(initialLang);
  const [theme, setTheme] = useState<ThemePref>(() => load<ThemePref>('shotorko.theme', 'system'));
  const [tab, setTab] = useState<Tab>('check');
  const [text, setText] = useState('');
  const [sender, setSender] = useState('');
  const [result, setResult] = useState<Analysis | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>(() => load<HistoryItem[]>('shotorko.history', []));
  const [keepHistory, setKeepHistory] = useState<boolean>(() => load('shotorko.keepHistory', true));
  const [toast, setToast] = useState<string | null>(null);
  const [incomingImage, setIncomingImage] = useState<string | null>(null);
  const [online, setOnline] = useState(() => (typeof navigator === 'undefined' ? true : navigator.onLine));
  const t = useMemo(() => makeT(lang), [lang]);

  // ---- persistence ------------------------------------------------------
  useEffect(() => {
    save('shotorko.lang', lang);
    document.documentElement.lang = lang;
    document.title = lang === 'bn' ? 'সতর্ক · প্রতারণা যাচাই' : 'Shotorko · Scam Checker';
  }, [lang]);

  useEffect(() => {
    save('shotorko.theme', theme);
    const root = document.documentElement;
    if (theme === 'system') delete root.dataset.theme;
    else root.dataset.theme = theme;
    const apply = () => {
      const dark = theme === 'dark' || (theme === 'system' && prefersDark());
      setSystemBars(dark);
      document.querySelector('meta[name="theme-color"]:not([media])')?.setAttribute('content', dark ? '#0B1411' : '#F4F7F5');
    };
    apply();
    const mq = window.matchMedia?.('(prefers-color-scheme: dark)');
    mq?.addEventListener?.('change', apply);
    return () => mq?.removeEventListener?.('change', apply);
  }, [theme]);

  useEffect(() => save('shotorko.history', history), [history]);
  useEffect(() => save('shotorko.keepHistory', keepHistory), [keepHistory]);

  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);

  // ---- toast ------------------------------------------------------------
  const toastTimer = useRef<number | undefined>(undefined);
  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 3200);
  }, []);

  // ---- checking ---------------------------------------------------------
  const runCheck = useCallback(
    (txt: string, snd: string) => {
      if (!txt.trim()) return;
      const a = analyze(txt, snd);
      setResult(a);
      if (keepHistory) {
        setHistory((h) =>
          [
            {
              id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
              text: txt.slice(0, 4000),
              sender: snd,
              score: a.score,
              level: a.level,
              scamType: a.scamType,
              at: Date.now(),
            },
            ...h.filter((x) => x.text !== txt.slice(0, 4000) || x.sender !== snd),
          ].slice(0, 60),
        );
      }
    },
    [keepHistory],
  );

  const reset = useCallback(() => {
    setResult(null);
    setText('');
    setSender('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const loadAndCheck = useCallback(
    (txt: string, snd = '') => {
      setTab('check');
      setText(txt);
      setSender(snd);
      runCheck(txt, snd);
    },
    [runCheck],
  );

  // Latest values for long-lived native listeners.
  const live = useRef({ tab, result, loadAndCheck, showToast, t });
  live.current = { tab, result, loadAndCheck, showToast, t };

  // ---- incoming shares (Android share sheet, PWA share target, deep links) ----
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const shared = [p.get('title'), p.get('text'), p.get('url')]
      .filter((x): x is string => Boolean(x && x.trim()))
      .filter((x, i, arr) => arr.findIndex((y) => y.includes(x)) === i)
      .join('\n')
      .trim();
    const tabParam = p.get('tab') as Tab | null;
    if (shared) live.current.loadAndCheck(shared);
    else if (tabParam && TABS.some((x) => x.id === tabParam)) setTab(tabParam);
    if (shared || tabParam) window.history.replaceState(null, '', window.location.pathname);

    return listenForShares((d) => {
      if (d.kind === 'text' && d.text) {
        live.current.loadAndCheck(d.text);
        live.current.showToast(live.current.t('sharedIn'));
      } else if (d.kind === 'image' && d.dataUrl) {
        setTab('check');
        setResult(null);
        setIncomingImage(d.dataUrl);
      }
    });
  }, []);

  // ---- Android back button ---------------------------------------------
  useEffect(() => {
    let off = () => {};
    void onBackButton(() => {
      const s = live.current;
      if (s.tab === 'check' && s.result) setResult(null);
      else if (s.tab !== 'check') setTab('check');
      else void exitApp();
    }).then((f) => (off = f));
    return () => off();
  }, []);

  const goTab = (id: Tab) => {
    setTab(id);
    window.scrollTo({ top: 0 });
  };

  const cycleTheme = () => setTheme((th) => (th === 'system' ? 'light' : th === 'light' ? 'dark' : 'system'));
  const themeIcon: IconName = theme === 'system' ? 'monitor' : theme === 'light' ? 'sun' : 'moon';
  const themeLabel = t(theme === 'system' ? 'themeSystem' : theme === 'light' ? 'themeLight' : 'themeDark');

  return (
    <div className={`app${isNative ? ' is-native' : ''}`}>
      <header className="topbar">
        <div className="topbar-inner">
          <button className="brand" onClick={() => goTab('check')} aria-label={t('appName')}>
            <Logo size={32} />
            <span className="brand-text">
              <strong>{lang === 'bn' ? 'সতর্ক' : 'Shotorko'}</strong>
              <small>{t('tagline')}</small>
            </span>
          </button>

          <nav className="tabs-desktop" aria-label="Main">
            {TABS.map((x) => (
              <button key={x.id} className={`tab-pill${tab === x.id ? ' active' : ''}`} onClick={() => goTab(x.id)} aria-current={tab === x.id ? 'page' : undefined}>
                <Icon name={x.icon} size={18} />
                {t(x.label)}
              </button>
            ))}
          </nav>

          <div className="top-actions">
            <div className="seg" role="group" aria-label={t('language')}>
              <button className={lang === 'bn' ? 'on' : ''} onClick={() => setLang('bn')} aria-pressed={lang === 'bn'} lang="bn">
                বাং
              </button>
              <button className={lang === 'en' ? 'on' : ''} onClick={() => setLang('en')} aria-pressed={lang === 'en'} lang="en">
                EN
              </button>
            </div>
            <button className="icon-btn" onClick={cycleTheme} aria-label={`${t('theme')}: ${themeLabel}`} title={`${t('theme')}: ${themeLabel}`}>
              <Icon name={themeIcon} size={20} />
            </button>
          </div>
        </div>
      </header>

      {!online && (
        <div className="offline-bar" role="status">
          <Icon name="wifiOff" size={16} /> {t('offline')}
        </div>
      )}

      <main className="main" id="main">
        {tab === 'check' && (
          <CheckView
            t={t}
            lang={lang}
            text={text}
            setText={setText}
            sender={sender}
            setSender={setSender}
            result={result}
            onCheck={runCheck}
            onReset={reset}
            incomingImage={incomingImage}
            clearIncomingImage={() => setIncomingImage(null)}
            toast={showToast}
          />
        )}
        {tab === 'learn' && <LearnView t={t} lang={lang} onTry={loadAndCheck} toast={showToast} />}
        {tab === 'history' && (
          <HistoryView
            t={t}
            lang={lang}
            items={history}
            keep={keepHistory}
            setKeep={(v) => {
              setKeepHistory(v);
              if (!v) setHistory([]);
            }}
            onOpen={(it) => loadAndCheck(it.text, it.sender)}
            onDelete={(id) => setHistory((h) => h.filter((x) => x.id !== id))}
            onClear={() => setHistory([])}
          />
        )}
        {tab === 'help' && <HelpView t={t} lang={lang} setLang={setLang} theme={theme} setTheme={setTheme} />}
      </main>

      <nav className="bottom-nav" aria-label="Main">
        {TABS.map((x) => (
          <button key={x.id} className={tab === x.id ? 'active' : ''} onClick={() => goTab(x.id)} aria-current={tab === x.id ? 'page' : undefined}>
            <span className="nav-ico">
              <Icon name={x.icon} size={22} />
            </span>
            <span className="nav-label">{t(x.label)}</span>
          </button>
        ))}
      </nav>

      <div className={`toast${toast ? ' show' : ''}`} role="status" aria-live="polite">
        {toast}
      </div>
    </div>
  );
}
