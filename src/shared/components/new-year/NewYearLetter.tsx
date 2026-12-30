import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { Button, Dialog, IconButton } from '@mui/material';
import { useAuth } from 'app/providers/AuthProvider';
import './new-year-letter.css';

const sessionRead = new Set<string>();
const start = Date.parse('2026-12-30T00:00:00+05:00');
const end = Date.parse('2027-01-08T00:00:00+05:00');
function hasRead(key: string) {
  if (sessionRead.has(key)) return true;
  try {
    return localStorage.getItem(key) === '1';
  } catch {
    return false;
  }
}
function remember(key: string) {
  sessionRead.add(key);
  try {
    localStorage.setItem(key, '1');
  } catch {
    /* The in-memory flag still protects this tab. */
  }
}

export default function NewYearLetter() {
  const { currentUser, isAuthLoading } = useAuth();
  const [now] = useState(Date.now);
  if (isAuthLoading || now < start || now >= end) return null;
  const identity = currentUser ? 'user:' + (currentUser.id ?? currentUser.username) : 'guest';
  const storageKey = 'kep:new-year:2027:letter:' + identity;
  return (
    <Envelope
      key={storageKey}
      storageKey={storageKey}
      name={currentUser?.firstName?.trim() || currentUser?.username}
    />
  );
}

