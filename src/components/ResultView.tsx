import { useMemo, useRef, useState } from 'react';
import { LEVEL_TEXT, SCAM_LABEL, segments } from '../engine/index.ts';
import type { Analysis, Flag, Lang, LinkReport, LinkVerdict } from '../engine/types.ts';
import type { T, UIKey } from '../i18n.ts';
import { digits, pick } from '../i18n.ts';
import { SITE_URL } from '../config.ts';
import { shareText } from '../lib/native.ts';
import { Icon } from './Icon.tsx';
import type { IconName } from './Icon.tsx';
import { AiPanel } from './AiPanel.tsx';

interface Props {
  a: Analysis;
  t: T;
  lang: Lang;
  onReset: () => void;
  toast: (m: string) => void;
}

const LEVEL_ICON: Record<Analysis['level'], IconName> = {
  high: 'octagon',
  medium: 'alert',
  low: 'info',
  none: 'checkCircle',
};

const VERDICT_KEY: Record<LinkVerdict, UIKey> = {
  official: 'vOfficial',
  danger: 'vDanger',
  caution: 'vCaution',
  unknown: 'vUnknown',
};

function Gauge({ score, display, label }: { score: number; display: string; label: string }) {
  const r = 40;
  const len = Math.PI * r;
  return (
    <div className="gauge" role="img" aria-label={`${label}: ${score}/100`}>
      <svg viewBox="0 0 100 56" width="104" height="58" aria-hidden="true">
        <path d="M10 50 A40 40 0 0 1 90 50" className="gauge-track" />
        <path
          d="M10 50 A40 40 0 0 1 90 50"
          className="gauge-value"
          style={{ strokeDasharray: `${len}`, strokeDashoffset: `${len * (1 - score / 100)}` }}
        />
      </svg>
      <div className="gauge-num">
        <strong>{display}</strong>
        <span>{label}</span>
      </div>
    </div>
  );
}

/** Hide one-time codes before a message is shared with family. */
function maskCodes(s: string): string {
  return s.replace(/(?<![\d০-৯+])[\d০-৯]{4,8}(?![\d০-৯])/g, '••••');
}

