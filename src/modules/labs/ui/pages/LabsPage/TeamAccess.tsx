import { Button, LinearProgress } from '@mui/material';
import { type Actions, External, Glyph, type WorkProps, git, labPath, useLabels } from './common';

export function TeamAccess({
  data,
  task,
  busy,
  send,
}: Pick<WorkProps, 'data'> & Actions & { task: string }) {
  const { tr } = useLabels();
  const state = data.teamAccess;
  if (!state || state === 'ready' || data.demo) return null;
  return (
    <section className="lab-form lab-team-access" aria-live="polite">
      <h3 className="lab-row">
        <Glyph name="lock" size={17} />
        {tr('repoTitle')}
      </h3>
      <p>{tr('repo_' + state)}</p>
      {state === 'link' && (
        <Button
          component="a"
          variant="contained"
          href={'/login/github/?next=' + encodeURIComponent(labPath('team', task))}
          endIcon={<Glyph name="arrow" />}
        >
          {tr('repoLink')}
        </Button>
      )}
      {['request', 'error', 'expired'].includes(state) && (
        <Button
          variant="contained"
          disabled={busy}
          onClick={() => void send({ action: 'requestRepo' })}
        >
          {tr('repoInvite')}
        </Button>
      )}
      {state === 'queued' && <LinearProgress aria-label={tr('repo_queued')} />}
      {state === 'invited' && (
        <External href={git + data.teamRepository + '/invitations'}>
          {tr('repoInvitation')}
        </External>
      )}
    </section>
  );
}