function Envelope({ name, storageKey }: { name?: string; storageKey: string }) {
  const { t } = useTranslation();
  const messages = t('menu.newYear.letter.wishes', { returnObjects: true }) as string[];
  const title = t('menu.newYear.letter.title');
  const [index, setIndex] = useState(() =>
    Array.from(storageKey).reduce((sum, char) => sum + char.charCodeAt(0), 0),
  );
  const [phase, setPhase] = useState<
    'icon' | 'sealed' | 'auto' | 'opening' | 'letter' | 'read' | 'review'
  >(() => (hasRead(storageKey) ? 'read' : 'icon'));
  const paper = useRef<HTMLElement>(null);
  const unread = phase === 'icon';
  const visible = !unread && phase !== 'read';
  const opening = phase === 'opening' || phase === 'auto';
  const reading = phase === 'letter' || phase === 'review';
  useEffect(() => {
    const syncRead = () => {
      if (hasRead(storageKey)) {
        setPhase((current) => (current === 'letter' || current === 'review' ? current : 'read'));
      }
    };
    const onEntry = () => {
      if (document.visibilityState !== 'visible') return;
      if (hasRead(storageKey)) {
        syncRead();
        return;
      }
      // 20:00 on Dec 31 in the recipient's time zone. Never interrupt a session at the cutoff.
      const now = Date.now();
      if (now >= new Date(2026, 11, 31, 20).getTime() && now < end) {
        setPhase((current) => (current === 'icon' ? 'auto' : current));
      }
    };
    const initial = window.setTimeout(onEntry, 0);
    window.addEventListener('storage', syncRead);
    window.addEventListener('pageshow', onEntry);
    window.addEventListener('focus', onEntry);
    document.addEventListener('visibilitychange', onEntry);
    return () => {
      window.clearTimeout(initial);
      window.removeEventListener('storage', syncRead);
      window.removeEventListener('pageshow', onEntry);
      window.removeEventListener('focus', onEntry);
      document.removeEventListener('visibilitychange', onEntry);
    };
  }, [storageKey]);
  useEffect(() => {
    if (!opening) return undefined;
    let cancelled = false;
    function reveal() {
      if (cancelled) return;
      if (hasRead(storageKey)) {
        setPhase(phase === 'auto' ? 'read' : 'review');
        return;
      }
      if (phase === 'auto' && (document.visibilityState !== 'visible' || Date.now() >= end)) {
        setPhase('icon');
        return;
      }
      // Commit the actual article before consuming this user's one opening.
      flushSync(() => setPhase('letter'));
      if (paper.current?.isConnected) {
        remember(storageKey);
        paper.current.focus({ preventScroll: true });
      }
    }
    const timer = window.setTimeout(
      () => {
        if (navigator.locks) void navigator.locks.request(storageKey, reveal).catch(reveal);
        else reveal();
      },
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 430,
    );
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [opening, phase, storageKey]);

  const close = () => setPhase(hasRead(storageKey) ? 'read' : 'icon');
  const open = () => setPhase(hasRead(storageKey) ? 'review' : 'sealed');
  return (
    <>
      <Button
        variant="text"
        color="neutral"
        shape="circle"
        aria-label={title}
        title={title}
        aria-haspopup="dialog"
        aria-expanded={visible}
        className="kep-mail-trigger"
        data-unread={unread}
        onClick={open}
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M2 5h20v14H2zM2 6l10 8 10-8M2 19l7-7m13 7-7-7"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          {unread && (
            <path
              fill="var(--kep-logo-sand)"
              stroke="var(--kep-bg)"
              d="M18 0h4v3h3v4h-3v3h-4V7h-3V3h3z"
            />
          )}
        </svg>
      </Button>
      {visible && (
        <Dialog
          className="kep-mail"
          open
          onClose={close}
          maxWidth={false}
          aria-label={title}
          transitionDuration={phase === 'review' ? 0 : undefined}
        >
          <div className="kep-mail-bar">
            <img src="/logo.svg" width="25" height="25" alt="" />
            <strong>KEP.uz</strong>
            <span>2027</span>
            <IconButton size="small" aria-label={t('menu.newYear.letter.close')} onClick={close}>
              <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
                <path d="m4 4 12 12M4 16 16 4" stroke="currentColor" strokeWidth="1.6" />
              </svg>
            </IconButton>
          </div>
          {reading ? (
            <article
              className="kep-mail-note"
              data-reveal={phase === 'letter'}
              ref={paper}
              tabIndex={-1}
            >
              <h2>
                {t(name ? 'menu.newYear.letter.hello' : 'menu.newYear.letter.greeting', { name })}
              </h2>
              <p aria-live="polite">{messages[index % messages.length]}</p>
              <div className="kep-mail-sign">
                <strong>{t('menu.newYear.letter.team')}</strong>
                <button type="button" onClick={() => setIndex((current) => current + 1)}>
                  {t('menu.newYear.letter.next')}{' '}
                  <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M3 12h17m-7-7 7 7-7 7"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              </div>
            </article>
          ) : (
            <button
              className="kep-mail-open"
              type="button"
              aria-disabled={opening}
              data-opening={opening}
              onClick={() => !opening && setPhase('opening')}
            >
              <span className="kep-mail-envelope" aria-hidden="true">
                <span className="kep-mail-card">AC</span>
                <span className="kep-mail-fold" />
                <span className="kep-mail-flap" />
                <img src="/logo.svg" alt="" width="46" height="46" />
              </span>
              <strong>
                {t(name ? 'menu.newYear.letter.to' : 'menu.newYear.letter.guest', { name })}
              </strong>
              <span className="kep-mail-cta">
                {t('menu.newYear.letter.open')}{' '}
                <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M5 19 19 5M6 5h13v13"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            </button>
          )}
          <svg
            className="kep-mail-land"
            viewBox="0 0 480 80"
            fill="currentColor"
            aria-hidden="true"
          >
            <defs>
              <path
                id="kep-post-tree"
                d="M-2 0h4v5h4v5h4v4H6v4h6v4h4v5H9v4h6v4h5v5H2v8h-4v-8h-18v-5h5v-4h6v-4h-7v-5h4v-4h6v-4h-4v-4h4V5h4z"
              />
              <path id="kep-post-star" d="M-1-6h2v5h5v2H1v5h-2V1h-5v-2h5z" />
            </defs>
            <path
              opacity=".12"
              d="M0 62 56 17 111 53 146 31 212 62 294 27 336 46 390 11 480 55V80H0Z"
            />
            <path opacity=".24" d="M0 48 67 51 151 65 215 53 288 64 370 43 411 49 480 27V80H0Z" />
            {[52, 106, 320, 385, 452].map((x, i) => (
              <use
                key={x}
                href="#kep-post-star"
                x={x}
                y={i % 2 ? 22 : 8}
                fill={i % 2 ? 'currentColor' : 'var(--kep-logo-sand)'}
              />
            ))}
            <path d="M0 64 39 59 119 72 164 66 241 69 294 62 366 70 426 57 480 61V80H0Z" />
            <use href="#kep-post-tree" x="30" y="17" />
            <use href="#kep-post-tree" transform="translate(72 36) scale(.7)" />
            <use href="#kep-post-tree" transform="translate(412 29) scale(.8)" />
            <use href="#kep-post-tree" transform="translate(458 34) scale(.6)" />
            <path d="M256 67V43h-5l26-23 26 23h-5v24Z" fill="var(--kep-logo-sand)" />
            <path d="M263 46h7v7h-7zm20 0h7v7h-7zm-10 9h8v12h-8z" fill="var(--kep-bg)" />
            <path
              d="M274 67l22 6-9 3 19 4h-26l-11-4 11-3-11-6z"
              fill="var(--kep-bg)"
              opacity=".65"
            />
          </svg>
        </Dialog>
      )}
    </>
  );
}
