import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useLocation, useSearchParams } from 'react-router';
import { Box, Button, ButtonBase, MenuItem, Stack, TextField, Typography } from '@mui/material';
import { getResourceById, resources } from 'app/routes/resources';
import { contentHeadingSx, interactiveContentSx } from 'app/theme/styles/content';
import UserPopover from 'modules/users/ui/shared/components/UserPopover';
import IconifyIcon from 'shared/components/base/IconifyIcon';
import KepIcon from 'shared/components/base/KepIcon';
import DebouncedTextField from 'shared/components/common/DebouncedTextField';
import EmptyState from 'shared/components/common/EmptyState';
import { createCalendarDateFormatter } from 'shared/lib/calendarDateFormat';
import type { Board } from '../../../../domain';
import { useLabels } from './FormParts';

const views = [
  ['all', 'mdi:tray-full'],
  ['myDrafts', 'mdi:pencil-outline'],
  ['review', 'mdi:text-box-search-outline'],
  ['upcoming', 'mdi:calendar-clock-outline'],
  ['approved', 'mdi:check-circle-outline'],
  ['published', 'mdi:earth'],
  ['mine', 'mdi:account-outline'],
] as const;
const tones: Record<string, string> = {
  review: 'var(--kep-logo-sand)',
  approved: 'success.main',
  published: 'primary.main',
};

export function MaterialState({ state }: { state: string }) {
  const l = useLabels();
  return (
    <Stack
      component="span"
      direction="row"
      alignItems="center"
      gap={0.8}
      sx={{ color: tones[state] ?? 'text.secondary', fontWeight: 600, fontSize: '0.8125rem' }}
    >
      <Box
        component="span"
        aria-hidden
        sx={{
          width: 7,
          height: 7,
          border: '1px solid currentColor',
          borderRadius: '50%',
          bgcolor: state === 'draft' ? 'transparent' : 'currentColor',
          flexShrink: 0,
        }}
      />
      {l(state)}
    </Stack>
  );
}

