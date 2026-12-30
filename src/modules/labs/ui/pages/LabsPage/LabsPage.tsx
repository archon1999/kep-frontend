import { type PropsWithChildren, Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { Navigate as Redirect, useLocation, useNavigate, useParams } from 'react-router';
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  LinearProgress,
} from '@mui/material';
import MainLayout from 'app/layouts/main-layout';
import { useAuth } from 'app/providers/AuthProvider';
import { resources } from 'app/routes/resources';
import FramedPage from 'shared/components/sections/common/FramedPage';
import { WorkspaceRoot } from 'shared/components/sections/common/Workspace';
import { useCourse, useLabAction, useLabs } from '../../../application';
import { active, requestedRun, resolveLabPage } from '../../../domain';
import Overview from './Overview';
import ProjectBar from './ProjectBar';
import Workspace from './Workspace';
import { type Navigate, labMapPath, labPath, nextStep, nextTicket, useLabels } from './common';
import { createDrafts } from './drafts';
import './labs.css';
import './workspace.css';

const LessonMap = lazy(() => import('./LessonMap'));

function LabsHome({ children }: PropsWithChildren) {
  return (
    <MainLayout>
      <FramedPage>{children}</FramedPage>
    </MainLayout>
  );
}

export default function LabsPage() {
  const { tr } = useLabels();
  const { data: progress, error: workspaceError, mutate } = useLabs();
  const { currentUser } = useAuth();
  // Keep unsent text in memory across the map and lessons, never in browser storage.
  const drafts = useMemo(createDrafts, [
    currentUser?.username,
    progress?.repository,
    progress?.teamRepository,
    progress?.demo,
  ]);
  const course = useCourse();
  const error = workspaceError || course.error;
  const data = progress && course.data ? { ...progress, ...course.data } : undefined;
  const { send, pending, problem, clear } = useLabAction(mutate);
  const route = useParams<'project' | 'task' | 'run'>();
  const location = useLocation();
  const navigate = useNavigate();
  const [reset, setReset] = useState(false);
  useEffect(() => {
    clear();
  }, [location.pathname, clear]);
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
  const page = resolveLabPage(data, route, location.search, location.hash.slice(1));
  const project = page?.project;
  const team = project === 'team';
  const go: Navigate = (target, id, run) => navigate(labPath(target, id, run));
  // Keep old bookmarks and links in Jira working, without adding a history entry.
  if (page && !route.project) {
    const run = requestedRun(page.run ?? null);
    return (
      <Redirect
        replace
        to={
          page.task
            ? labPath(page.project, page.task, run || undefined)
            : labMapPath(page.project, page.focus)
        }
      />
    );
  }
  if ((!project && route.project) || (route.task && !page?.task))
    return <Redirect replace to={project ? labPath(project) : resources.Labs} />;
  if (team && !data.tickets.length) return <Alert severity="info">{tr('none')}</Alert>;
  const busy = pending || data.runs.some((r) => active(r.state));
  const task = page?.task || page?.focus || (team ? nextTicket(data).key : nextStep(data));
  const Frame = project ? WorkspaceRoot : LabsHome;
  return (
    <Frame>
      <div className={project ? 'labs lab-shell ' + project : 'labs'}>
        {project && <ProjectBar data={data} project={project} task={task} map={!page?.task} />}
        {problem && (
          <Alert severity="error" onClose={clear}>
            {tr(
              problem === 'previous' && team
                ? 'issuePrerequisites'
                : problem === 'taken'
                  ? 'claimError'
                  : problem === 'privateInput' && data.lessons?.[task]
                    ? 'privateProof'
                    : problem,
            )}
          </Alert>
        )}
        {project && !page?.task ? (
          <Suspense fallback={<LinearProgress />}>
            <LessonMap
              key={project}
              team={team}
              data={data}
              initial={task}
              select={(focus) =>
                navigate(labMapPath(project, focus), {
                  replace: true,
                  preventScrollReset: true,
                })
              }
            />
          </Suspense>
        ) : !project ? (
          <Overview {...{ data, go }} onReset={() => setReset(true)} />
        ) : (
          <Workspace
            key={JSON.stringify([
              currentUser?.username,
              data.repository,
              data.teamRepository,
              data.demo,
            ])}
            drafts={drafts}
            {...{ data, go, team, task, busy, send }}
            runId={requestedRun(page?.run ?? null)}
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
                void send({ action: 'reset' }).then((ok) => {
                  if (ok) {
                    drafts.proofs.clear();
                    drafts.fields.clear();
                  }
                });
              }}
            >
              {tr('resetAll')}
            </Button>
          </DialogActions>
        </Dialog>
      </div>
    </Frame>
  );
}
