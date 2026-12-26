import { Link } from 'react-router';
import { Tooltip } from '@mui/material';
import { getResourceByUsername, resources } from 'app/routes/resources';
import type { Journal, summarize } from 'modules/individual/domain';
import { useJournalText } from 'modules/individual/ui/shared';
import IconifyIcon from 'shared/components/base/IconifyIcon';
import Kepper from 'shared/components/common/Kepper';

export function Header({
  journal,
  summary,
}: {
  journal: Journal;
  summary: ReturnType<typeof summarize>;
}) {
  const { t, date, duration } = useJournalText();
  const { lessons, minutes, timed } = summary;
  return (
    <header className="ij-hero">
      <div className="ij-intro">
        <div className="ij-kicker">
          <IconifyIcon icon="lucide:graduation-cap" width={19} />
          {t('title')}
        </div>
        <h1>
          <Link
            to={getResourceByUsername(resources.UserProfile, encodeURIComponent(journal.username))}
            aria-label={t('profile', { username: journal.username })}
          >
            {journal.username}
            <IconifyIcon icon="lucide:arrow-up-right" width={22} />
          </Link>
        </h1>
        <div className="ij-period">
          <IconifyIcon icon="lucide:calendar-days" width={16} />
          {date(journal.entries[0].date, false, true)} –{' '}
          {date(journal.entries[journal.entries.length - 1].date, true, true)}
        </div>
      </div>
      <div className="ij-art" aria-hidden="true">
        <svg viewBox="0 0 420 260" fill="none">
          <g stroke="currentColor" opacity=".4" strokeDasharray="4 6">
            <ellipse cx="211" cy="132" rx="186" ry="73" transform="rotate(-17 211 132)" />
            <circle cx="215" cy="131" r="118" />
          </g>
          <g stroke="currentColor" strokeWidth="2">
            <path d="M80 69v14m-7-7h14m238 115v12m-6-6h12M125 216v8m-4-4h8M288 30v8m-4-4h8" />
            <path
              strokeWidth="3"
              d="M108 97l-12 9 12 9m19-18 12 9-12 9m-6-22-7 26M339 158h20l-10 16z"
            />
          </g>
          <path
            fill="var(--kep-sand)"
            d="M366 76h5v6h6v5h-6v6h-5v-6h-6v-5h6zM65 155h4v4h-4zM248 232h7v7h-7z"
          />
          <circle cx="158" cy="30" r="4" fill="currentColor" />
        </svg>
        <Kepper pose="coding" size={{ xs: 140, sm: 226, md: 274 }} />
      </div>
      <dl className="ij-stats">
        <div>
          <dt>{t('lessons')}</dt>
          <dd>{lessons.length}</dd>
        </div>
        {timed.length > 0 && (
          <Tooltip title={t('timed', { timed: timed.length })} describeChild>
            <div tabIndex={0}>
              <dt>
                {t('durationLabel')} <IconifyIcon icon="lucide:info" width={13} />
              </dt>
              <dd>{duration(minutes)}</dd>
            </div>
          </Tooltip>
        )}
        <div>
          <dt>{t('solved')}</dt>
          <dd>{journal.solved}</dd>
        </div>
      </dl>
    </header>
  );
}
