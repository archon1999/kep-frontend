import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, LinearProgress } from '@mui/material';
import { useMentor } from '../../../application';
import type { MentorMode } from '../../../domain';
import { Glyph, type WorkProps, useLabels } from './common';

export default function Coach({ task, go, data }: WorkProps & { task: string }) {
  const { tr } = useLabels();
  const { i18n } = useTranslation();
  const { pending, ask, reply, problem } = useMentor();
  const [choice, setChoice] = useState<MentorMode>();
  const language = i18n.language.slice(0, 2);
  return (
    <div className="lab-coach">
      <h3 className="lab-row">
        <Glyph name="layers" />
        {tr('coach')}
      </h3>
      <div className="lab-row">
        {(['plan', 'test', 'connect'] as const).map((mode) => (
          <Button
            key={mode}
            size="small"
            disabled={pending}
            variant={choice === mode ? 'contained' : 'outlined'}
            onClick={() => {
              setChoice(mode);
              void ask({ task, language, mode });
            }}
          >
            {tr(mode + 'Hint')}
          </Button>
        ))}
      </div>
      <div aria-live="polite">
        {pending ? (
          <>
            <LinearProgress />
            <p>{tr('busyHint')}</p>
          </>
        ) : problem ? (
          <p>{tr(problem)}</p>
        ) : reply ? (
          <>
            <p>{reply.hint}</p>
            {choice === 'connect' && (
              <div className="lab-row">
                {reply.related.map((k) => {
                  const ticket = data.tickets.find((t) => t.key === k);
                  return (
                    <button
                      key={k}
                      className="lab-plain lab-external"
                      onClick={() => go(ticket ? 'team' : 'solo', k)}
                    >
                      {tr(ticket?.kind || k)} <Glyph name="arrow" size={14} />
                    </button>
                  );
                })}
              </div>
            )}
          </>
        ) : null}
        <small className="lab-note">{tr('mentorNote')}</small>
      </div>
    </div>
  );
}
