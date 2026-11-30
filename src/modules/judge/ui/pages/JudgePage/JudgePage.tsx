import { useState } from 'react';
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router';
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
} from '@mui/material';
import { useAuth } from 'app/providers/AuthProvider';
import { getResourceById, resources } from 'app/routes/resources';
import IconifyIcon from 'shared/components/base/IconifyIcon';
import EmptyState from 'shared/components/common/EmptyState';
import FramedPage from 'shared/components/sections/common/FramedPage';
import PageHeader from 'shared/components/sections/common/PageHeader';
import { create, team as createTeam, useBoard, useItem, useTeams } from '../../../application';
import type { Item } from '../../../domain';
import { initialFields } from '../../../domain/utils/defaults';
import { validationMessages } from '../../shared/helpers/validationMessages';
import CreateMaterialDialog from './components/CreateMaterialDialog';
import Editor from './components/Editor';
import { Field, SelectField, Toggle, useLabels } from './components/FormParts';
import MaterialBoard from './components/MaterialBoard';
import Members from './components/Members';
import StudioSkeleton from './components/StudioSkeleton';

export default function JudgePage() {
  const l = useLabels();
  const navigate = useNavigate();
  const location = useLocation();
  const { id } = useParams();
  const [params, setParams] = useSearchParams();
  const { currentUser } = useAuth();
  const username = currentUser?.username;
  const teams = useTeams(username);
  const validId = !!id && /^[1-9]\d*$/.test(id) && Number.isSafeInteger(Number(id));
  const item = useItem(username, validId ? Number(id) : 0);
  const selected = teams.data?.teams.find((t) => t.id === Number(params.get('workspace')));
  const active = id ? (item.data?.workspace ?? 0) : ((selected ?? teams.data?.teams[0])?.id ?? 0);
  const board = useBoard(username, active);
  const team = teams.data?.teams.find((t) => t.id === active);
  const [dialog, setDialog] = useState<'team' | 'members' | 'material' | null>(null);
  const [teamName, setTeamName] = useState('');
  const [allow, setAllow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const run = async (work: () => Promise<void>) => {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      await work();
    } catch (e) {
      const problem = e as { status?: number; data?: unknown };
      const message = validationMessages(problem.data, l).join(' · ');
      const errorDetails =
        problem.data && typeof problem.data === 'object' && 'detail' in problem.data
          ? problem.data.detail
          : undefined;
      const code =
        problem.status === 409
          ? errorDetails === 'attempt_changed'
            ? 'attempt_changed'
            : 'conflict'
          : problem.status === 404 && errorDetails === 'attempt_not_found'
            ? 'attempt_not_found'
            : problem.status === 403
              ? 'denied'
              : problem.status === 503
                ? errorDetails === 'assistant_region_unavailable'
                  ? 'assistantRegionUnavailable'
                  : 'assistantUnavailable'
                : 'failed';
      setError(code === 'failed' && message ? l(code) + ' · ' + message : l(code));
    } finally {
      setBusy(false);
    }
  };

  const update = async (next: Item) => {
    await item.mutate(next, { revalidate: false });
    await board.mutate();
  };
  const open = (what: typeof dialog) => {
    setError('');
    setDialog(what);
  };
  const select = (v: number) => {
    open(null);
    setParams({ workspace: String(v) });
  };
  const alert = error ? (
    <Alert severity="error" onClose={() => setError('')}>
      {error}
    </Alert>
  ) : null;
  const currentQuery = id ? item : board;
  const readError = teams.error || currentQuery.error;
  const forbidden =
    (!!id && !validId) ||
    [teams.error, currentQuery.error].some((e) => [401, 403, 404].includes(e?.status)) ||
    (!!id && !!teams.data && !!item.data && !team);
  const cannotRead =
    forbidden || (!!teams.error && !teams.data) || (!!currentQuery.error && !currentQuery.data);
  const retry = () => {
    if (teams.error) void teams.mutate();
    if (currentQuery.error) void currentQuery.mutate();
  };
  const waiting = !teams.data || (id ? !item.data : !!active && !board.data);
  const allowCreate = !id && !!board.data?.create.length;
  const savedSearch = location.state?.boardSearch;
  const backParams = new URLSearchParams(typeof savedSearch === 'string' ? savedSearch : '');
  if (item.data && teams.data?.teams[0]?.id !== item.data.workspace)
    backParams.set('workspace', String(item.data.workspace));
  const backTo = resources.Judge + (backParams.size ? '?' + backParams.toString() : '');
  const manage = (teams.data?.create || board.data?.manage) && (
    <>
      {board.data?.manage && (
        <Button
          size="small"
          onClick={() => open('members')}
          startIcon={<IconifyIcon icon="mdi:account-multiple-outline" />}
        >
          {l('members')}
        </Button>
      )}
      {teams.data?.create && (
        <Button
          size="small"
          onClick={() => open('team')}
          startIcon={<IconifyIcon icon="mdi:folder-plus-outline" />}
        >
          {l('newTeam')}
        </Button>
      )}
    </>
  );
  return (
    <FramedPage>
      {(!id || !item.data || cannotRead) && (
        <PageHeader
          variant="detail"
          title={l('studio')}
          titleId="judge-studio-title"
          subtitle={!id && teams.data?.teams.length === 1 ? team?.name : undefined}
          actionComponent={
            !id && (allowCreate || (teams.data?.teams.length ?? 0) > 1) ? (
              <Stack direction="row" gap={1.25} alignItems="center" flexWrap="wrap">
                {(teams.data?.teams.length ?? 0) > 1 && (
                  <Box sx={{ minWidth: 160, maxWidth: '100%' }}>
                    <SelectField
                      name="workspace"
                      value={active}
                      options={teams.data!.teams.map((v) => [v.id, v.name])}
                      onChange={(v) => select(Number(v))}
                    />
                  </Box>
                )}
                {allowCreate && (
                  <Button
                    variant="contained"
                    startIcon={<IconifyIcon icon="mdi:plus" />}
                    onClick={() => open('material')}
                  >
                    {l('newMaterial')}
                  </Button>
                )}
              </Stack>
            ) : undefined
          }
        />
      )}
      {!dialog && alert}
      {readError && !cannotRead && (
        <Alert
          severity="warning"
          action={
            <Button size="small" onClick={retry}>
              {l('retry')}
            </Button>
          }
        >
          {l('refreshFailed')}
        </Alert>
      )}
      {cannotRead ? (
        <EmptyState
          compact
          kind="empty"
          title={l(forbidden ? 'denied' : 'loadFailed')}
          action={
            forbidden && id ? (
              <Button href={backTo}>{l('workspace')}</Button>
            ) : (
              <Button onClick={retry}>{l('retry')}</Button>
            )
          }
        />
      ) : waiting ? (
        <StudioSkeleton editor={!!id} />
      ) : id && item.data && username ? (
        <Editor
          key={username + '-' + item.data.id}
          item={item.data}
          user={username}
          allowAi={!!team?.allowAi}
          backTo={backTo}
          showValidation={location.state?.showValidation === true}
          update={update}
          run={run}
          busy={busy}
        />
      ) : team && board.data && username ? (
        <MaterialBoard
          key={username + '-' + team.id}
          board={board.data}
          user={username}
          manage={manage}
        />
      ) : (
        <EmptyState
          kind="writing"
          title={l('noWorkspace')}
          description={l(teams.data?.create ? 'firstTeam' : 'noAccess')}
          action={
            teams.data?.create ? (
              <Button variant="contained" onClick={() => open('team')}>
                {l('newTeam')}
              </Button>
            ) : undefined
          }
        />
      )}
      {dialog === 'material' && allowCreate && board.data && (
        <CreateMaterialDialog
          kinds={board.data.create}
          busy={busy}
          error={alert}
          onClose={() => open(null)}
          onCreate={(kind, title) =>
            run(async () => {
              const row = await create(active, kind, title, initialFields(kind));
              setDialog(null);
              void board.mutate();
              navigate(getResourceById(resources.JudgeItem, row.id), {
                state: { boardSearch: location.search },
              });
            })
          }
        />
      )}
      {dialog === 'team' && teams.data?.create && (
        <Dialog
          open
          onClose={busy ? undefined : () => open(null)}
          fullWidth
          maxWidth="sm"
          aria-labelledby="studio-team-title"
        >
          <Box
            component="form"
            onSubmit={(event) => {
              event.preventDefault();
              if (teamName.trim())
                void run(async () => {
                  const t = await createTeam(teamName.trim(), allow);
                  await teams.mutate();
                  select(t.id);
                  setTeamName('');
                  setAllow(false);
                });
            }}
          >
            <DialogTitle id="studio-team-title">{l('newTeam')}</DialogTitle>
            <DialogContent dividers>
              <Stack gap={2}>
                {alert}
                <Field name="name" value={teamName} onChange={setTeamName} />
                <Toggle name="allowAi" checked={allow} onChange={setAllow} />
              </Stack>
            </DialogContent>
            <DialogActions>
              <Button disabled={busy} onClick={() => open(null)}>
                {l('cancel')}
              </Button>
              <Button type="submit" variant="contained" disabled={busy || !teamName.trim()}>
                {l('create')}
              </Button>
            </DialogActions>
          </Box>
        </Dialog>
      )}
      {dialog === 'members' && team && username && board.data?.manage && (
        <Dialog
          open
          onClose={() => open(null)}
          fullWidth
          maxWidth="sm"
          aria-labelledby="studio-members-title"
        >
          <DialogTitle id="studio-members-title">{l('members')}</DialogTitle>
          <DialogContent dividers>
            {alert}
            <Members
              team={team}
              user={username}
              items={board.data.items}
              run={run}
              refresh={async () => {
                await teams.mutate();
              }}
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => open(null)}>{l('close')}</Button>
          </DialogActions>
        </Dialog>
      )}
    </FramedPage>
  );
}