export function ResultView({ a, t, lang, onReset, toast }: Props) {
  const [active, setActive] = useState<string | null>(null);
  const msgRef = useRef<HTMLDivElement>(null);
  const segs = useMemo(() => segments(a.text, a.flags), [a]);
  const lv = LEVEL_TEXT[a.level];
  const typeLabel = a.scamType ? pick(SCAM_LABEL[a.scamType], lang) : null;
  const textFlags = a.flags.filter((f) => f.source !== 'link');
  // Keep the list short: every text/sender/combination sign, but only the
  // strongest sign per link (the links card below lists the rest).
  const whyFlags = useMemo(() => {
    const topLink = new Set(
      a.links.map((l) => [...l.flags].sort((x, y) => y.weight - x.weight)[0]).filter((f): f is Flag => Boolean(f)),
    );
    return a.flags.filter((f) => f.source !== 'link' || topLink.has(f));
  }, [a]);
  const [showAll, setShowAll] = useState(false);
  const FOLD = 5;
  const visibleFlags = showAll ? whyFlags : whyFlags.slice(0, FOLD);
  const showFlags = whyFlags.length > 0;

  const focusFlag = (f: Flag) => {
    const next = active === f.id ? null : f.id;
    setActive(next);
    if (next && f.spans.length) {
      requestAnimationFrame(() => {
        const el = msgRef.current?.querySelector(`[data-ids~="${f.id}"]`);
        el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    }
  };

  const warnFamily = async () => {
    const snippet = maskCodes(a.text.trim()).slice(0, 240);
    const body = [
      t('shareIntro'),
      `“${snippet}${a.text.trim().length > 240 ? '…' : ''}”`,
      '',
      typeLabel ? t('shareLooks', { t: typeLabel }) : '',
      t('shareAdvice'),
      '',
      `${t('shareCheck')} ${SITE_URL}`,
    ]
      .filter((x, i, arr) => x !== '' || arr[i - 1] !== '')
      .join('\n');
    const r = await shareText(t('shareTitle'), body);
    if (r === 'copied') toast(t('copied'));
    else if (r === 'failed') toast(t('shareFail'));
  };

  const sourceLabel = (f: Flag) =>
    f.source === 'combo' ? t('combo') : f.source === 'sender' ? t('fromSender') : f.source === 'link' ? t('fromLink') : null;

  return (
    <section className={`result lv-${a.level}`} aria-live="polite">
      <div className="verdict">
        <div className="verdict-icon">
          <Icon name={LEVEL_ICON[a.level]} size={28} />
        </div>
        <div className="verdict-body">
          <h2>{pick(lv.title, lang)}</h2>
          <p>{pick(lv.sub, lang)}</p>
          {typeLabel && (
            <span className="type-chip">
              {t('looksLike')}: <b>{typeLabel}</b>
            </span>
          )}
        </div>
        <Gauge score={a.score} display={digits(a.score, lang)} label={t('riskScore')} />
      </div>

      <div className="card">
        <h3 className="card-title">
          <Icon name="alert" size={18} /> {t('whyTitle')}
        </h3>
        {showFlags ? (
          <ul className="flags">
            {visibleFlags.map((f) => (
              <li key={`${f.id}-${f.spans[0]?.start ?? f.source}`}>
                <button className={`flag sev-${f.severity}${active === f.id ? ' active' : ''}`} onClick={() => focusFlag(f)} aria-expanded={active === f.id}>
                  <span className="flag-dot" aria-hidden="true" />
                  <span className="flag-main">
                    <span className="flag-title">
                      {pick(f.title, lang)}
                      {sourceLabel(f) && <em className="src">{sourceLabel(f)}</em>}
                    </span>
                    <span className="flag-detail">{pick(f.detail, lang)}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="muted">{t('whyNone')}</p>
        )}
        {whyFlags.length > FOLD && (
          <button className="link-btn more" onClick={() => setShowAll((v) => !v)} aria-expanded={showAll}>
            <Icon name="chevronDown" size={16} className={showAll ? 'flip' : undefined} />
            {showAll ? t('showLess') : t('showMore', { n: whyFlags.length - FOLD })}
          </button>
        )}
      </div>

      <div className="card">
        <h3 className="card-title">
          <Icon name="message" size={18} /> {t('yourMessage')}
        </h3>
        <div className="message" ref={msgRef} dir="auto">
          {segs.map((s) =>
            s.severity ? (
              <mark key={s.start} className={`m-${s.severity}${active && s.ids.includes(active) ? ' pulse' : ''}`} data-ids={s.ids.join(' ')}>
                {s.text}
              </mark>
            ) : (
              <span key={s.start}>{s.text}</span>
            ),
          )}
        </div>
        {textFlags.some((f) => f.spans.length) && <p className="hint">{t('tapHint')}</p>}
      </div>

      {a.links.length > 0 && (
        <div className="card">
          <h3 className="card-title">
            <Icon name="link" size={18} /> {t('linksTitle')}
          </h3>
          <ul className="links">
            {a.links.map((l: LinkReport) => (
              <li key={l.raw} className={`link v-${l.verdict}`}>
                <div className="link-head">
                  <code className="host">{l.host}</code>
                  <span className={`badge b-${l.verdict}`}>{t(VERDICT_KEY[l.verdict])}</span>
                </div>
                {l.official && l.verdict === 'official' && <p className="muted small">{l.official}</p>}
                {l.flags.length > 0 && (
                  <ul className="link-flags">
                    {l.flags.map((f) => (
                      <li key={f.id}>{pick(f.title, lang)}</li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="card">
        <h3 className="card-title">
          <Icon name="shield" size={18} /> {t('doTitle')}
        </h3>
        <ol className="advice">
          {a.advice.map((x) => (
            <li key={x.en}>
              <span className="tick" aria-hidden="true">
                <Icon name="check" size={14} />
              </span>
              <span>{pick(x, lang)}</span>
            </li>
          ))}
        </ol>
      </div>

      {a.notes.length > 0 && (
        <div className="card card-soft">
          <h3 className="card-title">
            <Icon name="info" size={18} /> {t('goodTitle')}
          </h3>
          <ul className="notes">
            {a.notes.map((n) => (
              <li key={n.en}>{pick(n, lang)}</li>
            ))}
          </ul>
        </div>
      )}

      <AiPanel a={a} t={t} lang={lang} />

      <div className="result-actions">
        <button className="btn btn-secondary" onClick={warnFamily}>
          <Icon name="share" size={18} />
          {t('warnFamily')}
        </button>
        <button className="btn btn-ghost" onClick={onReset}>
          <Icon name="rotate" size={18} />
          {t('checkAnother')}
        </button>
      </div>

      <p className="fine">
        {t('checkedLine', { n: a.checked.patterns, l: a.checked.links, p: a.checked.phones })} {t('disclaimer')}
      </p>
    </section>
  );
}
