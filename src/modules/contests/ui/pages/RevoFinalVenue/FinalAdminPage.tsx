import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Box,
  Chip,
  CircularProgress,
  IconButton,
  Stack,
  SvgIcon,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
} from '@mui/material';
import { useAuth } from 'app/providers/AuthProvider';
import { finalTicket, useFinalAdminPage } from 'modules/contests/application/finalVenue';
import type { FinalSeat } from 'modules/contests/domain/entities/final-seat';
import ContestPageHeader from 'modules/contests/ui/shared/components/ContestPageHeader';
import ContestPageLayout from 'modules/contests/ui/shared/components/ContestPageLayout';
import ContestantView from 'modules/contests/ui/shared/components/ContestantView';
import Page403 from 'modules/errors/ui/pages/Page403/Page403';
import SettingsIcon from 'shared/components/icons/SettingsIcon';
import { toast } from 'sonner';
import FinalSeatDialog from './FinalSeatDialog';

export default function FinalAdminPage() {
  const { currentUser, isAuthLoading } = useAuth();
  if (isAuthLoading) return <CircularProgress />;
  if (!currentUser?.isSuperuser) return <Page403 />;
  return <FinalRoster />;
}

const attendanceColors = { unknown: 'default', present: 'success', absent: 'warning' } as const;
const attendanceOrder = { present: 0, unknown: 1, absent: 2 } as const;

function compareFinalists(a: FinalSeat, b: FinalSeat) {
  if (a.seat === null && b.seat === null) {
    return attendanceOrder[a.attendance] - attendanceOrder[b.attendance];
  }
  return (a.seat ?? Infinity) - (b.seat ?? Infinity);
}

function FinalRoster() {
  const { t } = useTranslation();
  const { contest, roster } = useFinalAdminPage();
  const [selected, setSelected] = useState<FinalSeat | null>(null);
  const people = useMemo(() => [...(roster.data ?? [])].sort(compareFinalists), [roster.data]);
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
      {roster.isLoading ? (
        <Box sx={{ p: 3 }}>
          <CircularProgress size={24} />
        </Box>
      ) : (
        <TableContainer>
          <Table
            size="small"
            aria-label={t('contests.venue.finalists')}
            sx={{
              '& .MuiTableCell-root': { borderColor: 'divider' },
              '& td': { py: 0.75 },
              '& th': { whiteSpace: 'nowrap' },
            }}
          >
            <TableHead>
              <TableRow>
                <TableCell sx={{ width: 64, pl: { xs: 1.5, sm: 3 } }}>#</TableCell>
                <TableCell>{t('contests.standings.contestant')}</TableCell>
                <TableCell>{t('contests.venue.attendance')}</TableCell>
                <TableCell align="center">{t('contests.venue.signedIn')}</TableCell>
                <TableCell align="right">{t('contests.venue.actions')}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {people.map((row) => (
                <TableRow key={row.id} hover>
                  <TableCell sx={{ pl: { xs: 1.5, sm: 3 }, fontVariantNumeric: 'tabular-nums' }}>
                    {row.seat ?? '—'}
                  </TableCell>
                  <TableCell>
                    <ContestantView
                      contestant={{
                        username: row.accountUsername ?? (row.linked === false ? '' : row.username),
                        userFullName: row.name,
                        country: row.country ?? undefined,
                        ratingTitle: row.ratingTitle ?? undefined,
                      }}
                      showCountry
                      showFullName
                      imgSize={28}
                    />
                  </TableCell>
                  <TableCell>
                    <Chip
                      size="small"
                      variant="outlined"
                      color={attendanceColors[row.attendance]}
                      label={t('contests.venue.' + row.attendance)}
                    />
                  </TableCell>
                  <TableCell align="center">
                    {row.status === 'claimed' ? (
                      <Box
                        component="span"
                        sx={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 0.5,
                          color: 'success.main',
                          fontWeight: 600,
                        }}
                      >
                        <SvgIcon sx={{ fontSize: 18 }}>
                          <path
                            d="m5 12 4 4L19 6"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </SvgIcon>
                        {t('contests.venue.signedInYes')}
                      </Box>
                    ) : (
                      <Box component="span" sx={{ color: 'text.secondary' }}>
                        {t('contests.venue.signedInNo')}
                      </Box>
                    )}
                  </TableCell>
                  <TableCell align="right">
                    <Stack direction="row" justifyContent="flex-end" spacing={0.5}>
                      <Tooltip
                        title={t(
                          row.seat === null ? 'contests.venue.numberFirst' : 'contests.venue.print',
                        )}
                      >
                        <span>
                          <IconButton
                            component={row.seat === null ? 'button' : 'a'}
                            disabled={row.seat === null}
                            size="small"
                            aria-label={t('contests.venue.print') + ' · ' + row.name}
                            href={row.seat === null ? undefined : finalTicket(row)}
                            target="_blank"
                            rel="noopener"
                          >
                            <SvgIcon fontSize="small" viewBox="0 0 24 24">
                              <g
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.7"
                                strokeLinejoin="round"
                                strokeLinecap="round"
                              >
                                <path d="M7 8V3h10v5M7 17H4a1 1 0 0 1-1-1v-5a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v5a1 1 0 0 1-1 1h-3" />
                                <path d="M7 14h10v7H7zM17.5 11h.5" />
                              </g>
                            </SvgIcon>
                          </IconButton>
                        </span>
                      </Tooltip>
                      <Tooltip title={t('contests.venue.manage')}>
                        <IconButton
                          size="small"
                          aria-label={t('contests.venue.manage') + ' · ' + row.name}
                          onClick={() => {
                            setSelected(row);
                          }}
                        >
                          <SettingsIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Stack>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
      {selected && (
        <FinalSeatDialog
          selected={selected}
          people={people}
          onClose={() => setSelected(null)}
          onSaved={async () => {
            setSelected(null);
            toast.success(t('contests.venue.saved'));
            await roster.mutate();
          }}
        />
      )}
    </ContestPageLayout>
  );
}