type Props = { board: Board; user: string; manage: ReactNode };
export default function MaterialBoard({ board, user, manage }: Props) {
  const l = useLabels();
  const { i18n } = useTranslation();
  const eventDate = createCalendarDateFormatter(i18n.resolvedLanguage, 'dateTime');
  const location = useLocation();
  const [params, setParams] = useSearchParams();
  const view = views.find(([k]) => k === params.get('view'))?.[0] ?? 'all';
  const search = params.get('q') ?? '';
  const filter = (next: string, term: string) => {
    const update = new URLSearchParams(params);
    if (next === 'all') update.delete('view');
    else update.set('view', next);
    if (term) update.set('q', term);
    else update.delete('q');
    setParams(update, { replace: true, preventScrollReset: true });
  };
  const items = board.items;
  const now = Date.now();
  const isUpcoming = (r: Board['items'][number]) => !!r.starts && Date.parse(r.starts) > now;
  const groups: Record<string, Board['items']> = {
    all: items,
    myDrafts: items.filter((r) => r.author === user && r.state === 'draft'),
    review: items.filter((r) => r.state === 'review'),
    approved: items.filter((r) => r.state === 'approved'),
    published: items.filter((r) => r.state === 'published'),
    mine: items.filter((r) => r.author === user),
    upcoming: items
      .filter(isUpcoming)
      .sort((a, b) => Date.parse(a.starts!) - Date.parse(b.starts!)),
  };
  const query = search.trim().toLocaleLowerCase();
  const visible = groups[view].filter((r) =>
    (r.title + ' ' + r.author).toLocaleLowerCase().includes(query),
  );
  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: 'minmax(0,1fr)', md: '230px minmax(0,1fr)' },
      }}
    >
      <Box
        component="nav"
        aria-label={l('views')}
        sx={{
          minWidth: 0,
          py: { xs: 1.5, md: 3 },
          px: { xs: 'var(--kep-content-inset)', md: 1.5 },
          borderInlineEnd: { md: '1px solid var(--kep-line)' },
          borderBottom: { xs: 1, md: 0 },
          borderColor: 'divider',
          display: { xs: 'flex', md: 'block' },
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: 1,
        }}
      >
        <Typography
          component="h2"
          variant="overline"
          color="text.secondary"
          sx={{ display: { xs: 'none', md: 'block' }, px: 1.5, mb: 1 }}
        >
          {l('views')}
        </Typography>
        <Stack sx={{ display: { xs: 'none', md: 'flex' } }}>
          {views.map(([key, icon]) => (
            <ButtonBase
              key={key}
              aria-current={key === view ? 'true' : undefined}
              onClick={() => filter(key, search)}
              sx={{
                ...interactiveContentSx,
                width: '100%',
                justifyContent: 'flex-start',
                color: key === view ? 'primary.main' : 'text.secondary',
                px: 1.5,
                py: 1.1,
                gap: 1.2,
                textAlign: 'start',
                bgcolor: key === view ? 'action.selected' : 'transparent',
                borderInlineStart: '2px solid',
                borderColor: key === view ? 'primary.main' : 'transparent',
              }}
            >
              <IconifyIcon icon={icon} sx={{ fontSize: 18, flexShrink: 0 }} />
              <Typography variant="body2" fontWeight={key === view ? 600 : 400}>
                {l(key)}
              </Typography>
              <Typography variant="caption" sx={{ ml: 'auto', fontVariantNumeric: 'tabular-nums' }}>
                {groups[key].length}
              </Typography>
            </ButtonBase>
          ))}
        </Stack>
        <TextField
          select
          id="judge-board-view"
          label={l('views')}
          value={view}
          size="small"
          onChange={(e) => filter(e.target.value, search)}
          sx={{ display: { xs: 'flex', md: 'none' }, flex: '1 1 148px' }}
        >
          {views.map(([key]) => (
            <MenuItem key={key} value={key}>
              {l(key)} ({groups[key].length})
            </MenuItem>
          ))}
        </TextField>
        {manage && (
          <Stack
            direction={{ xs: 'row', md: 'column' }}
            flexWrap="wrap"
            gap={0.5}
            sx={{
              mt: { md: 2 },
              pt: { md: 1.5 },
              borderTop: { md: '1px solid var(--kep-line)' },
              alignItems: 'flex-start',
              '& .MuiButton-root': { color: 'text.secondary', justifyContent: 'flex-start' },
            }}
          >
            {manage}
          </Stack>
        )}
      </Box>
      <Box component="section" aria-labelledby="studio-materials" minWidth={0}>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          alignItems={{ xs: 'stretch', sm: 'center' }}
          justifyContent="space-between"
          gap={1.5}
          sx={{
            px: 'var(--kep-content-inset)',
            py: { xs: 2, md: 2.5 },
            borderBottom: 1,
            borderColor: 'divider',
          }}
        >
          <Stack direction="row" alignItems="baseline" gap={1}>
            <Typography id="studio-materials" component="h2" sx={contentHeadingSx}>
              {l(view === 'all' ? 'materials' : view)}
            </Typography>
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ fontVariantNumeric: 'tabular-nums' }}
            >
              {visible.length}
            </Typography>
          </Stack>
          <DebouncedTextField
            placeholder={l('search')}
            value={search}
            onValueChange={(value) => filter(view, value)}
            sx={{ width: { xs: '100%', sm: 'min(54%, 22rem)' } }}
          />
        </Stack>
        {visible.length ? (
          <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0 }}>
            {visible.map((row) => (
              <Box
                component="li"
                key={row.id}
                sx={{
                  borderBottom: '1px solid var(--kep-line)',
                  '&:last-child': { borderBottom: 0 },
                }}
              >
                <Box
                  component={Link}
                  to={getResourceById(resources.JudgeItem, row.id)}
                  state={{
                    boardSearch: location.search,
                    showValidation: row.kind === 'problem' && row.next === 'validationResult',
                  }}
                  sx={{
                    ...interactiveContentSx,
                    display: 'grid',
                    gridTemplateColumns: {
                      xs: '30px minmax(0,1fr) auto',
                      sm: '42px minmax(0,1fr) auto 14px',
                    },
                    gap: { xs: 1, sm: 1.75 },
                    alignItems: 'center',
                    px: 'var(--kep-content-inset)',
                    py: { xs: 1.5, sm: 1.8 },
                    textDecoration: 'none',
                    color: 'text.primary',
                    '&:hover .studio-title, &:focus-visible .studio-title': {
                      color: 'primary.main',
                    },
                    '&:focus-visible': {
                      outline: '2px solid var(--kep-logo-ice)',
                      outlineOffset: '-2px',
                    },
                  }}
                >
                  <Box
                    sx={{
                      display: 'grid',
                      placeItems: 'center',
                      width: { xs: 30, sm: 42 },
                      aspectRatio: '1',
                      border: 1,
                      borderColor: 'divider',
                      color: 'primary.main',
                    }}
                  >
                    <KepIcon name={row.kind} sx={{ fontSize: { xs: 17, sm: 21 } }} />
                  </Box>
                  <Box minWidth={0}>
                    <Typography
                      component="span"
                      className="studio-title"
                      sx={{
                        display: 'block',
                        fontWeight: 600,
                        lineHeight: 1.35,
                        overflowWrap: 'anywhere',
                      }}
                    >
                      {row.title}
                    </Typography>
                    <Typography
                      component="span"
                      variant="caption"
                      color="text.secondary"
                      sx={{ display: 'block', overflowWrap: 'anywhere' }}
                    >
                      {l(row.kind)} ·{' '}
                      <UserPopover username={row.author} sx={{ display: 'inline' }} /> · v
                      {row.version}
                      {row.starts && Number.isFinite(Date.parse(row.starts)) && (
                        <>
                          {' · '}
                          <time dateTime={row.starts}>
                            {eventDate.format(new Date(row.starts))}
                          </time>
                        </>
                      )}
                    </Typography>
                  </Box>
                  <Stack
                    alignItems="flex-end"
                    gap={0.25}
                    maxWidth={{ xs: 95, sm: 'none' }}
                    textAlign="end"
                  >
                    <MaterialState state={row.state} />
                    {row.next && (
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{
                          display: {
                            xs: row.next === 'reviseDraft' ? 'block' : 'none',
                            sm: 'block',
                          },
                        }}
                      >
                        {l(row.next)}
                      </Typography>
                    )}
                  </Stack>
                  <IconifyIcon
                    icon="mdi:chevron-right"
                    sx={{
                      display: { xs: 'none', sm: 'block' },
                      fontSize: 16,
                      color: 'text.secondary',
                    }}
                  />
                </Box>
              </Box>
            ))}
          </Box>
        ) : (
          <EmptyState
            compact
            kind={items.length ? 'search' : 'writing'}
            title={l(items.length ? 'empty' : 'noMaterials')}
            action={
              items.length && (search || view !== 'all') ? (
                <Button onClick={() => filter('all', '')}>{l('clearFilters')}</Button>
              ) : undefined
            }
          />
        )}
      </Box>
    </Box>
  );
}
