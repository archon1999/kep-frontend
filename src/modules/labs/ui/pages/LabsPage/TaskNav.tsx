import { useState } from 'react';
import { useMediaQuery } from '@mui/material';
import { Glyph, Status, type WorkProps, badge, useLabels } from './common';

export function TaskNav({ data, team, task, go }: WorkProps & { team: boolean; task: string }) {
  const { tr } = useLabels();
  const [filter, setFilter] = useState('all');
  const [origin, setOrigin] = useState('');
  const mobile = useMediaQuery('(max-width:960px)');
  const [expanded, setExpanded] = useState(false);
  const { steps, completed, tickets } = data;
  const progress = team ? tickets.filter((t) => t.done).length : completed.length;
  const rows = tickets.filter(
    (t) =>
      (filter === 'all' || (filter === 'free' ? !t.taken && !t.done : t.mine)) &&
      (!origin || origin === t.origin),
  );
  const origins = [...new Set(tickets.map((t) => t.origin).filter(Boolean))];
  const title = (
    <>
      <h3>{tr(team ? 'board' : 'road')}</h3>
      <span className="lab-row lab-num">
        {progress}/{team ? tickets.length : steps.length}
        {mobile && <Glyph name="down" size={15} />}
      </span>
    </>
  );
  return (
    <aside className="lab-nav">
      {mobile ? (
        <button
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={expanded}
          className="lab-plain lab-between lab-rail-title"
        >
          {title}
        </button>
      ) : (
        <div className="lab-between lab-rail-title">{title}</div>
      )}
      {(!mobile || expanded) && (
        <nav aria-label={tr(team ? 'board' : 'road')}>
          {team ? (
            <>
              <div className="lab-filters">
                <div className="lab-switch">
                  {['all', 'free', 'mine'].map((key) => (
                    <button
                      key={key}
                      className="lab-plain"
                      aria-pressed={filter === key}
                      onClick={() => setFilter(key)}
                    >
                      {tr(key === 'mine' ? 'mineOnly' : key)}
                    </button>
                  ))}
                </div>
                {origins.length > 1 && (
                  <select
                    className="lab-select"
                    aria-label={tr('origin')}
                    onChange={(e) => setOrigin(e.target.value)}
                    value={origin}
                  >
                    <option value="">{tr('allSources')}</option>
                    {origins.map((o) => (
                      <option key={o}>{o}</option>
                    ))}
                  </select>
                )}
              </div>
              {!rows.length && <p className="lab-space">{tr('none')}</p>}
              {rows.map((t) => (
                <button
                  className="lab-plain lab-nav-item"
                  key={t.key}
                  aria-current={task === t.key ? 'step' : undefined}
                  onClick={() => {
                    setExpanded(false);
                    go('team', t.key);
                  }}
                >
                  <span className="lab-between">
                    <span className="lab-key">{t.key}</span>
                    <Status state={badge(t)} />
                  </span>
                  <span>{tr(t.kind)}</span>
                </button>
              ))}
            </>
          ) : (
            steps.map((step, i) => {
              const done = completed.includes(step),
                locked = data.requires[step] && !completed.includes(data.requires[step]);
              return (
                <button
                  key={step}
                  className="lab-plain lab-nav-item lab-step"
                  aria-current={task === step ? 'step' : undefined}
                  onClick={() => {
                    setExpanded(false);
                    go('solo', step);
                  }}
                >
                  <span className={'lab-step-index ' + (done ? 'passed' : '')}>
                    {done ? (
                      <Glyph name="pass" size={16} />
                    ) : locked ? (
                      <Glyph name="lock" size={16} />
                    ) : (
                      String(i + 1).padStart(2, '0')
                    )}
                  </span>
                  <span>{tr(step)}</span>
                </button>
              );
            })
          )}
        </nav>
      )}
    </aside>
  );
}
