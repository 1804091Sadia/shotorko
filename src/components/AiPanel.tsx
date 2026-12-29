import { useEffect, useState } from 'react';
import type { Analysis, Lang } from '../engine/types.ts';
import type { T, UIKey } from '../i18n.ts';
import { aiAvailable, askAi } from '../lib/ai.ts';
import type { AiResult, AiVerdict } from '../lib/ai.ts';
import { Icon } from './Icon.tsx';

const RANK: Record<AiVerdict, number> = { probably_safe: 0, uncertain: 1, suspicious: 2, likely_scam: 3 };
const LOCAL_RANK: Record<Analysis['level'], number> = { none: 0, low: 1, medium: 2, high: 3 };

export function AiPanel({ a, t, lang }: { a: Analysis; t: T; lang: Lang }) {
  const [enabled, setEnabled] = useState(false);
  const [state, setState] = useState<'idle' | 'loading' | 'done' | 'error'>('idle');
  const [res, setRes] = useState<AiResult | null>(null);

  useEffect(() => {
    let alive = true;
    void aiAvailable().then((ok) => alive && setEnabled(ok));
    return () => {
      alive = false;
    };
  }, []);

  if (!enabled) return null;

  const run = async () => {
    setState('loading');
    try {
      const summary = `${a.level} (${a.score}/100); flags: ${a.flags.map((f) => f.id).join(', ') || 'none'}`;
      const r = await askAi(a.text, lang, summary);
      setRes(r);
      setState('done');
    } catch {
      setState('error');
    }
  };

  const agree = res ? Math.abs(RANK[res.verdict] - LOCAL_RANK[a.level]) <= 1 : true;

  return (
    <div className="card ai-card">
      <h3 className="card-title">
        <Icon name="bot" size={18} /> {t('aiTitle')}
      </h3>
      {state !== 'done' && <p className="muted small">{t('aiDesc')}</p>}
      {state === 'idle' && (
        <button className="btn btn-secondary" onClick={run}>
          <Icon name="sparkles" size={18} />
          {t('aiButton')}
        </button>
      )}
      {state === 'loading' && (
        <p className="ai-loading">
          <span className="spinner sm" aria-hidden="true" /> {t('aiLoading')}
        </p>
      )}
      {state === 'error' && <p className="muted">{t('aiError')}</p>}
      {state === 'done' && res && (
        <div className="ai-result">
          <div className="ai-head">
            <span className={`badge ai-${res.verdict}`}>{t(`aiVerdict_${res.verdict}` as UIKey)}</span>
            <span className="muted small">{agree ? t('aiAgree') : t('aiDisagree')}</span>
          </div>
          {res.summary && <p>{res.summary}</p>}
          {res.reasons.length > 0 && (
            <>
              <p className="muted small">{t('aiGrounded')}</p>
              <ul className="ai-reasons">
                {res.reasons.map((r, i) => (
                  <li key={i}>
                    <blockquote dir="auto">“{r.quote}”</blockquote>
                    <span>{r.explanation}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
          {res.advice.length > 0 && (
            <ul className="notes">
              {res.advice.map((x, i) => (
                <li key={i}>{x}</li>
              ))}
            </ul>
          )}
          {res.dropped > 0 && <p className="muted small">{t('aiDropped', { n: res.dropped })}</p>}
          <p className="fine">{res.model}</p>
        </div>
      )}
    </div>
  );
}
