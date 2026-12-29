import { Button, LinearProgress } from '@mui/material';
import { useLeaders } from '../../../application';
import type { Workspace } from '../../../domain';
import { Glyph, useLabels } from './common';
import './leaders.css';

export default function Leaders({ data }: { data: Workspace }) {
  const { tr } = useLabels();
  const { data: rows, error, mutate } = useLeaders(data);
  return (
    <section className="lab-leaders">
      <div className="lab-rule" />
      <div className="lab-between lab-activity-title">
        <h2>{tr(data.demo ? 'previewRanking' : 'ranking')}</h2>
        <span className="lab-note">{tr('uniquePoint')}</span>
      </div>
      {error ? (
        <Button onClick={() => void mutate()}>{tr('retry')}</Button>
      ) : !rows ? (
        <LinearProgress />
      ) : rows.length ? (
        <ol>
          {rows.map((r) => (
            <li key={r.username} className={r.mine ? 'is-self' : ''}>
              <b className="lab-place">{String(r.rank).padStart(2, '0')}</b>
              <span className="lab-member">
                {r.username}
                {r.mine && <small>{tr('you')}</small>}
              </span>
              <span className="lab-score-pair">
                <span title={tr('soloCaption')}>
                  <Glyph name="solo" size={16} />
                  {r.solo}
                </span>
                <span title={tr('teamCaption')}>
                  <Glyph name="team" size={16} />
                  {r.team}
                </span>
              </span>
              <b>
                {r.points} <small>{tr('points')}</small>
              </b>
            </li>
          ))}
        </ol>
      ) : (
        <p className="lab-space">{tr('firstScore')}</p>
      )}
    </section>
  );
}
