import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Alert,
  Button,
  Chip,
  CircularProgress,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { DataGrid, type GridColDef } from '@mui/x-data-grid';
import { useAuth } from 'app/providers/AuthProvider';
import { finalTicket, useFinalAdminPage } from 'modules/contests/application/finalVenue';
import type { FinalSeat } from 'modules/contests/domain/entities/final-seat';
import ContestPageHeader from 'modules/contests/ui/shared/components/ContestPageHeader';
import ContestPageLayout from 'modules/contests/ui/shared/components/ContestPageLayout';
import Page403 from 'modules/errors/ui/pages/Page403/Page403';
import SearchTextField from 'shared/components/common/SearchTextField';
import FinalSeatDialog from './FinalSeatDialog';

export default function FinalAdminPage() {
  const { currentUser, isAuthLoading } = useAuth();
  if (isAuthLoading) return <CircularProgress />;
  if (!currentUser?.isSuperuser) return <Page403 />;
  return <FinalRoster />;
}

const mark = { unknown: 'default', present: 'success', absent: 'warning' } as const;

function FinalRoster() {
  const { t } = useTranslation();
  const { contest, roster } = useFinalAdminPage();
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('');
  const [selected, setSelected] = useState<FinalSeat | null>(null);
  const [saved, setSaved] = useState(false);
  const rows = useMemo(() => {
    const term = query.trim().toLocaleLowerCase();
    return (roster.data ?? []).filter(
      (row) =>
        (!status || status === row.attendance) &&
        (!term || [row.seat, row.name, row.username].join(' ').toLocaleLowerCase().includes(term)),
    );
  }, [query, status, roster.data]);
  const columns = useMemo<GridColDef<FinalSeat>[]>(
    () => [
      {
        field: 'seat',
        headerName: '#',
        type: 'number',
        align: 'left',
        headerAlign: 'left',
        width: 76,
      },
      {
        field: 'name',
        headerName: t('contests.venue.finalist'),
        flex: 1,
        minWidth: 180,
        renderCell: ({ row }) => (
          <Stack sx={{ justifyContent: 'center', height: '100%', minWidth: 0 }}>
            <Typography variant="subtitle2" noWrap>
              {row.name}
            </Typography>
            <Typography variant="caption" color="text.secondary" noWrap>
              {row.username}
            </Typography>
          </Stack>
        ),
      },
      {
        field: 'attendance',
        headerName: t('contests.venue.attendance'),
        minWidth: 145,
        flex: 0.4,
        renderCell: ({ row }) => (
          <Chip
            size="small"
            variant="outlined"
            color={mark[row.attendance]}
            label={t('contests.venue.' + row.attendance)}
          />
        ),
      },
      {
        field: 'actions',
        headerName: t('contests.venue.actions'),
        minWidth: 220,
        flex: 0.7,
        sortable: false,
        renderCell: ({ row }) => (
          <Stack direction="row" alignItems="center" spacing={1} sx={{ height: '100%' }}>
            <Button
              size="small"
              variant="outlined"
              component="a"
              href={finalTicket(row)}
              target="_blank"
              rel="noopener"
            >
              {t('contests.venue.print')}
            </Button>
            <Button
              size="small"
              onClick={() => {
                setSaved(false);
                setSelected(row);
              }}
            >
              {t('contests.venue.manage')}
            </Button>
          </Stack>
        ),
      },
    ],
    [t],
  );
  return (
    <ContestPageLayout
      flush
      error={contest.error || roster.error}
      header={
        <ContestPageHeader
          title={contest.data?.title ?? 'REVO CUP 2026'}
          contest={contest.data}
          contestId={507}
          isLoading={contest.isLoading}
        />
      }
    >
      <Stack
        sx={{ px: 'var(--kep-content-inset)', py: 2, borderBottom: 1, borderColor: 'divider' }}
        spacing={1.5}
      >
        <Typography variant="h5">
          {t('contests.venue.finalists')}{' '}
          <Typography component="span" variant="inherit" color="text.secondary">
            {roster.data?.length ?? ''}
          </Typography>
        </Typography>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
          <SearchTextField
            value={query}
            label={t('contests.venue.search')}
            onChange={(e) => setQuery(e.target.value)}
            onClear={() => setQuery('')}
            sx={{ minWidth: { sm: 300 } }}
          />
          <TextField
            select
            size="small"
            value={status}
            label={t('contests.venue.attendance')}
            onChange={(e) => setStatus(e.target.value)}
            sx={{ minWidth: 165 }}
            SelectProps={{ displayEmpty: true }}
            slotProps={{ inputLabel: { shrink: true } }}
          >
            {['', 'unknown', 'present', 'absent'].map((s) => (
              <MenuItem key={s} value={s}>
                {t('contests.venue.' + (s || 'all'))}
              </MenuItem>
            ))}
          </TextField>
        </Stack>
        {saved && (
          <Alert severity="success" onClose={() => setSaved(false)}>
            {t('contests.venue.saved')}
          </Alert>
        )}
      </Stack>
      <DataGrid
        className="kep-data-grid-section"
        rows={rows}
        columns={columns}
        loading={roster.isLoading}
        autoHeight
        disableColumnMenu
        disableRowSelectionOnClick
        pageSizeOptions={[20, 50, 100]}
        initialState={{ pagination: { paginationModel: { pageSize: 20, page: 0 } } }}
      />
      {selected && (
        <FinalSeatDialog
          selected={selected}
          people={roster.data ?? []}
          onClose={() => setSelected(null)}
          onSaved={async () => {
            setSelected(null);
            setSaved(true);
            await roster.mutate();
          }}
        />
      )}
    </ContestPageLayout>
  );
}
