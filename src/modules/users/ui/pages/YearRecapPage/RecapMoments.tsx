import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { normalizeSupportedLocale } from 'app/locales/locale';
import { getResourceById, resources } from 'app/routes/resources';
import { elapsedTime } from 'modules/users/application/yearRecap';
import type { YearRecap } from 'modules/users/domain/entities/yearRecap';
import { useNewYear } from 'shared/components/new-year/newYearPreferences';
import AttemptLanguage from 'shared/components/problems/AttemptLanguage';
import { createCalendarDateFormatter } from 'shared/lib/calendarDateFormat';
import RecapIcon from './RecapIcon';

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

const icons = new Set([
  'bash',
  'c',
  'cpp',
  'cs',
  'go',
  'hs',
  'html',
  'java',
  'js',
  'kep',
  'kt',
  'php',
  'py',
  'r',
  'rs',
  'sql',
  'text',
  'ts',
]);

function Language({ lang }: { lang: string }) {
  const { t } = useTranslation();
  const icon = lang === 'keplang' ? 'kep' : lang === 'kotlin' ? 'kt' : lang;
  return (
    <span className="yr-language">
      {icons.has(icon) && <AttemptLanguage lang={icon} size={20} aria-hidden="true" />}
      {lang === 'text' ? t('users.recap.plainText') : (languages[lang] ?? lang)}
    </span>
  );
}

