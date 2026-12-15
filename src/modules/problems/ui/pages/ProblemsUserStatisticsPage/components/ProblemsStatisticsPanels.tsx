import { type ReactNode, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link as RouterLink } from 'react-router-dom';
import {
  Box,
  IconButton,
  Link,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { resources } from 'app/routes/resources';
import type {
  ProblemsStatisticsTagStat,
  ProblemsUserStatistics,
} from 'modules/problems/domain/entities/problem.entity';
import IconifyIcon from 'shared/components/base/IconifyIcon';
import AttemptLanguage from 'shared/components/problems/AttemptLanguage';
import StatisticsSection from 'shared/components/statistics/StatisticsSection';
import { formatInteger } from 'shared/lib/numberFormat';
import { EmptyPanel } from './PanelContent';

type Row = { name: string; count: number; to?: string; icon?: ReactNode };
const pageSize = 6;
const inTopic = (tag: ProblemsStatisticsTagStat, topic: number) =>
  tag.categoryId === topic || tag.categoryIds?.includes(topic);

function RankedRows({ rows, empty }: { rows: Row[]; empty?: string }) {
  const { t, i18n } = useTranslation();
  const [page, setPage] = useState(0);
  if (!rows.length) return <EmptyPanel message={empty} />;
  const sorted = [...rows].sort(
    (a, b) => b.count - a.count || a.name.localeCompare(b.name, i18n.language),
  );
  const start = Math.min(page, Math.ceil(rows.length / pageSize) - 1) * pageSize;
  const top = sorted[0].count;
  return (
    <>
      <Box sx={{ display: 'grid', gap: 1.5 }}>
        {sorted.slice(start, start + pageSize).map((row, index) => {
          const content = (
            <>
              <Stack direction="row" alignItems="center" gap={1} mb={0.75}>
                {row.icon && (
                  <Box aria-hidden sx={{ display: 'flex' }}>
                    {row.icon}
                  </Box>
                )}
                <Box sx={{ overflowWrap: 'anywhere', fontWeight: 550, fontSize: 14 }}>
                  {row.name}
                </Box>
                <Typography
                  variant="subtitle2"
                  ml="auto"
                  sx={{ fontVariantNumeric: 'tabular-nums' }}
                >
                  {formatInteger(row.count, i18n.language)}
                </Typography>
                {row.to && <IconifyIcon icon="mdi:chevron-right" color="text.secondary" />}
              </Stack>
              <Box sx={{ height: 5, bgcolor: 'action.selected', borderRadius: 1 }}>
                <Box
                  sx={{
                    height: 1,
                    bgcolor: row.icon ? 'primary.main' : 'success.main',
                    borderRadius: 1,
                    width: top ? (100 * row.count) / top + '%' : 0,
                    minWidth: row.count ? 2 : 0,
                  }}
                />
              </Box>
            </>
          );
          return row.to ? (
            <Link
              component={RouterLink}
              to={row.to}
              key={row.to}
              underline="none"
              color="text.primary"
              sx={{ '&:hover,&:focus-visible': { color: 'primary.main' } }}
            >
              {content}
            </Link>
          ) : (
            <Box key={index}>{content}</Box>
          );
        })}
      </Box>
      {rows.length > pageSize && (
        <Stack direction="row" justifyContent="flex-end" gap={1} alignItems="center" mt={1.5}>
          <Typography aria-live="polite" variant="caption" color="text.secondary">
            {start + 1}–{Math.min(start + pageSize, rows.length)} / {rows.length}
          </Typography>
          <IconButton
            size="small"
            disabled={!start}
            aria-label={t('problems.statisticsPage.profile.prev')}
            onClick={() => setPage(page - 1)}
          >
            <IconifyIcon icon="mdi:chevron-left" />
          </IconButton>
          <IconButton
            size="small"
            disabled={start + pageSize >= rows.length}
            aria-label={t('problems.statisticsPage.profile.next')}
            onClick={() => setPage(page + 1)}
          >
            <IconifyIcon icon="mdi:chevron-right" />
          </IconButton>
        </Stack>
      )}
    </>
  );
}

export function Languages({ statistics }: { statistics: ProblemsUserStatistics }) {
  const { t } = useTranslation();
  return (
    <StatisticsSection title={t('problems.statisticsPage.profile.languages')}>
      <RankedRows
        rows={statistics.byLang.map(({ lang, langFull, solved }) => ({
          name: langFull || lang,
          count: solved,
          to: resources.Problems + '?lang=' + encodeURIComponent(lang),
          icon: <AttemptLanguage lang={lang} langFull={langFull} size={22} />,
        }))}
      />
    </StatisticsSection>
  );
}

export function Tags({ statistics }: { statistics: ProblemsUserStatistics }) {
  const { t } = useTranslation();
  const [search, setSearch] = useState('');
  const [topic, setTopic] = useState(0);
  const query = search.trim().toLowerCase();
  const topics = statistics.byTopic.filter((item) =>
    statistics.byTag.some((tag) => inTopic(tag, item.id)),
  );
  const rows = statistics.byTag.filter(
    (tag) => (!topic || inTopic(tag, topic)) && tag.name.toLowerCase().includes(query),
  );
  const title = t('problems.statisticsPage.profile.topics');
  const placeholder = t('problems.statisticsPage.profile.search');
  return (
    <StatisticsSection title={t('problems.statisticsPage.profile.byCategoryAndTags')}>
      {statistics.byTag.length > 0 && (
        <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
          <TextField
            placeholder={placeholder}
            type="search"
            size="small"
            value={search}
            slotProps={{ htmlInput: { 'aria-label': placeholder } }}
            onChange={(event) => setSearch(event.target.value)}
            sx={{ minWidth: 0, flex: 1 }}
          />
          {topics.length > 0 && (
            <Select
              size="small"
              value={topic}
              onChange={(event) => setTopic(Number(event.target.value))}
              inputProps={{ 'aria-label': title }}
              sx={{ minWidth: 0, flex: { xs: 1.25, sm: 1 } }}
            >
              <MenuItem value={0}>{t('problems.statisticsPage.profile.all')}</MenuItem>
              {topics.map((item) => (
                <MenuItem key={item.id} value={item.id}>
                  {item.topic} · {item.solved}
                </MenuItem>
              ))}
            </Select>
          )}
        </Box>
      )}
      <RankedRows
        key={topic + '-' + query}
        rows={rows.map((tag) => ({
          name: tag.name,
          count: tag.value,
          to: tag.id ? resources.Problems + '?tags=' + tag.id : undefined,
        }))}
        empty={statistics.byTag.length ? t('problems.statisticsPage.profile.notFound') : undefined}
      />
    </StatisticsSection>
  );
}
