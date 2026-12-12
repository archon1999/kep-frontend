import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Box, Button, Stack, Typography } from '@mui/material';
import {
  clearedProblemsListFilters,
  problemSearchPatch,
} from 'modules/problems/application/problems-list-filters';
import { useProblemTopics } from 'modules/problems/application/queries';
import { difficultyOptions } from 'modules/problems/config/difficulty';
import { ProblemsListParams } from 'modules/problems/domain/contracts/problems.repository.ts';
import {
  ProblemCategory,
  ProblemGroup,
  ProblemLanguageOption,
} from 'modules/problems/domain/entities/problem.entity.ts';
import IconifyIcon from 'shared/components/base/IconifyIcon.tsx';
import AppliedFilters from 'shared/components/common/AppliedFilters.tsx';
import DebouncedTextField from 'shared/components/common/DebouncedTextField';
import FilterButton from 'shared/components/common/FilterButton.tsx';
import ResponsiveTabs from 'shared/components/common/ResponsiveTabs';
import SearchTextField from 'shared/components/common/SearchTextField';
import { problemStatusOptions } from './ProblemsFilterDrawer.tsx';

const orderingOptions = [
  { label: 'problems.orderOldest', value: 'id' },
  { label: 'problems.orderNewest', value: '-id' },
  { label: 'problems.orderEasiest', value: 'problem_rating,-solved' },
  { label: 'problems.orderHardest', value: '-problem_rating,solved' },
  { label: 'problems.orderMostSolved', value: '-solved' },
  { label: 'problems.orderLeastSolved', value: 'solved' },
];

const formatProblemRatingBand = (min?: string, max?: string) => {
  if (min && max) {
    return `${min}-${max}`;
  }
  if (min) {
    return `${min}+`;
  }
  if (max) {
    return `<= ${max}`;
  }
  return '';
};

interface ProblemsListFilterBarProps {
  languages: ProblemLanguageOption[];
  categories: ProblemCategory[];
  groups: ProblemGroup[];
  filter: ProblemsListParams;
  total?: number;
  filtersOpen: boolean;
  onToggleFilters: () => void;
  onChange: <K extends keyof ProblemsListParams>(key: K, value: ProblemsListParams[K]) => void;
  onPatch: (patch: Partial<ProblemsListParams>) => void;
  onOpenAdvisor: () => void;
}

