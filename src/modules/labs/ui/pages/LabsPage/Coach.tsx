import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, LinearProgress, TextField } from '@mui/material';
import { useMentor } from '../../../application';
import type { MentorMode } from '../../../domain';
import { Glyph, type WorkProps, useLabels } from './common';
import { type LabDrafts, useDraftField } from './drafts';

export default function Coach({
  task,
  go,
  data,
  run,
  drafts,
}: WorkProps & { task: string; run?: number; drafts: LabDrafts }) {
  const { tr } = useLabels(data);
  const { i18n } = useTranslation();
  const { pending, ask, reply, problem } = useMentor();
  const [choice, setChoice] = useState<MentorMode>();
  const [question, setQuestion] = useDraftField(drafts, 'question:' + task);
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
              void ask({ task, language, mode, run });
            }}
          >
            {tr(mode + 'Hint')}
          </Button>
        ))}
      </div>
      <form
        className="lab-ask"
        onSubmit={(e) => {
          e.preventDefault();
          if (pending || question.trim().length < 3) return;
          setChoice('ask');
          void ask({ task, language, mode: 'ask', run, question: question.trim() });
        }}
      >
        <TextField
          size="small"
          multiline
          minRows={2}
          maxRows={5}
          fullWidth
          label={tr('yourQuestion')}
          placeholder={tr('askExample')}
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          disabled={pending}
          slotProps={{ htmlInput: { maxLength: 350 } }}
        />
        <small className="lab-note">{tr('privacyHint')}</small>
        <div className="lab-between">
          <small>{question.length} / 350</small>
          <Button
            type="submit"
            variant="contained"
            disabled={pending || question.trim().length < 3}
            endIcon={<Glyph name="arrow" />}
          >
            {tr('ask')}
          </Button>
        </div>
      </form>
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
