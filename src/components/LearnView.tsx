import { useMemo, useState } from 'react';
import { SCAM_LABEL, analyze } from '../engine/index.ts';
import type { Lang } from '../engine/types.ts';
import type { T } from '../i18n.ts';
import { pick } from '../i18n.ts';
import { LEARN } from '../data/learn.ts';
import { QUIZ, SAMPLES } from '../data/samples.ts';
import type { Sample } from '../data/samples.ts';
import { SITE_URL } from '../config.ts';
import { shareText } from '../lib/native.ts';
import { Icon } from './Icon.tsx';

interface Props {
  t: T;
  lang: Lang;
  onTry: (text: string, sender?: string) => void;
  toast: (m: string) => void;
}

function shuffle<X>(arr: X[]): X[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function Bubble({ s }: { s: Sample }) {
  return (
    <div className="bubble-wrap">
      {s.sender && <div className="bubble-sender">{s.sender}</div>}
      <div className="bubble" dir="auto">
        {s.text}
      </div>
    </div>
  );
}

function Quiz({ t, lang, toast }: Omit<Props, 'onTry'>) {
  const [order, setOrder] = useState<Sample[] | null>(null);
  const [i, setI] = useState(0);
  const [answer, setAnswer] = useState<'scam' | 'safe' | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  const q = order?.[i];
  const signs = useMemo(() => {
    if (!q || q.truth !== 'scam') return [];
    return analyze(q.text, q.sender).flags.slice(0, 3).map((f) => pick(f.title, lang));
  }, [q, lang]);

  const start = () => {
    setOrder(shuffle(QUIZ));
    setI(0);
    setAnswer(null);
    setScore(0);
    setDone(false);
  };

  if (!order) {
    return (
      <section className="quiz-intro card">
        <div className="quiz-badge">
          <Icon name="trophy" size={26} />
        </div>
        <div>
          <h2>{t('quizTitle')}</h2>
          <p className="muted">{t('quizSub', { n: QUIZ.length })}</p>
        </div>
        <button className="btn btn-primary" onClick={start}>
          <Icon name="play" size={16} />
          {t('quizStart')}
        </button>
      </section>
    );
  }

  if (done) {
    const n = order.length;
    const msg = score >= n - 1 ? t('quizGreat') : score >= Math.ceil(n * 0.6) ? t('quizGood') : t('quizLow');
    return (
      <section className="quiz card quiz-done">
        <div className="quiz-badge big">
          <Icon name="trophy" size={34} />
        </div>
        <h2>{t('quizDone', { s: score, n })}</h2>
        <p className="muted">{msg}</p>
        <div className="row-actions">
          <button className="btn btn-primary" onClick={start}>
            <Icon name="rotate" size={16} />
            {t('quizAgain')}
          </button>
          <button
            className="btn btn-secondary"
            onClick={async () => {
              const r = await shareText(t('quizTitle'), `${t('quizShareText', { s: score, n })}\n${SITE_URL}/?tab=learn`);
              if (r === 'copied') toast(t('copied'));
            }}
          >
            <Icon name="share" size={16} />
            {t('quizShare')}
          </button>
        </div>
      </section>
    );
  }

  if (!q) return null;
  const correct = answer !== null && answer === q.truth;
  const choose = (c: 'scam' | 'safe') => {
    if (answer) return;
    setAnswer(c);
    if (c === q.truth) setScore((s) => s + 1);
  };
  const next = () => {
    if (i + 1 >= order.length) setDone(true);
    else {
      setI(i + 1);
      setAnswer(null);
    }
  };

  return (
    <section className="quiz card" aria-live="polite">
      <div className="quiz-top">
        <span className="muted small">{t('quizQ', { i: i + 1, n: order.length })}</span>
        <div className="quiz-progress">
          <i style={{ width: `${((i + (answer ? 1 : 0)) / order.length) * 100}%` }} />
        </div>
      </div>
      <Bubble s={q} />
      {!answer ? (
        <div className="quiz-choices">
          <button className="btn btn-danger btn-lg" onClick={() => choose('scam')}>
            <Icon name="alert" size={20} />
            {t('quizScam')}
          </button>
          <button className="btn btn-safe btn-lg" onClick={() => choose('safe')}>
            <Icon name="checkCircle" size={20} />
            {t('quizSafe')}
          </button>
        </div>
      ) : (
        <div className={`quiz-feedback ${correct ? 'right' : 'wrong'}`}>
          <p className="fb-title">
            <Icon name={correct ? 'checkCircle' : 'x'} size={20} />
            {correct ? t('quizRight') : t('quizWrong')} {t('quizItWas', { t: q.truth === 'scam' ? t('quizScam') : t('quizSafe') })}
          </p>
          <p>{pick(q.lesson, lang)}</p>
          {signs.length > 0 && (
            <ul className="quiz-signs">
              {signs.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          )}
          <button className="btn btn-primary btn-block" onClick={next}>
            {i + 1 >= order.length ? t('quizFinish') : t('quizNext')}
            <Icon name="chevronRight" size={18} />
          </button>
        </div>
      )}
    </section>
  );
}

export function LearnView({ t, lang, onTry, toast }: Props) {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <div className="learn-view">
      <Quiz t={t} lang={lang} toast={toast} />

      <section className="section-head">
        <h1>{t('learnTitle')}</h1>
        <p className="muted">{t('learnSub')}</p>
      </section>

      <div className="learn-grid">
        {LEARN.map((c) => {
          const isOpen = open === c.type;
          const sample = c.sampleId ? SAMPLES.find((s) => s.id === c.sampleId) : undefined;
          return (
            <article key={c.type} className={`learn-card${isOpen ? ' open' : ''}`}>
              <button className="learn-head" onClick={() => setOpen(isOpen ? null : c.type)} aria-expanded={isOpen}>
                <span className="learn-ico">
                  <Icon name={c.icon} size={22} />
                </span>
                <span className="learn-name">{pick(SCAM_LABEL[c.type], lang)}</span>
                <Icon name="chevronDown" size={20} className="chev" />
              </button>
              {isOpen && (
                <div className="learn-body">
                  <h4>{t('howItWorks')}</h4>
                  <p>{pick(c.how, lang)}</p>
                  <h4>{t('signs')}</h4>
                  <ul className="sign-list">
                    {c.signs.map((s) => (
                      <li key={s.en}>
                        <Icon name="alert" size={14} />
                        {pick(s, lang)}
                      </li>
                    ))}
                  </ul>
                  {sample && (
                    <>
                      <Bubble s={sample} />
                      <button className="btn btn-secondary" onClick={() => onTry(sample.text, sample.sender)}>
                        <Icon name="scan" size={16} />
                        {t('tryIt')}
                      </button>
                    </>
                  )}
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
