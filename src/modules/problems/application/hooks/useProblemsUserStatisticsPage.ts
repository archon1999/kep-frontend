import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from 'app/providers/AuthProvider';
import {
  useProblemsUserStatistics,
  useProblemsUserStatisticsActivity,
  useProblemsUserStatisticsHeatmap,
} from 'modules/problems/application/queries';
import useRouteQueryState from 'shared/hooks/useRouteQueryState';
import { getCurrentYear } from 'shared/lib/dateTime';
import { numberParam, stringParam } from 'shared/lib/queryParams';

export const DEFAULT_ACTIVITY_DAYS = 7;

const DEFAULT_HEATMAP_FILTER = 'recent';

const HEATMAP_START_YEAR = 2021;

const ACTIVITY_DAY_OPTIONS = [3, 7, 14, 30];

const buildHeatmapFilterOptions = (currentYear: number, recentLabel: string) => [
  {
    value: DEFAULT_HEATMAP_FILTER,
    label: recentLabel,
  },
  ...Array.from(
    { length: Math.max(0, currentYear - HEATMAP_START_YEAR + 1) },
    (_, index) => currentYear - index,
  ).map((year) => ({
    value: String(year),
    label: String(year),
  })),
];

export const useProblemsUserStatisticsPage = () => {
  const { t } = useTranslation();

  const { currentUser } = useAuth();

  const { state, setField } = useRouteQueryState<{
    selectedHeatmap?: string;
    selectedDays?: number;
  }>({
    defaults: {
      selectedHeatmap: DEFAULT_HEATMAP_FILTER,
      selectedDays: DEFAULT_ACTIVITY_DAYS,
    },
    schema: {
      selectedHeatmap: {
        ...stringParam(),
        param: 'heatmap',
      },
      selectedDays: {
        ...numberParam({ min: 1 }),
        param: 'days',
      },
    },
  });

  const username = currentUser?.username;

  const query = useProblemsUserStatistics(username);
  const statistics = query.data;
  const currentYear = Number(statistics?.meta.heatmapRange?.to?.slice(0, 4)) || getCurrentYear();
  const heatmapFilterOptions = useMemo(
    () => buildHeatmapFilterOptions(currentYear, t('problems.statisticsPage.heatmap.last365Days')),
    [currentYear, t],
  );

  const selectedHeatmapFilter = heatmapFilterOptions.some(
    (option) => option.value === state.selectedHeatmap,
  )
    ? (state.selectedHeatmap ?? DEFAULT_HEATMAP_FILTER)
    : DEFAULT_HEATMAP_FILTER;

  const selectedHeatmapYear =
    selectedHeatmapFilter === DEFAULT_HEATMAP_FILTER ? undefined : Number(selectedHeatmapFilter);

  const selectedDays =
    state.selectedDays && ACTIVITY_DAY_OPTIONS.includes(state.selectedDays)
      ? state.selectedDays
      : DEFAULT_ACTIVITY_DAYS;
  // Both default panels are already included in the main response.
  const defaultActivity = selectedDays === DEFAULT_ACTIVITY_DAYS;
  const activity = useProblemsUserStatisticsActivity(
    defaultActivity ? undefined : username,
    selectedDays,
  );
  const calendar = useProblemsUserStatisticsHeatmap(
    selectedHeatmapYear ? username : undefined,
    selectedHeatmapYear,
  );

  return {
    username,
    statistics,
    isLoading: query.isLoading,
    error: query.error,
    retry: query.mutate,
    selectedDays,
    availableDays: ACTIVITY_DAY_OPTIONS,
    onDaysChange: (value: number) => setField('selectedDays', value),
    activity: defaultActivity ? statistics?.lastDays : activity.data?.lastDays,
    activityError: activity.error,
    retryActivity: activity.mutate,
    selectedHeatmapFilter,
    heatmapFilterOptions,
    onHeatmapChange: (value: string) => setField('selectedHeatmap', value),
    calendar: selectedHeatmapYear ? calendar.data : statistics,
    calendarError: calendar.error,
    retryCalendar: calendar.mutate,
  };
};

export type UserStatisticsModel = ReturnType<typeof useProblemsUserStatisticsPage>;