const problemLink = (id: number, title: string | null) => (
  <Link to={getResourceById(resources.Problem, id)}>
    {title || `#${id}`}
    <RecapIcon name="arrow" />
  </Link>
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

function PeakCalendar({ value }: { value: string }) {
  // The API sends the calendar date in Tashkent, without a time of day.
  const [year, month, day] = value.split('-').map(Number);
  const start = (new Date(Date.UTC(year, month - 1, 1)).getUTCDay() + 6) % 7;
  const days = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return (
    <div className="yr-calendar" aria-hidden="true">
      {Array.from({ length: days }, (_, i) => (
        <span
          key={i}
          style={i === 0 ? { gridColumnStart: start + 1 } : undefined}
          className={i + 1 === day ? 'yr-peak-day' : undefined}
        >
          {i + 1}
        </span>
      ))}
    </div>
  );
}

export function RecapMoments({ data }: { data: YearRecap }) {
  const { story, first, contest, peak } = data;
  const { t, locale, day, time } = useRecapFormats();
  const { effect } = useNewYear();
  if (!story && !first && !contest && !peak) return null;
  const stamp = (at: string) => `${day(at)} · ${time(at)}`;
  return (
    <div className="yr-moments">
      {story ? (
        <section>
          <div className="yr-label">
            <RecapIcon name="solve" />
            {t('users.recap.moment')}
          </div>
          <h2>{problemLink(story.id, story.title)}</h2>
          <div className="yr-when">
            <time dateTime={story.at}>{day(story.at)}</time>
            <Language lang={story.lang} />
          </div>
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
            <small>
              <RecapIcon name="clock" />
              {t('users.recap.elapsed', { time: elapsedTime(story.seconds, locale) })}
            </small>
          )}
        </section>
      ) : (
        first && (
          <section>
            <div className="yr-label">
              <RecapIcon name="first" />
              {t('users.recap.first')}
            </div>
            <h2>{problemLink(first.id, first.title)}</h2>
            <p>{stamp(first.at)}</p>
          </section>
        )
      )}
      {contest ? (
        <section className="yr-match">
          <div className="yr-label">
            <RecapIcon name="contests" />
            {t('users.recap.contest')}
            {contest.team && <> · {t('users.recap.team')}</>}
          </div>
          <h2>
            <Link to={getResourceById(resources.Contest, contest.id)}>
              {contest.title}
              <RecapIcon name="arrow" />
            </Link>
          </h2>
          <div className="yr-when">
            <time dateTime={contest.finish}>{day(contest.finish)}</time>
            <span>{t('users.recap.place', { rank: contest.rank, all: contest.participants })}</span>
          </div>
          <div className="yr-standing">
            <b>#{contest.rank}</b>
            {!!contest.total && (
              <span>
                {t('users.recap.score')}{' '}
                <strong>
                  {contest.solved}/{contest.total}
                </strong>
              </span>
            )}
            {contest.delta !== null && (
              <span>
                {t('users.recap.rating')}{' '}
                <strong
                  className={contest.delta > 0 ? 'yr-green' : contest.delta < 0 ? 'yr-red' : ''}
                >
                  {new Intl.NumberFormat(locale, { signDisplay: 'exceptZero' }).format(
                    contest.delta,
                  )}
                </strong>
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
          {contest.best && (
            <small>
              <RecapIcon name="first" />
              {t('users.recap.best')}
            </small>
          )}
        </section>
      ) : (
        peak && (
          <section className="yr-match yr-peak">
            <div className="yr-peak-body">
              <div>
                <div className="yr-label">
                  <RecapIcon name="peak" />
                  {t('users.recap.peak')}
                </div>
                <h2>{day(peak.date)}</h2>
                <div className="yr-standing">
                  <b>{peak.count} AC</b>
                </div>
              </div>
              <PeakCalendar value={peak.date} />
            </div>
            {first && story && (
              <div className="yr-first">
                <span>
                  {t('users.recap.first')} · {stamp(first.at)}
                </span>
                {problemLink(first.id, first.title)}
              </div>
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
  const total = data.languages.reduce((sum, item) => sum + item.count, 0);
  const percent = new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 1 });
  if (!month) return null;
  return (
    <>
      <section className="yr-months">
        <div>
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
                <i
                  style={{
                    height: `calc(2px + var(--chart-height) * ${item.solved / Math.max(1, high)})`,
                  }}
                />
                <span>{short.format(dates[i]).replace('.', '')}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="yr-detail" aria-live="polite">
          <div className="yr-month-name">
            <h3>{full.format(dates[selected])}</h3>
            {month.solved === high && high > 0 && <RecapIcon name="contests" />}
          </div>
          {month.solved === high && high > 0 && (
            <span className="yr-best">{t('users.recap.topMonth')}</span>
          )}
          <dl className="yr-totals">
            <div>
              <dt>{t('users.recap.solved')}</dt>
              <dd>{month.solved}</dd>
            </div>
            <div>
              <dt>{t('users.recap.activeDays')}</dt>
              <dd>{month.activeDays}</dd>
            </div>
          </dl>
          {month.firstId && (
            <div className="yr-first">
              <span>{t('users.recap.monthFirst')}</span>
              {problemLink(month.firstId, month.firstTitle)}
            </div>
          )}
        </div>
      </section>
      {(total > 0 || (peak && contest)) && (
        <div className="yr-facts">
          {total > 0 && (
            <section>
              <h3>{t('users.recap.languages')}</h3>
              <ul className="yr-langs">
                {data.languages.map(({ lang, count }) => (
                  <li key={lang}>
                    <Language lang={lang} />
                    <div className="yr-meter" aria-hidden="true">
                      <i style={{ width: `${(100 * count) / total}%` }} />
                    </div>
                    <b>{count}</b>
                    <span>{percent.format(count / total)}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {contest && peak && (
            <section className="yr-notes">
              {first && story && (
                <div className="yr-first">
                  <span>
                    <RecapIcon name="first" />
                    {t('users.recap.first')} · {day(first.at)}
                  </span>
                  {problemLink(first.id, first.title)}
                </div>
              )}
              <div className="yr-first">
                <span>
                  <RecapIcon name="peak" />
                  {t('users.recap.peak')} · {day(peak.date)}
                </span>
                <b>{peak.count} AC</b>
              </div>
            </section>
          )}
        </div>
      )}
    </>
  );
}