const ProblemsListFilterBar = ({
  languages,
  categories,
  groups,
  filter,
  total,
  filtersOpen,
  onToggleFilters,
  onChange,
  onPatch,
  onOpenAdvisor,
}: ProblemsListFilterBarProps) => {
  const { t } = useTranslation();

  const { data: topics } = useProblemTopics(Boolean(filter.topic));
  const tags = useMemo(
    () =>
      categories.flatMap((category) =>
        (category.tags ?? []).map((tag) => ({ ...tag, category: category.title })),
      ),
    [categories],
  );

  const groupsById = useMemo(() => {
    const map = new Map<number, ProblemGroup>();
    const visit = (items: ProblemGroup[]) => {
      items.forEach((item) => {
        map.set(item.id, item);
        visit(item.children ?? []);
      });
    };
    visit(groups);
    return map;
  }, [groups]);

  const orderingValue =
    filter.ordering === 'problem_rating,id' ? 'problem_rating,-solved' : (filter.ordering ?? 'id');

  const availableOrderingOptions = filter.search?.trim()
    ? [{ label: 'search.relevance', value: 'relevance' }, ...orderingOptions]
    : orderingOptions;

  const handleOrderingChange = (value: string) => {
    onChange('ordering', value);
  };

  const activeFilters = useMemo(() => {
    const items: Array<{ key: string; label: string; onRemove: () => void }> = [];

    if (filter.topic) {
      items.push({
        key: 'topic',
        label:
          topics?.find((topic) => topic.id === filter.topic)?.name ?? t('problems.detail.topic'),
        onRemove: () => onChange('topic', undefined),
      });
    }
    if (filter.character) {
      items.push({
        key: 'character',
        label: `${t('problems.character')}: ${filter.character}`,
        onRemove: () => onChange('character', undefined),
      });
    }

    if (filter.lang) {
      const langTitle =
        languages.find((item) => item.lang === filter.lang)?.langFull ?? filter.lang.toUpperCase();
      items.push({
        key: 'lang',
        label: `${t('problems.language')}: ${langTitle}`,
        onRemove: () => onChange('lang', undefined),
      });
    }

    if (filter.exclusive_lang) {
      const langTitle =
        languages.find((item) => item.lang === filter.exclusive_lang)?.langFull ??
        filter.exclusive_lang.toUpperCase();
      items.push({
        key: 'exclusive-lang',
        label: `${t('problems.language')}: ${langTitle} (${t('problems.recommendation.exclusiveOnly')})`,
        onRemove: () => onChange('exclusive_lang', undefined),
      });
    }

    if (filter.competitive_langs_only === 'true') {
      items.push({
        key: 'competitive-languages',
        label: t('problems.recommendation.competitiveLanguages'),
        onRemove: () => onChange('competitive_langs_only', undefined),
      });
    }

    if (filter.favorites) {
      items.push({
        key: 'favorites',
        label: t('problems.favoritesOnly'),
        onRemove: () => onChange('favorites', undefined),
      });
    }

    if (filter.groups && filter.groups.length) {
      filter.groups.forEach((groupId) => {
        const groupName = groupsById.get(groupId)?.name ?? groupId;
        items.push({
          key: `group-${groupId}`,
          label: `${t('problems.groups')}: ${groupName}`,
          onRemove: () =>
            onChange(
              'groups',
              (filter.groups ?? []).filter((id) => id !== groupId),
            ),
        });
      });
    }

    if (filter.category) {
      const categoryTitle =
        categories.find((category) => String(category.id) === String(filter.category))?.title ??
        String(filter.category);
      items.push({
        key: 'category',
        label: `${t('problems.category')}: ${categoryTitle}`,
        onRemove: () => onChange('category', undefined),
      });
    }

    if (filter.tags && filter.tags.length) {
      filter.tags.forEach((tagId) => {
        const tagName = tags.find((tag) => tag.id === tagId)?.name ?? tagId;
        items.push({
          key: `tag-${tagId}`,
          label: `${t('problems.tags')}: ${tagName}`,
          onRemove: () =>
            onChange(
              'tags',
              (filter.tags ?? []).filter((id) => id !== tagId),
            ),
        });
      });
    }

    if (filter.difficulty) {
      const diffLabel = difficultyOptions.find(
        (item) => item.value === Number(filter.difficulty),
      )?.label;
      items.push({
        key: 'difficulty',
        label: diffLabel ? t(diffLabel) : filter.difficulty,
        onRemove: () => onChange('difficulty', undefined),
      });
    }

    if (filter.status != null) {
      const statusLabel = problemStatusOptions.find(
        (option) => option.value === filter.status,
      )?.label;
      items.push({
        key: 'status',
        label: `${t('problems.status')}: ${statusLabel ? t(statusLabel) : filter.status}`,
        onRemove: () => onChange('status', undefined),
      });
    }

    if (filter.problem_rating_min || filter.problem_rating_max) {
      items.push({
        key: 'problem-rating-band',
        label: `${t('problems.problemRating')}: ${formatProblemRatingBand(
          filter.problem_rating_min,
          filter.problem_rating_max,
        )}`,
        onRemove: () => onPatch({ problem_rating_min: undefined, problem_rating_max: undefined }),
      });
    }

    if (filter.has_solution === 'true') {
      items.push({
        key: 'has-solution',
        label: t('problems.withSolution'),
        onRemove: () => onChange('has_solution', undefined),
      });
    }

    if (filter.has_checker === 'true') {
      items.push({
        key: 'has-checker',
        label: t('problems.withChecker'),
        onRemove: () => onChange('has_checker', undefined),
      });
    }

    if (filter.partial_solvable === 'false') {
      items.push({
        key: 'partial-scorable',
        label: t('problems.withoutPartialScoring'),
        onRemove: () => onChange('partial_solvable', undefined),
      });
    }

    return items;
  }, [categories, filter, groupsById, languages, onChange, onPatch, t, tags, topics]);

  const handleClearFilters = () => {
    onPatch(clearedProblemsListFilters);
  };

  return (
    <Stack
      direction="column"
      spacing={{ xs: 1.5, sm: 2 }}
      sx={{
        px: 'var(--kep-content-inset)',
        py: { xs: 1.5, sm: 2.5 },
        borderBottom: 1,
        borderColor: 'divider',
      }}
    >
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: 'minmax(0, 1fr) minmax(0, 0.9fr) 44px',
            sm: 'auto auto minmax(0, 1fr)',
            lg: 'minmax(0, 1fr) auto auto minmax(180px, 300px)',
          },
          gridTemplateAreas: {
            xs: '"sort advisor advisor" "search search filter"',
            sm: '"sort sort sort" "advisor filter search"',
            lg: '"sort advisor filter search"',
          },
          alignItems: 'center',
          gap: { xs: 1, sm: 1.25 },
        }}
      >
        <ResponsiveTabs
          value={orderingValue}
          onChange={handleOrderingChange}
          ariaLabel={t('problems.orderBy')}
          items={availableOrderingOptions.map((option) => ({
            value: option.value,
            label: t(option.label),
          }))}
          tabsProps={{ allowScrollButtonsMobile: true }}
          containerSx={{ gridArea: 'sort' }}
          selectProps={{
            sx: {
              minHeight: 42,
              '& .MuiSelect-select': { whiteSpace: 'normal', lineHeight: 1.2, py: 1, pl: 1.25 },
            },
          }}
        />
        <Button
          variant="contained"
          color="primary"
          startIcon={<IconifyIcon icon="mdi:star-four-points-circle-outline" />}
          onClick={onOpenAdvisor}
          aria-haspopup="dialog"
          sx={{
            gridArea: 'advisor',
            minWidth: 0,
            px: { xs: 1, sm: 2 },
            minHeight: { xs: 42, sm: 38 },
            lineHeight: 1.2,
            whiteSpace: { xs: 'normal', sm: 'nowrap' },
            '@media (max-width: 359px)': { '& .MuiButton-startIcon': { display: 'none' } },
          }}
        >
          {t('problems.recommendation.cta')}
        </Button>
        <FilterButton
          id="problems-filters-button"
          onClick={onToggleFilters}
          label={t('problems.filters')}
          aria-label={t('problems.filters')}
          title={t('problems.filters')}
          badgeContent={activeFilters.length}
          aria-haspopup="true"
          aria-expanded={filtersOpen ? 'true' : undefined}
          aria-controls={filtersOpen ? 'problems-filters-drawer' : undefined}
          containerSx={{ gridArea: 'filter', justifySelf: 'end' }}
          sx={{
            minHeight: { xs: 42, sm: 38 },
            width: { xs: 44, sm: 'auto' },
            '& .MuiButton-startIcon': { m: { xs: 0, sm: '0 8px 0 -4px' } },
            '& .MuiButton-startIcon + span': { display: { xs: 'none', sm: 'inline' } },
          }}
        />
        <DebouncedTextField
          textFieldComponent={SearchTextField}
          sx={{
            minWidth: 0,
            width: 1,
            gridArea: 'search',
            '@media (max-width: 359px)': { '& input::placeholder': { fontSize: 13 } },
          }}
          value={filter.search ?? ''}
          placeholder={t('problems.searchPlaceholder')}
          onValueChange={(value) => onPatch(problemSearchPatch(value))}
        />
      </Box>

      {activeFilters.length > 0 || filter.search ? (
        <Stack direction="row" alignItems="center" useFlexGap flexWrap="wrap" gap={1}>
          <AppliedFilters
            filters={activeFilters}
            summaryLabel={t('problems.appliedFilters', { count: activeFilters.length })}
            clearLabel={t('problems.clear')}
            onClear={handleClearFilters}
          />
          <Typography
            variant="caption"
            color="text.secondary"
            role="status"
            sx={{ ml: 'auto', fontVariantNumeric: 'tabular-nums' }}
          >
            {total != null && t('problems.resultsCount', { count: total })}
          </Typography>
        </Stack>
      ) : null}
    </Stack>
  );
};

export default ProblemsListFilterBar;
