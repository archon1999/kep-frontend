import { Suspense, lazy } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Box,
  Button,
  Chip,
  Divider,
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  Tooltip,
} from '@mui/material';
import { GridPaginationModel } from '@mui/x-data-grid';
import { useAuth } from 'app/providers/AuthProvider';
import { useAttemptVerdicts } from 'modules/problems/application/queries.ts';
import { DifficultyColor } from 'modules/problems/config/difficulty';
import {
  ProblemAvailableLanguage,
  ProblemDetail,
} from 'modules/problems/domain/entities/problem.entity';
import IconifyIcon from 'shared/components/base/IconifyIcon';
import OnlyMeSwitch from 'shared/components/common/OnlyMeSwitch';
import ResponsiveTabs from 'shared/components/common/ResponsiveTabs';
import ContentLoading from 'shared/components/loading/ContentLoading';
import { WorkspacePane } from 'shared/components/sections/common/Workspace';
import ProblemsAttemptsTable from '../ProblemsAttemptsTable';
import { ProblemBody } from './ProblemBody';
import { ProblemFooter } from './ProblemFooter';
import ProblemIntro from './ProblemIntro';
import ProblemResources from './ProblemResources';

const ProblemSolversTab = lazy(() =>
  import('./ProblemSolversTab').then((module) => ({ default: module.ProblemSolversTab })),
);
const ProblemStatisticsTab = lazy(() =>
  import('./ProblemStatisticsTab').then((module) => ({ default: module.ProblemStatisticsTab })),
);

type TabValue = 'description' | 'attempts' | 'stats' | 'solvers';

interface ProblemDescriptionProps {
  problem: ProblemDetail;
  htmlSource?: string;
  selectedDifficultyColor: DifficultyColor;
  activeTab: TabValue;
  onTabChange: (value: TabValue) => void;
  myAttemptsOnly: boolean;
  onToggleMyAttempts: () => void;
  attemptsLangFilter: string;
  onAttemptsLangFilterChange: (value: string) => void;
  attemptsVerdictFilter: string;
  onAttemptsVerdictFilterChange: (value: string) => void;
  attempts: any[];
  attemptsTotal: number;
  attemptsPagination: GridPaginationModel;
  onAttemptsPaginationChange: (model: GridPaginationModel) => void;
  isAttemptsLoading: boolean;
  onAttemptsRefresh: () => void;
  onFavoriteToggle: () => void;
  onLike: () => void;
  onDislike: () => void;
  selectedLanguage: ProblemAvailableLanguage | null;
  hideTabs?: boolean;
  onUnlock: () => Promise<void>;
}

