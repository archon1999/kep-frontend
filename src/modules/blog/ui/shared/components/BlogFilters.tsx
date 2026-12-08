import { ChangeEvent, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Box, Button, MenuItem, Stack, Tab, Tabs, TextField, Typography } from '@mui/material';
import type { BlogFilterState } from 'modules/blog/domain/entities/blog-filter.types';
import { BlogTopic } from 'modules/blog/domain/entities/blog.entity';
import KepIcon from 'shared/components/base/KepIcon';
import DebouncedTextField from 'shared/components/common/DebouncedTextField';
import FilterButton from 'shared/components/common/FilterButton';
import FilterPopover from 'shared/components/common/FilterPopover';

export type { BlogFilterState } from 'modules/blog/domain/entities/blog-filter.types';

interface BlogFiltersProps {
  filters: BlogFilterState;
  authors: string[];
  topics: BlogTopic[];
  onChange: (filters: BlogFilterState) => void;
  hasActiveFilters?: boolean;
  onReset?: () => void;
  totalPosts?: number;
}

const BlogFilters = ({
  filters,
  authors,
  topics,
  onChange,
  hasActiveFilters = false,
  onReset,
  totalPosts,
}: BlogFiltersProps) => {
  const { t } = useTranslation();
  const [filtersAnchorEl, setFiltersAnchorEl] = useState<null | HTMLElement>(null);
  const filtersOpen = Boolean(filtersAnchorEl);

  const advancedFiltersCount = [filters.author, filters.orderBy].filter(Boolean).length;
  const handleFiltersClose = () => setFiltersAnchorEl(null);

  const handleSelectChange =
    (field: 'author' | 'orderBy') => (event: ChangeEvent<HTMLInputElement>) =>
      onChange({ ...filters, [field]: event.target.value ?? '' });

  return (
    <Box>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 1fr) auto' },
          alignItems: 'center',
          columnGap: 3,
          px: 'var(--kep-content-inset)',
          borderBottom: 1,
          borderColor: 'divider',
        }}
      >
        <Tabs
          aria-label={t('blog.topics.title')}
          value={
            filters.topic && !topics.some((topic) => String(topic.id) === filters.topic)
              ? false
              : filters.topic
          }
          onChange={(_, topic: string) => onChange({ ...filters, topic })}
          variant="scrollable"
          scrollButtons="auto"
          allowScrollButtonsMobile
          sx={{
            minHeight: 0,
            '& .MuiTabs-scrollButtons': { width: 30 },
            '& .MuiTabs-scrollButtons.Mui-disabled': { width: 0 },
            '& .MuiTabs-list': { gap: { xs: 2.5, lg: 3 } },
            '& .MuiTab-root': {
              minHeight: { xs: 48, md: 72 },
              minWidth: 'auto',
              p: 0,
              fontSize: '0.875rem',
              whiteSpace: 'nowrap',
              textTransform: 'none',
            },
          }}
        >
          <Tab
            value=""
            label={
              <Stack component="span" direction="row" alignItems="center" gap={1}>
                {t('blog.topics.all')}
                {!hasActiveFilters && totalPosts !== undefined && (
                  <Box
                    component="span"
                    sx={{
                      fontSize: 12,
                      fontVariantNumeric: 'tabular-nums',
                      color: 'text.secondary',
                    }}
                  >
                    {totalPosts}
                  </Box>
                )}
              </Stack>
            }
          />
          {topics.map((topic) => (
            <Tab key={topic.id} value={String(topic.id)} label={topic.title} />
          ))}
        </Tabs>
        <Stack
          direction="row"
          alignItems="center"
          gap={1.5}
          sx={{ gridRow: 1, gridColumn: { md: 2 }, pt: { xs: 1.5, md: 0 }, minWidth: 0 }}
        >
          <DebouncedTextField
            value={filters.title}
            onValueChange={(title) => onChange({ ...filters, title })}
            placeholder={t('blog.searchPlaceholder')}
            sx={{ flex: 1, width: { md: 216, lg: 260 } }}
          />
          <FilterButton
            id="blog-filters-button"
            onClick={(event) => setFiltersAnchorEl(event.currentTarget)}
            aria-label={t('blog.filtersTitle')}
            aria-haspopup="dialog"
            aria-expanded={filtersOpen}
            aria-controls={filtersOpen ? 'blog-filters-menu' : undefined}
            label={t('blog.filtersTitle')}
            badgeContent={advancedFiltersCount}
            sx={{
              height: 42,
              '@media (max-width: 479px)': {
                width: 42,
                p: 0,
                '& > span:not(.MuiButton-startIcon):not(.MuiTouchRipple-root)': { display: 'none' },
                '& .MuiButton-startIcon': { m: 0 },
              },
            }}
          />
        </Stack>
      </Box>
      {hasActiveFilters && totalPosts !== 0 && (
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          gap={1}
          flexWrap="wrap"
          sx={{ px: 'var(--kep-content-inset)', py: 1, borderBottom: 1, borderColor: 'divider' }}
        >
          <Typography variant="body2" color="text.secondary" role="status">
            {totalPosts !== undefined && t('blog.resultsCount', { count: totalPosts })}
          </Typography>
          <Button
            variant="text"
            size="small"
            onClick={onReset}
            startIcon={<KepIcon name="close" fontSize={16} />}
          >
            {t('blog.clearFilters')}
          </Button>
        </Stack>
      )}
      <FilterPopover
        id="blog-filters-menu"
        title={t('blog.filtersTitle')}
        anchorEl={filtersAnchorEl}
        onClose={handleFiltersClose}
        onReset={onReset ?? (() => undefined)}
        hasActiveFilters={hasActiveFilters}
        resetLabel={t('blog.clearFilters')}
        doneLabel={t('contests.filters.done')}
        align="right"
      >
        <Stack direction="column" spacing={2}>
          <TextField
            select
            variant="filled"
            fullWidth
            label={t('blog.author')}
            value={filters.author}
            onChange={handleSelectChange('author')}
            slotProps={{ inputLabel: { shrink: true } }}
          >
            <MenuItem value="">
              <Typography variant="body2" color="text.secondary">
                {t('blog.authorPlaceholder')}
              </Typography>
            </MenuItem>
            {authors.map((author) => (
              <MenuItem key={author} value={author}>
                {author}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            select
            variant="filled"
            fullWidth
            label={t('blog.orderBy')}
            value={filters.orderBy}
            onChange={handleSelectChange('orderBy')}
            slotProps={{ inputLabel: { shrink: true } }}
          >
            <MenuItem value="">
              <Typography variant="body2" color="text.secondary">
                {t('blog.orderByPlaceholder')}
              </Typography>
            </MenuItem>
            <MenuItem value="1">{t('blog.order.likes')}</MenuItem>
            <MenuItem value="2">{t('blog.order.views')}</MenuItem>
            <MenuItem value="3">{t('blog.order.comments')}</MenuItem>
          </TextField>
        </Stack>
      </FilterPopover>
    </Box>
  );
};

export default BlogFilters;
