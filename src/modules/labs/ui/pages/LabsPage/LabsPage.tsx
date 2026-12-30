import { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router';
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  LinearProgress,
} from '@mui/material';
import { useAuth } from 'app/providers/AuthProvider';
import FramedPage from 'shared/components/sections/common/FramedPage';
import { useCourse, useLabAction, useLabs } from '../../../application';
import { active, requestedRun } from '../../../domain';
import Overview from './Overview';
import type { ProofDraft } from './ProofForm';
import Workspace from './Workspace';
import { type Navigate, nextStep, nextTicket, useLabels } from './common';
import './labs.css';

const LessonMap = lazy(() => import('./LessonMap'));

export default function LabsPage() {
  const { tr } = useLabels();
  const { data: progress, error: workspaceError, mutate } = useLabs();
  const { currentUser } = useAuth();
  // Keep unsent text in memory across the map and lessons, never in browser storage.
  const drafts = useMemo(
    () => new Map<string, ProofDraft>(),
    [currentUser?.username, progress?.repository],
  );
  const course = useCourse();
  const error = workspaceError || course.error;
  const data = progress && course.data ? { ...progress, ...course.data } : undefined;
  const { send, pending, problem, clear } = useLabAction(mutate);
  const [params, setParams] = useSearchParams();
  const [reset, setReset] = useState(false);
  const page = useRef<HTMLDivElement>(null);
  const project = params.get('project');
  const team = project === 'team';
  const home = !team && project !== 'solo';
  const chosen = params.get('task') || '';
  const map = !home && params.get('map') === '1';
  useEffect(() => {
    page.current?.closest('[data-page-scroll]')?.scrollTo({ top: 0, behavior: 'instant' });
  }, [project, chosen, map, problem]);
  useEffect(() => {
    if (!data) return;
    // Old shared links may point at a specific task. Keep that destination,
    // but never render a mixed, project-less map.
    if (home) {
      if (!params.has('map') && !params.has('node')) return;
      const node = params.get('node') || chosen;
      const owner = data.steps.includes(node)
        ? 'solo'
        : data.tickets.some((ticket) => ticket.key === node)
          ? 'team'
          : undefined;
      setParams(
        owner && params.get('map') === '1' ? { project: owner, task: node, map: '1' } : {},
        { replace: true },
      );
      return;
    }
    if (map) return;
    const task = team ? nextTicket(data).key : nextStep(data);
    if (!(team ? data.tickets.some((t) => t.key === chosen) : data.steps.includes(chosen))) {
      setParams({ project: team ? 'team' : 'solo', task }, { replace: true });
    }
  }, [data, home, team, chosen, setParams, params, map]);
  if (!data || [401, 403, 404].includes(error?.status))
    return error ? (
      <Alert
        sx={{ m: 3 }}
        severity="warning"
        action={
          <Button
            onClick={() => {
              void mutate();
              void course.mutate();
            }}
          >
            {tr('retry')}
          </Button>
        }
      >
        {tr([401, 403, 404].includes(error.status) ? 'private' : 'loadError')}
      </Alert>
    ) : (
      <LinearProgress />
    );
  const task = team
    ? (data.tickets.find((t) => t.key === chosen) || nextTicket(data)).key
    : data.steps.includes(chosen)
      ? chosen
      : nextStep(data);
  const busy = pending || data.runs.some((r) => active(r.state));
  const go: Navigate = (target, id, run) => {
    clear();
    setParams({
      project: target,
      task: id || (target === 'solo' ? nextStep(data) : nextTicket(data).key),
      ...(run ? { run: String(run) } : {}),
    });
  };
  const openMap = () => {
    clear();
    const next = new URLSearchParams(params);
    next.set('map', '1');
    setParams(next);
  };
  const closeMap = () => {
    const next = new URLSearchParams(params);
    next.delete('map');
    next.delete('node');
    setParams(next);
  };
  return (
    <FramedPage>
      <div className="labs" ref={page}>
        {problem && (
          <Alert severity="error" onClose={clear}>
            {tr(
              problem === 'taken'
                ? 'claimError'
                : problem === 'privateInput' && data.lessons?.[task]
                  ? 'privateProof'
                  : problem,
            )}
          </Alert>
        )}
        {map ? (
          <Suspense fallback={<LinearProgress />}>
            <LessonMap
              key={project}
              team={team}
              data={data}
              go={go}
              initial={task}
              close={closeMap}
            />
          </Suspense>
        ) : home ? (
          <Overview {...{ data, go }} onReset={() => setReset(true)} />
        ) : (
          <Workspace
            drafts={drafts}
            {...{ data, go, team, task, busy, send, openMap }}
            runId={requestedRun(params.get('run'))}
          />
        )}
        <Dialog open={reset} onClose={() => setReset(false)}>
          <DialogTitle>{tr('resetAll')}</DialogTitle>
          <DialogContent>{tr('resetInfo')}</DialogContent>
          <DialogActions>
            <Button onClick={() => setReset(false)}>{tr('cancel')}</Button>
            <Button
              color="error"
              onClick={() => {
                setReset(false);
                drafts.clear();
                void send({ action: 'reset' });
              }}
            >
              {tr('resetAll')}
            </Button>
          </DialogActions>
        </Dialog>
      </div>
    </FramedPage>
  );
}
