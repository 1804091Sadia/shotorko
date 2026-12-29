import { LEVEL_TEXT, SCAM_LABEL } from '../engine/index.ts';
import type { Lang } from '../engine/types.ts';
import type { T } from '../i18n.ts';
import { digits, pick } from '../i18n.ts';
import type { HistoryItem } from '../App.tsx';
import { Icon } from './Icon.tsx';

interface Props {
  t: T;
  lang: Lang;
  items: HistoryItem[];
  keep: boolean;
  setKeep: (v: boolean) => void;
  onOpen: (it: HistoryItem) => void;
  onDelete: (id: string) => void;
  onClear: () => void;
}

function ago(ts: number, lang: Lang): string {
  const diff = (ts - Date.now()) / 1000;
  const rtf = new Intl.RelativeTimeFormat(lang === 'bn' ? 'bn-BD' : 'en', { numeric: 'auto' });
  const steps: [number, Intl.RelativeTimeFormatUnit][] = [
    [60, 'second'],
    [60, 'minute'],
    [24, 'hour'],
    [7, 'day'],
    [4.35, 'week'],
    [12, 'month'],
  ];
  let v = diff;
  for (const [size, unit] of steps) {
    if (Math.abs(v) < size) return rtf.format(Math.round(v), unit);
    v /= size;
  }
  return rtf.format(Math.round(v), 'year');
}

export function HistoryView({ t, lang, items, keep, setKeep, onOpen, onDelete, onClear }: Props) {
  return (
    <div className="history-view">
      <section className="section-head row">
        <div>
          <h1>{t('histTitle')}</h1>
        </div>
        {items.length > 0 && (
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => {
              if (window.confirm(t('histConfirm'))) onClear();
            }}
          >
            <Icon name="trash" size={16} />
            {t('histClear')}
          </button>
        )}
      </section>

      <label className="switch-row card">
        <span>
          <Icon name="lock" size={16} /> {t('histSave')}
        </span>
        <input type="checkbox" className="switch" checked={keep} onChange={(e) => setKeep(e.target.checked)} />
      </label>

      {items.length === 0 ? (
        <div className="empty">
          <Icon name="history" size={40} />
          <p>{t('histEmpty')}</p>
        </div>
      ) : (
        <ul className="hist-list">
          {items.map((it) => (
            <li key={it.id} className={`hist lv-${it.level}`}>
              <button className="hist-main" onClick={() => onOpen(it)}>
                <span className="hist-score" aria-hidden="true">
                  {digits(it.score, lang)}
                </span>
                <span className="hist-body">
                  <span className="hist-title">
                    {pick(LEVEL_TEXT[it.level].title, lang)}
                    {it.scamType && <span className="muted"> · {pick(SCAM_LABEL[it.scamType], lang)}</span>}
                  </span>
                  <span className="hist-snippet" dir="auto">
                    {it.text.replace(/\s+/g, ' ').slice(0, 110)}
                  </span>
                  <span className="hist-time">{ago(it.at, lang)}</span>
                </span>
              </button>
              <button className="icon-btn" onClick={() => onDelete(it.id)} aria-label={t('delete')} title={t('delete')}>
                <Icon name="trash" size={18} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
