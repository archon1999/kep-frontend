import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { normalizeSupportedLocale } from 'app/locales/locale';
import { getResourceById, resources } from 'app/routes/resources';
import { elapsedTime } from 'modules/users/application/yearRecap';
import type { YearRecap } from 'modules/users/domain/entities/yearRecap';
import { useNewYear } from 'shared/components/new-year/newYearPreferences';
import { createCalendarDateFormatter } from 'shared/lib/calendarDateFormat';

const languages: Record<string, string> = {
  py: 'Python',
  cpp: 'C++',
  c: 'C',
  js: 'JavaScript',
  ts: 'TypeScript',
  rs: 'Rust',
  java: 'Java',
  cs: 'C#',
  go: 'Go',
  kotlin: 'Kotlin',
  kt: 'Kotlin',
  php: 'PHP',
  rb: 'Ruby',
  kep: 'KEPLang',
  keplang: 'KEPLang',
  pas: 'Pascal',
  swift: 'Swift',
  sql: 'SQL',
};
const language = (lang: string) => languages[lang] ?? lang;
const problemLink = (id: number, title: string | null) => (
  <Link to={getResourceById(resources.Problem, id)}>{title || `#${id}`} ↗</Link>
);

function useRecapFormats() {
  const { t, i18n } = useTranslation();
  const locale = normalizeSupportedLocale(i18n.resolvedLanguage ?? i18n.language);
  const format = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(locale, { timeZone: 'Asia/Tashkent', ...options });
  const day = createCalendarDateFormatter(locale, 'dayMonth', 'Asia/Tashkent');
  const time = format({ hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  return {
    t,
    locale,
    day: (value: string) => day.format(new Date(value)),
    time: (value: string) => time.format(new Date(value)),
  };
}

export function RecapMoments({ data }: { data: YearRecap }) {
  const { story, first, contest, peak } = data;
  const { t, locale, day, time } = useRecapFormats();
  const { effect } = useNewYear();
  if (!first && !contest && !peak) return null;
  const stamp = (at: string) => `${day(at)} · ${time(at)}`;
  return (
    <div className="yr-moments">
      {story ? (
        <section>
          <div className="yr-label">✦ {t('users.recap.moment')}</div>
          <h2>{problemLink(story.id, story.title)}</h2>
          <p>
            {day(story.at)} · {language(story.lang)}
          </p>
          <div className={`yr-trail${effect ? ' yr-animate' : ''}`}>
            {story.tries > story.verdicts.length && <b>…</b>}
            {story.verdicts.map((verdict, i) => (
              <span key={i} style={{ animationDelay: `${i * 155}ms` }}>
                {verdict}
              </span>
            ))}
          </div>
          <p>
            {story.tries === 1
              ? t('users.recap.firstShot', { at: time(story.at) })
              : t('users.recap.trail', {
                  start:
                    day(story.start) === day(story.at) ? time(story.start) : stamp(story.start),
                  at: time(story.at),
                  tries: story.tries,
                })}
          </p>
          {story.seconds > 0 && (
            <small>{t('users.recap.elapsed', { time: elapsedTime(story.seconds, locale) })}</small>
          )}
        </section>
      ) : (
        first && (
          <section>
            <div className="yr-label">{t('users.recap.first')}</div>
            <h2>{problemLink(first.id, first.title)}</h2>
            <p>{stamp(first.at)}</p>
          </section>
        )
      )}
      {contest ? (
        <section className="yr-match">
          <div className="yr-label">
            ✧ {t('users.recap.contest')}
            {contest.team && <> · {t('users.recap.team')}</>}
          </div>
          <h2>
            <Link to={getResourceById(resources.Contest, contest.id)}>{contest.title} ↗</Link>
          </h2>
          <p>
            {day(contest.finish)} ·{' '}
            {t('users.recap.place', { rank: contest.rank, all: contest.participants })}
          </p>
          <div className="yr-standing">
            <b>#{contest.rank}</b>
            {!!contest.total && (
              <span>
                {t('users.recap.score')} {contest.solved}/{contest.total}
              </span>
            )}
            {contest.delta !== null && (
              <span>
                {t('users.recap.rating')}{' '}
                {new Intl.NumberFormat(locale, { signDisplay: 'exceptZero' }).format(contest.delta)}
              </span>
            )}
          </div>
          {contest.remaining !== null && contest.symbol && (
            <p>
              {t(contest.remaining <= 1 ? 'users.recap.onBell' : 'users.recap.finish', {
                symbol: contest.symbol,
                remaining: contest.remaining,
              })}
            </p>
          )}
          {contest.best && <p>{t('users.recap.best')}</p>}
        </section>
      ) : (
        peak && (
          <section className="yr-match">
            <div className="yr-label">✧ {t('users.recap.peak')}</div>
            <h2>{day(peak.date)}</h2>
            <div className="yr-standing">
              <b>{peak.count} AC</b>
            </div>
            {first && story && (
              <p>
                {t('users.recap.first')} · {problemLink(first.id, first.title)} · {stamp(first.at)}
              </p>
            )}
          </section>
        )
      )}
    </div>
  );
}

export function RecapMonths({ data }: { data: YearRecap }) {
  const { t, locale, day } = useRecapFormats();
  const { months, first, story, contest, peak } = data;
  const high = Math.max(...months.map((m) => m.solved));
  const [selected, setSelected] = useState(() =>
    months.findIndex((m) => (high ? m.solved === high : m.activeDays)),
  );
  const month = months[selected];
  const full = createCalendarDateFormatter(locale, 'longMonth', 'Asia/Tashkent');
  const short = createCalendarDateFormatter(locale, 'shortMonth', 'Asia/Tashkent');
  const dates = months.map((_, index) => new Date(Date.UTC(2026, index, 1)));
  if (!month) return null;
  return (
    <>
      <section className="yr-months">
        <h2>{t('users.recap.byMonth')}</h2>
        <div className="yr-plot">
          {months.map((item, i) => (
            <button
              type="button"
              key={i}
              aria-pressed={i === selected}
              onClick={() => setSelected(i)}
              aria-label={`${full.format(dates[i])} · ${item.solved}`}
            >
              <b>{item.solved}</b>
              <i style={{ height: `${2 + (item.solved / Math.max(1, high)) * 78}px` }} />
              <span>{short.format(dates[i]).replace('.', '')}</span>
            </button>
          ))}
        </div>
        <div className="yr-detail" aria-live="polite">
          <strong>{full.format(dates[selected])}</strong>
          {month.solved === high && high > 0 && <span>✦ {t('users.recap.topMonth')}</span>}
          <span>
            {t('users.recap.solved')} · {month.solved}
          </span>
          <span>
            {t('users.recap.activeDays')} · {month.activeDays}
          </span>
          {month.firstId && (
            <span>
              {t('users.recap.monthFirst')} · {problemLink(month.firstId, month.firstTitle)}
            </span>
          )}
        </div>
      </section>
      {(data.languages.length > 0 || (peak && contest)) && (
        <div className="yr-facts">
          {data.languages.length > 0 && (
            <section>
              <h3>{t('users.recap.languages')}</h3>
              <div className="yr-langs">
                {data.languages.map((item) => (
                  <span key={item.lang}>
                    {language(item.lang)} <b>{item.count}</b>
                  </span>
                ))}
              </div>
            </section>
          )}
          {contest && peak && (
            <section>
              {first && story && (
                <p>
                  {t('users.recap.first')} · {problemLink(first.id, first.title)} · {day(first.at)}
                </p>
              )}
              <p>
                {t('users.recap.peak')} · {day(peak.date)} · {peak.count} AC
              </p>
            </section>
          )}
        </div>
      )}
    </>
  );
}