export const ProblemDescription = ({
  problem,
  htmlSource,
  selectedDifficultyColor,
  activeTab,
  onTabChange,
  myAttemptsOnly,
  onToggleMyAttempts,
  attemptsLangFilter,
  onAttemptsLangFilterChange,
  attemptsVerdictFilter,
  onAttemptsVerdictFilterChange,
  attempts,
  attemptsTotal,
  attemptsPagination,
  onAttemptsPaginationChange,
  isAttemptsLoading,
  onAttemptsRefresh,
  onFavoriteToggle,
  onLike,
  onDislike,
  selectedLanguage,
  hideTabs = false,
  onUnlock,
}: ProblemDescriptionProps) => {
  const { t } = useTranslation();
  const { currentUser } = useAuth();
  const { data: verdictOptions = [] } = useAttemptVerdicts();

  return (
    <WorkspacePane>
      {!hideTabs ? (
        <Box sx={{ px: 2.5, flexShrink: 0 }}>
          <ResponsiveTabs
            value={activeTab}
            onChange={onTabChange}
            ariaLabel={t('problems.detail.problemTab')}
            items={[
              {
                value: 'description',
                label: t('problems.detail.problemTab'),
                icon: <IconifyIcon icon="mdi:book-open-page-variant" />,
                tabProps: { iconPosition: 'start', sx: { fontWeight: 500 } },
              },
              {
                value: 'attempts',
                label: t('problems.detail.attemptsTab'),
                icon: <IconifyIcon icon="mdi:history" />,
                tabProps: { iconPosition: 'start', sx: { fontWeight: 500 } },
              },
              {
                value: 'stats',
                label: t('problems.detail.stats'),
                icon: <IconifyIcon icon="mdi:chart-bar" />,
                tabProps: { iconPosition: 'start', sx: { fontWeight: 500 } },
              },
              {
                value: 'solvers',
                label: t('problems.detail.solversTab'),
                icon: <IconifyIcon icon="mdi:account-group" />,
                tabProps: { iconPosition: 'start', sx: { fontWeight: 500 } },
              },
            ]}
            tabsProps={{
              variant: 'scrollable',
              scrollButtons: 'auto',
              textColor: 'primary',
              indicatorColor: 'primary',
              sx: { '& .MuiTab-root': { minHeight: 44, fontSize: 13 } },
            }}
          />
        </Box>
      ) : null}

      {!hideTabs ? <Divider /> : null}

      <Box
        sx={{
          flex: 1,
          minHeight: 0,
          overflowY: 'auto',
          p: { xs: 2, md: 3 },
        }}
      >
        {activeTab === 'description' ? (
          <Stack direction="column" spacing={2}>
            <ProblemIntro
              symbol={String(problem.id)}
              title={problem.title}
              timeLimit={selectedLanguage?.timeLimit ?? problem.timeLimit ?? 0}
              memoryLimit={selectedLanguage?.memoryLimit ?? problem.memoryLimit ?? 0}
              metadata={
                <>
                  <Chip
                    label={problem.difficultyTitle}
                    color={selectedDifficultyColor as any}
                    variant="status"
                    size="small"
                  />
                  {problem.problemRating !== undefined && (
                    <Chip
                      label={problem.problemRating}
                      variant="status"
                      size="small"
                      icon={<IconifyIcon icon="mdi:speedometer" />}
                    />
                  )}
                </>
              }
            />

            <ProblemBody problem={problem} htmlSource={htmlSource} />

            <ProblemResources
              key={problem.id}
              problem={problem}
              editorLang={selectedLanguage?.lang}
              onUnlock={onUnlock}
            />
          </Stack>
        ) : null}

        {activeTab === 'attempts' ? (
          <>
            <Stack spacing={1} sx={{ display: { xs: 'flex', sm: 'none' }, mb: 2 }}>
              <Stack
                direction="row"
                alignItems="center"
                justifyContent="space-between"
                minHeight={36}
              >
                {currentUser ? (
                  <Button
                    size="small"
                    variant={myAttemptsOnly ? 'soft' : 'text'}
                    color={myAttemptsOnly ? 'primary' : 'inherit'}
                    startIcon={
                      <IconifyIcon
                        icon={myAttemptsOnly ? 'mdi:account-check-outline' : 'mdi:account-outline'}
                      />
                    }
                    aria-pressed={myAttemptsOnly}
                    onClick={onToggleMyAttempts}
                    sx={{
                      minHeight: 36,
                      px: 1.25,
                      borderRadius: 2,
                      fontWeight: 700,
                      textTransform: 'none',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {t('problems.detail.onlyMyAttempts')}
                  </Button>
                ) : (
                  <Box />
                )}
                <Tooltip title={t('problems.detail.refresh')}>
                  <IconButton
                    onClick={onAttemptsRefresh}
                    aria-label={t('problems.detail.refresh')}
                    size="small"
                    sx={{ width: 36, height: 36 }}
                  >
                    <IconifyIcon icon="mdi:reload" />
                  </IconButton>
                </Tooltip>
              </Stack>
              <Stack direction="row" spacing={1}>
                <Select
                  size="small"
                  variant="standard"
                  disableUnderline
                  displayEmpty
                  value={attemptsLangFilter}
                  onChange={(event) => onAttemptsLangFilterChange(event.target.value)}
                  renderValue={(value) =>
                    value
                      ? (problem.availableLanguages ?? []).find((lang) => lang.lang === value)
                          ?.langFull || value
                      : t('problems.attempts.language')
                  }
                  inputProps={{ 'aria-label': t('problems.attempts.language') }}
                  sx={{
                    flex: 1,
                    minWidth: 0,
                    height: 36,
                    borderRadius: 2,
                    bgcolor: 'action.hover',
                    fontSize: 13,
                    fontWeight: attemptsLangFilter ? 700 : 500,
                    '& .MuiSelect-select': {
                      pl: 1.5,
                      pr: '28px !important',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    },
                    '& .MuiSelect-icon': { right: 8 },
                  }}
                >
                  <MenuItem value="">{t('problems.attempts.anyLanguage')}</MenuItem>
                  {(problem.availableLanguages ?? []).map((lang) => (
                    <MenuItem key={lang.lang} value={lang.lang}>
                      {lang.langFull || lang.lang}
                    </MenuItem>
                  ))}
                </Select>
                <Select
                  size="small"
                  variant="standard"
                  disableUnderline
                  displayEmpty
                  value={attemptsVerdictFilter}
                  onChange={(event) => onAttemptsVerdictFilterChange(event.target.value)}
                  renderValue={(value) =>
                    value
                      ? verdictOptions.find((option) => String(option.value) === value)?.label ||
                        value
                      : t('problems.attempts.verdict')
                  }
                  inputProps={{ 'aria-label': t('problems.attempts.verdict') }}
                  sx={{
                    flex: 1,
                    minWidth: 0,
                    height: 36,
                    borderRadius: 2,
                    bgcolor: 'action.hover',
                    fontSize: 13,
                    fontWeight: attemptsVerdictFilter ? 700 : 500,
                    '& .MuiSelect-select': {
                      pl: 1.5,
                      pr: '28px !important',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    },
                    '& .MuiSelect-icon': { right: 8 },
                  }}
                >
                  <MenuItem value="">{t('problems.attempts.anyVerdict')}</MenuItem>
                  {verdictOptions.map((option) => (
                    <MenuItem key={option.value} value={String(option.value)}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
              </Stack>
            </Stack>
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="flex-start"
              mb={2}
              sx={{ display: { xs: 'none', sm: 'flex' } }}
            >
              <Stack
                direction={{ xs: 'column', md: 'row' }}
                spacing={2}
                alignItems={{ xs: 'stretch', md: 'center' }}
                flexWrap="wrap"
                useFlexGap
              >
                {currentUser ? (
                  <OnlyMeSwitch
                    label={t('problems.detail.onlyMyAttempts')}
                    checked={myAttemptsOnly}
                    onChange={() => onToggleMyAttempts()}
                    switchSize="medium"
                  />
                ) : null}

                <FormControl size="small" sx={{ minWidth: 180 }}>
                  <InputLabel>{t('problems.attempts.language')}</InputLabel>
                  <Select
                    label={t('problems.attempts.language')}
                    value={attemptsLangFilter}
                    onChange={(event) => onAttemptsLangFilterChange(event.target.value)}
                  >
                    <MenuItem value="">{t('problems.attempts.anyLanguage')}</MenuItem>
                    {(problem.availableLanguages ?? []).map((lang) => (
                      <MenuItem key={lang.lang} value={lang.lang}>
                        {lang.langFull || lang.lang}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>

                <FormControl size="small" sx={{ minWidth: 180 }}>
                  <InputLabel>{t('problems.attempts.verdict')}</InputLabel>
                  <Select
                    label={t('problems.attempts.verdict')}
                    value={attemptsVerdictFilter}
                    onChange={(event) => onAttemptsVerdictFilterChange(event.target.value)}
                  >
                    <MenuItem value="">{t('problems.attempts.anyVerdict')}</MenuItem>
                    {verdictOptions.map((option) => (
                      <MenuItem key={option.value} value={String(option.value)}>
                        {option.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Stack>

              <Tooltip title={t('problems.detail.refresh')}>
                <Button variant="soft" color="neutral" onClick={onAttemptsRefresh} size="large">
                  <IconifyIcon icon="mdi:reload" />
                </Button>
              </Tooltip>
            </Stack>
            <ProblemsAttemptsTable
              surface="section"
              paginationStyle="list"
              mobileCards={hideTabs}
              attempts={attempts}
              total={attemptsTotal}
              paginationModel={attemptsPagination}
              onPaginationChange={onAttemptsPaginationChange}
              isLoading={isAttemptsLoading}
              onRerun={onAttemptsRefresh}
              showProblemColumn={false}
            />
          </>
        ) : null}

        {activeTab === 'stats' ? (
          <Suspense fallback={<ContentLoading />}>
            <ProblemStatisticsTab problemId={problem.id} problem={problem} />
          </Suspense>
        ) : null}

        {activeTab === 'solvers' ? (
          <Suspense fallback={<ContentLoading />}>
            <ProblemSolversTab problemId={problem.id} />
          </Suspense>
        ) : null}
      </Box>

      {activeTab === 'description' ? (
        <Box
          component="footer"
          sx={{
            flexShrink: 0,
            px: { xs: 2, sm: 3 },
            py: 1.75,
            pb: { xs: 'max(12px, env(safe-area-inset-bottom))', sm: 1.75 },
            borderTop: '1px solid',
            borderColor: 'divider',
            bgcolor: 'background.default',
          }}
        >
          <ProblemFooter
            problem={problem}
            onFavoriteToggle={onFavoriteToggle}
            onLike={onLike}
            onDislike={onDislike}
          />
        </Box>
      ) : null}
    </WorkspacePane>
  );
};
