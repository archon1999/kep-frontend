import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from 'react-router';
import {
  Alert,
  Box,
  Button,
  Chip,
  Container,
  Paper,
  Skeleton,
  Stack,
  Tab,
  Tabs,
  TextField,
  Typography,
} from '@mui/material';
import { useAuth } from 'app/providers/AuthProvider';
import { getResourceById, resources } from 'app/routes/resources';
import IconifyIcon from 'shared/components/base/IconifyIcon';
import PatternArtwork from 'shared/components/common/PatternArtwork';
import { createCalendarDateFormatter } from 'shared/lib/calendarDateFormat';
import { create, team as createTeam, useBoard, useItem, useTeams } from '../../../application';
import type { Item, Kind } from '../../../domain';
import { initialFields } from '../../../domain/utils/defaults';
import Editor, { issues } from './components/Editor';
import { Field, Section, SelectField, Toggle, useLabels } from './components/FormParts';
import Members from './components/Members';

const icons: Record<Kind, string> = {
  problem: 'mdi:code-braces',
  question: 'mdi:comment-question-outline',
  contest: 'mdi:trophy-outline',
  arena: 'mdi:sword-cross',
};
export default function JudgePage() {
  const l = useLabels();
  const navigate = useNavigate();
  const { i18n } = useTranslation();
  const { id } = useParams();
  const { currentUser } = useAuth();
  const username = currentUser?.username;
  const teams = useTeams(username);
  const item = useItem(username, Number(id) || 0);
  const [chosen, setChosen] = useState(0);
  const active = item.data?.workspace ?? (chosen || teams.data?.teams[0]?.id || 0);
  const board = useBoard(username, active);
  const team = teams.data?.teams.find((v) => v.id === active);
  const [showTeam, setShowTeam] = useState(false);
  const [teamName, setTeamName] = useState('');
  const [allow, setAllow] = useState(false);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [kind, setKind] = useState<Kind | null>(null);
  const [title, setTitle] = useState('');
  const [members, setMembers] = useState(false);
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
      const message = issues(problem.data)
        .map((v) =>
          v
            .replace(/^detail · /, '')
            .split(' · ')
            .map((part) => {
              const translated = l(part);
              return translated === 'judge.' + part ? part : translated;
            })
            .join(' · '),
        )
        .join(' · ');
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
  const go = (r: Item | { id: number }) => navigate(getResourceById(resources.JudgeItem, r.id));
  const select = (v: number) => {
    setChosen(v);
    setMembers(false);
    setKind(null);
    setFilter('all');
    setError('');
    navigate(resources.Judge);
  };
  const update = async (next: Item) => {
    await item.mutate(next, { revalidate: false });
    await board.mutate();
  };
  const rows = (board.data?.items ?? []).filter((row) => {
    if (!(row.title + ' ' + row.author).toLowerCase().includes(search.toLowerCase())) return false;
    if (filter === 'myDrafts') return row.state === 'draft' && row.author === username;
    if (filter === 'mine') return row.author === username;
    if (filter === 'upcoming') return !!row.starts && Date.parse(row.starts) > Date.now();
    return filter === 'all' || row.state === filter;
  });
  if (filter === 'upcoming') rows.sort((a, b) => Date.parse(a.starts!) - Date.parse(b.starts!));
  const eventDate = createCalendarDateFormatter(i18n.resolvedLanguage, 'dateTime');
  return (
    <Container maxWidth="xl" sx={{ py: { xs: 2, md: 4 } }}>
      <Stack gap={2.5}>
        <Paper
          variant="outlined"
          sx={{
            p: { xs: 2.5, md: 4 },
            position: 'relative',
            overflow: 'hidden',
            borderTop: 3,
            borderTopColor: 'primary.main',
            backgroundImage: 'linear-gradient(110deg, transparent 45%, rgba(84,164,177,.13))',
          }}
        >
          <PatternArtwork
            kind="writing"
            sx={{
              position: 'absolute',
              right: '4%',
              top: '-15%',
              height: '135%',
              width: { xs: 110, md: 220 },
              opacity: 0.25,
              pointerEvents: 'none',
            }}
          />
          <Typography variant="h2" component="h1" sx={{ position: 'relative' }}>
            {l('studio')}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1, maxWidth: '70%' }}>
            {team?.name ?? l('workspace')}
          </Typography>
        </Paper>
        {error && (
          <Alert severity="error" onClose={() => setError('')}>
            {error}
          </Alert>
        )}
        {teams.error || item.error || board.error ? (
          <Alert severity="error">
            {l('denied')}{' '}
            <Button onClick={() => navigate(resources.Judge)}>{l('workspace')}</Button>
          </Alert>
        ) : !teams.data || (id && !item.data) ? (
          <Stack spacing={1}>
            {[90, 50, 120].map((h) => (
              <Skeleton variant="rectangular" height={h} key={h} />
            ))}
          </Stack>
        ) : id && item.data && username ? (
          <>
            <Button
              sx={{ alignSelf: 'start' }}
              onClick={() => {
                setChosen(active);
                navigate(resources.Judge);
              }}
            >
              ← {l('workspace')}
            </Button>
            <Editor
              key={username + '-' + item.data.id}
              item={item.data}
              user={username}
              allowAi={!!team?.allowAi}
              update={update}
              run={run}
              busy={busy}
            />
          </>
        ) : (
          <>
            <Stack direction={{ xs: 'column', sm: 'row' }} alignItems={{ sm: 'center' }} gap={1.5}>
              {!!teams.data.teams.length && (
                <Box minWidth={210}>
                  <SelectField
                    name="workspace"
                    value={active}
                    options={teams.data.teams.map((v) => [v.id, v.name])}
                    onChange={(v) => select(Number(v))}
                  />
                </Box>
              )}
              {teams.data.create && (
                <Button onClick={() => setShowTeam(!showTeam)}>{l('newTeam')}</Button>
              )}
              {board.data?.manage && (
                <Button onClick={() => setMembers(!members)}>{l('members')}</Button>
              )}
            </Stack>
            {showTeam && (
              <Section title={l('newTeam')}>
                <Field name="name" value={teamName} onChange={setTeamName} />
                <Toggle name="allowAi" checked={allow} onChange={setAllow} />
                <Button
                  disabled={busy || !teamName.trim()}
                  variant="contained"
                  onClick={() =>
                    run(async () => {
                      const t = await createTeam(teamName.trim(), allow);
                      await teams.mutate();
                      select(t.id);
                      setShowTeam(false);
                      setTeamName('');
                    })
                  }
                >
                  {l('create')}
                </Button>
              </Section>
            )}
            {members && team && board.data?.manage && username && (
              <Members
                team={team}
                user={username}
                items={board.data.items}
                run={run}
                refresh={async () => {
                  await teams.mutate();
                }}
              />
            )}
            {!team ? (
              <Alert severity="info">{l(teams.data.create ? 'firstTeam' : 'noAccess')}</Alert>
            ) : !board.data ? (
              <Skeleton variant="rectangular" height={200} />
            ) : (
              <>
                <Box
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4,minmax(0,1fr))' },
                    gap: 1,
                  }}
                >
                  {board.data.create.map((k) => (
                    <Button
                      key={k}
                      variant="outlined"
                      sx={{ justifyContent: 'flex-start', p: 2, gap: 1 }}
                      onClick={() => {
                        setKind(k);
                        setTitle('');
                      }}
                    >
                      <IconifyIcon icon={icons[k]} />
                      {l('new' + k)}
                    </Button>
                  ))}
                </Box>
                {kind && (
                  <Section title={l('new' + kind)}>
                    <Field name="title" value={title} onChange={setTitle} />
                    <Stack direction="row" gap={1}>
                      <Button
                        variant="contained"
                        disabled={busy || !title.trim()}
                        onClick={() =>
                          run(async () => {
                            const row = await create(
                              active,
                              kind,
                              title.trim(),
                              initialFields(kind),
                            );
                            await board.mutate();
                            setKind(null);
                            go(row);
                          })
                        }
                      >
                        {l('create')}
                      </Button>
                      <Button onClick={() => setKind(null)}>{l('cancel')}</Button>
                    </Stack>
                  </Section>
                )}
                <Section title={l('materials')}>
                  <Tabs value={filter} variant="scrollable" onChange={(_, v) => setFilter(v)}>
                    {['all', 'myDrafts', 'review', 'upcoming', 'approved', 'published', 'mine'].map(
                      (v) => (
                        <Tab key={v} value={v} label={l(v)} />
                      ),
                    )}
                  </Tabs>
                  <TextField
                    size="small"
                    type="search"
                    label={l('search')}
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                  {!rows.length && <Typography color="text.secondary">{l('empty')}</Typography>}
                  {rows.map((row) => (
                    <Button
                      variant="text"
                      key={row.id}
                      onClick={() => go(row)}
                      sx={{
                        width: '100%',
                        justifyContent: 'space-between',
                        textAlign: 'left',
                        gap: 1,
                        borderBottom: 1,
                        borderColor: 'divider',
                        py: 1.5,
                      }}
                    >
                      <Stack direction="row" alignItems="center" gap={1.5}>
                        <IconifyIcon icon={icons[row.kind]} />
                        <Box>
                          <Typography variant="subtitle1">{row.title}</Typography>
                          <Typography variant="caption" color="text.secondary">
                            {row.author} · v{row.version}
                            {row.starts &&
                              Number.isFinite(Date.parse(row.starts)) &&
                              ' · ' + eventDate.format(new Date(row.starts))}
                          </Typography>
                        </Box>
                      </Stack>
                      <Stack alignItems="flex-end" gap={0.5}>
                        <Chip size="small" label={l(row.state)} />
                        {row.next && (
                          <Typography variant="caption" color="text.secondary">
                            {l(row.next)}
                          </Typography>
                        )}
                      </Stack>
                    </Button>
                  ))}
                </Section>
              </>
            )}
          </>
        )}
      </Stack>
    </Container>
  );
}
