import { useEffect, useRef, useState } from 'react';
import type { Analysis, Lang } from '../engine/types.ts';
import type { T } from '../i18n.ts';
import { pick } from '../i18n.ts';
import { EXAMPLES } from '../data/samples.ts';
import { readClipboard } from '../lib/native.ts';
import { readImageText, shrinkImage } from '../lib/ocr.ts';
import type { OcrStage } from '../lib/ocr.ts';
import { Icon } from './Icon.tsx';
import { ResultView } from './ResultView.tsx';

interface Props {
  t: T;
  lang: Lang;
  text: string;
  setText: (s: string) => void;
  sender: string;
  setSender: (s: string) => void;
  result: Analysis | null;
  onCheck: (text: string, sender: string) => void;
  onReset: () => void;
  incomingImage: string | null;
  clearIncomingImage: () => void;
  toast: (msg: string) => void;
}

export function CheckView(p: Props) {
  const { t, lang, text, setText, sender, setSender, result, onCheck, toast } = p;
  const [ocr, setOcr] = useState<{ stage: OcrStage; progress: number } | null>(null);
  const [drag, setDrag] = useState(false);
  const [senderOpen, setSenderOpen] = useState(Boolean(sender));
  const fileRef = useRef<HTMLInputElement>(null);
  const areaRef = useRef<HTMLTextAreaElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const prevResult = useRef<Analysis | null>(null);

  useEffect(() => {
    if (sender) setSenderOpen(true);
  }, [sender]);

  // Bring a fresh result into view.
  useEffect(() => {
    if (result && result !== prevResult.current) {
      requestAnimationFrame(() => resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
    }
    prevResult.current = result;
  }, [result]);

  const handleImage = async (img: Blob | string) => {
    if (ocr) return;
    setOcr({ stage: 'loading', progress: 0 });
    try {
      const source = typeof img === 'string' ? img : await shrinkImage(img);
      const out = await readImageText(source, (stage, progress) => setOcr({ stage, progress }));
      if (out.replace(/\s/g, '').length < 4) throw new Error('no text');
      setText(out);
      onCheck(out, sender);
      toast(t('ocrDone'));
    } catch {
      toast(t('ocrFail'));
    } finally {
      setOcr(null);
    }
  };

  // Screenshot shared from another Android app.
  useEffect(() => {
    if (p.incomingImage) {
      const img = p.incomingImage;
      p.clearIncomingImage();
      void handleImage(img);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p.incomingImage]);

  const doPaste = async () => {
    try {
      const s = await readClipboard();
      if (!s.trim()) {
        toast(t('pasteEmpty'));
        return;
      }
      setText(s);
      onCheck(s, sender);
    } catch {
      toast(t('pasteFail'));
      areaRef.current?.focus();
    }
  };

  const submit = () => {
    if (!text.trim()) {
      areaRef.current?.focus();
      return;
    }
    onCheck(text, sender);
  };

  const onPasteEvent = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const file = [...e.clipboardData.files].find((f) => f.type.startsWith('image/'));
    if (file) {
      e.preventDefault();
      void handleImage(file);
    }
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDrag(false);
    const file = [...e.dataTransfer.files].find((f) => f.type.startsWith('image/'));
    if (file) void handleImage(file);
    else {
      const s = e.dataTransfer.getData('text/plain');
      if (s) setText(s);
    }
  };

  const ocrLabel = ocr ? (ocr.stage === 'loading' ? t('ocrLoading') : t('ocrReading')) : '';
  const pct = ocr ? Math.round((ocr.stage === 'reading' ? 40 + ocr.progress * 60 : ocr.progress * 40)) : 0;

  return (
    <div className="check-view">
      {!result && (
        <section className="hero">
          <h1>{t('heroTitle')}</h1>
          <p>{t('heroSub')}</p>
        </section>
      )}

      <div
        className={`composer${drag ? ' drag' : ''}${ocr ? ' busy' : ''}`}
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={onDrop}
      >
        <label htmlFor="msg" className="sr-only">
          {t('placeholder')}
        </label>
        <textarea
          id="msg"
          ref={areaRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onPaste={onPasteEvent}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) submit();
          }}
          placeholder={t('placeholder')}
          rows={result ? 3 : 6}
          spellCheck={false}
          autoComplete="off"
          dir="auto"
        />
        {drag && <div className="drop-hint">{t('dropHere')}</div>}
        {ocr && (
          <div className="ocr-overlay" role="status" aria-live="polite">
            <div className="spinner" aria-hidden="true" />
            <span>{ocrLabel}</span>
            <div className="progress">
              <i style={{ width: `${pct}%` }} />
            </div>
          </div>
        )}
        <div className="composer-tools">
          <button type="button" className="tool" onClick={doPaste}>
            <Icon name="clipboard" size={18} />
            {t('paste')}
          </button>
          <button type="button" className="tool" onClick={() => fileRef.current?.click()} disabled={Boolean(ocr)}>
            <Icon name="image" size={18} />
            {t('screenshot')}
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            hidden
            onChange={(e) => {
              const f = e.target.files?.[0];
              e.target.value = '';
              if (f) void handleImage(f);
            }}
          />
          <span className="grow" />
          {text && (
            <button type="button" className="tool ghost" onClick={p.onReset} aria-label={t('clear')} title={t('clear')}>
              <Icon name="x" size={18} />
            </button>
          )}
        </div>
      </div>

      <div className={`sender${senderOpen ? ' open' : ''}`}>
        {!senderOpen ? (
          <button type="button" className="link-btn" onClick={() => setSenderOpen(true)}>
            <Icon name="user" size={16} />
            {t('sender')} <span className="muted">({t('optional')})</span>
          </button>
        ) : (
          <>
            <label htmlFor="sender">
              <Icon name="user" size={16} />
              {t('sender')} <span className="muted">({t('optional')})</span>
            </label>
            <input
              id="sender"
              value={sender}
              onChange={(e) => setSender(e.target.value)}
              placeholder={t('senderPh')}
              inputMode="text"
              autoComplete="off"
              onKeyDown={(e) => {
                if (e.key === 'Enter') submit();
              }}
            />
            <small className="muted">{t('senderHelp')}</small>
          </>
        )}
      </div>

      <button type="button" className="btn btn-primary btn-lg btn-block" onClick={submit} disabled={Boolean(ocr)}>
        <Icon name="shield" size={20} />
        {t('check')}
      </button>
      <p className="privacy-line">
        <Icon name="lock" size={14} /> {t('privacy')}
      </p>

      {!result && (
        <section className="examples" aria-label={t('examples')}>
          <h2>{t('examples')}</h2>
          <div className="chips">
            {EXAMPLES.map((s) => (
              <button
                key={s.id}
                className="chip"
                onClick={() => {
                  setText(s.text);
                  setSender(s.sender ?? '');
                  onCheck(s.text, s.sender ?? '');
                }}
              >
                <Icon name={s.truth === 'safe' ? 'checkCircle' : 'alert'} size={15} />
                {pick(s.label, lang)}
              </button>
            ))}
          </div>
        </section>
      )}

      {result && (
        <div ref={resultRef} className="result-anchor">
          <ResultView key={`${result.text}|${result.sender}`} a={result} t={t} lang={lang} onReset={p.onReset} toast={toast} />
        </div>
      )}
    </div>
  );
}
