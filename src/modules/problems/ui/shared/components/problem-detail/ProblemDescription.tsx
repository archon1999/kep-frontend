import { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link as RouterLink } from 'react-router-dom';
import Editor from '@monaco-editor/react';
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Divider,
  FormControl,
  IconButton,
  InputLabel,
  LinearProgress,
  MenuItem,
  Select,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material';
import { GridPaginationModel } from '@mui/x-data-grid';
import { useAuth } from 'app/providers/AuthProvider';
import { getResourceById, resources } from 'app/routes/resources';
import { useAttemptVerdicts, useProblemSolution } from 'modules/problems/application/queries.ts';
import { DifficultyColor, getDifficultyColor } from 'modules/problems/config/difficulty';
import {
  AttemptLangs,
  ProblemAvailableLanguage,
  ProblemDetail,
} from 'modules/problems/domain/entities/problem.entity';
import { groupPractice } from 'modules/problems/domain/utils/practice-guidance';
import IconifyIcon from 'shared/components/base/IconifyIcon';
import MathJaxView from 'shared/components/base/MathJaxView.tsx';
import OnlyMeSwitch from 'shared/components/common/OnlyMeSwitch';
import ResponsiveTabs from 'shared/components/common/ResponsiveTabs';
import ContentLoading from 'shared/components/loading/ContentLoading';
import { WorkspacePane } from 'shared/components/sections/common/Workspace';
import { useMonacoTheme } from 'shared/hooks/useMonacoTheme';
import ProblemsAttemptsTable from '../ProblemsAttemptsTable';
import { ProblemBody } from './ProblemBody';
import { ProblemFooter } from './ProblemFooter';
import ProblemIntro from './ProblemIntro';

const ProblemSolversTab = lazy(() =>
  import('./ProblemSolversTab').then((module) => ({ default: module.ProblemSolversTab })),
);
const ProblemStatisticsTab = lazy(() =>
  import('./ProblemStatisticsTab').then((module) => ({ default: module.ProblemStatisticsTab })),
);

type TabValue = 'description' | 'attempts' | 'stats' | 'solvers';

const getEditorLanguage = (lang: string) =>
  ({
    [AttemptLangs.PYTHON]: 'python',
    [AttemptLangs.KOTLIN]: 'kotlin',
    [AttemptLangs.CSHARP]: 'csharp',
    [AttemptLangs.JS]: 'javascript',
    [AttemptLangs.TS]: 'typescript',
    [AttemptLangs.RUST]: 'rust',
    [AttemptLangs.BASH]: 'shell',
    [AttemptLangs.TEXT]: 'plaintext',
    [AttemptLangs.SQL]: 'sql',
  })[lang] ||
  lang ||
  'javascript';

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
}: ProblemDescriptionProps) => {
  const { t, i18n } = useTranslation();
  const codeTheme = useMonacoTheme();
  const { currentUser } = useAuth();
  const [solutionExpanded, setSolutionExpanded] = useState(false);
  const [selectedSolutionLang, setSelectedSolutionLang] = useState('');
  const editorLang = selectedLanguage?.lang;
  const { data: solution, isLoading: isSolutionLoading } = useProblemSolution(
    problem.id,
    solutionExpanded,
    i18n.resolvedLanguage || i18n.language,
  );
  const { data: verdictOptions = [] } = useAttemptVerdicts();
  const solutionLanguageOrder = useMemo(
    () =>
      new Map(
        (problem.availableLanguages ?? []).map(
          (language, index) => [language.lang, index] as const,
        ),
      ),
    [problem.availableLanguages],
  );
  const orderedSolutionCodes = useMemo(
    () =>
      [...(solution?.codes ?? [])].sort(
        (left, right) =>
          (solutionLanguageOrder.get(left.lang) ?? Number.MAX_SAFE_INTEGER) -
          (solutionLanguageOrder.get(right.lang) ?? Number.MAX_SAFE_INTEGER),
      ),
    [solution?.codes, solutionLanguageOrder],
  );
  const solutionLanguageLabels = useMemo(
    () =>
      new Map(
        (problem.availableLanguages ?? []).map((language) => [
          language.lang,
          language.langFull || language.lang,
        ]),
      ),
    [problem.availableLanguages],
  );
  const activeSolutionCode =
    orderedSolutionCodes.find((code) => code.lang === selectedSolutionLang) ??
    orderedSolutionCodes.find((code) => code.lang === editorLang) ??
    orderedSolutionCodes[0];

  useEffect(() => {
    setSelectedSolutionLang('');
  }, [problem.id, editorLang]);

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

            {problem.tags?.length || problem.topics?.length ? (
              <Accordion>
                <AccordionSummary
                  sx={{ p: 1 }}
                  expandIcon={<IconifyIcon icon="eva:arrow-ios-downward-fill" />}
                >
                  <Typography fontWeight={600}>{t('problems.detail.tagsTopics')}</Typography>
                </AccordionSummary>
                <AccordionDetails sx={{ p: 2, py: 1 }}>
                  <Stack direction="row" spacing={1} flexWrap="wrap">
                    {(problem.tags ?? []).map((tag) => (
                      <Chip key={tag.id} label={tag.name} color="default" size="medium" />
                    ))}
                    {(problem.topics ?? []).map((topic) => (
                      <Chip key={topic.id} label={topic.name} color="info" size="medium" />
                    ))}
                  </Stack>
                </AccordionDetails>
              </Accordion>
            ) : null}

            {problem.similarProblems?.length ? (
              <Accordion>
                <AccordionSummary
                  sx={{ p: 1 }}
                  expandIcon={<IconifyIcon icon="eva:arrow-ios-downward-fill" />}
                >
                  <Typography fontWeight={600}>{t('problems.detail.similarProblems')}</Typography>
                </AccordionSummary>
                <AccordionDetails sx={{ p: 2, py: 1 }}>
                  <Stack spacing={1.25}>
                    {groupPractice(problem.problemRating, problem.similarProblems).map(
                      ({ key, items }) => (
                        <Stack key={key} direction="column" spacing={1}>
                          {key !== 'other' && (
                            <Typography variant="subtitle2" color="text.secondary">
                              {t(`problems.detail.practiceLevel.${key}`)}
                            </Typography>
                          )}
                          {items.map((similarProblem) => (
                            <Card
                              key={similarProblem.id}
                              component={RouterLink}
                              to={getResourceById(resources.Problem, similarProblem.id)}
                              variant="outlined"
                              sx={{
                                textDecoration: 'none',
                                color: 'inherit',
                                transition: 'transform 120ms ease, border-color 120ms ease',
                                '&:hover': {
                                  transform: 'translateY(-1px)',
                                  borderColor: 'primary.main',
                                },
                              }}
                            >
                              <CardContent sx={{ '&:last-child': { pb: 2 } }}>
                                <Stack spacing={1}>
                                  <Stack
                                    direction="row"
                                    spacing={2}
                                    alignItems="flex-start"
                                    justifyContent="space-between"
                                  >
                                    <Box>
                                      <Typography fontWeight={600}>
                                        {similarProblem.id}. {similarProblem.title}
                                      </Typography>
                                    </Box>
                                    <IconifyIcon icon="mdi:arrow-top-right" />
                                  </Stack>

                                  <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                                    <Chip
                                      label={similarProblem.difficultyTitle}
                                      color={getDifficultyColor(similarProblem.difficulty) as any}
                                      size="small"
                                    />
                                    {similarProblem.problemRating !== undefined ? (
                                      <Chip
                                        label={similarProblem.problemRating}
                                        color="default"
                                        variant="outlined"
                                        size="small"
                                        icon={<IconifyIcon icon="mdi:speedometer" />}
                                      />
                                    ) : null}
                                    {(similarProblem.tags ?? []).slice(0, 3).map((tag) => (
                                      <Chip
                                        key={`tag-${similarProblem.id}-${tag.id}`}
                                        label={tag.name}
                                        size="small"
                                      />
                                    ))}
                                    {(similarProblem.topics ?? []).slice(0, 2).map((topic) => (
                                      <Chip
                                        key={`topic-${similarProblem.id}-${topic.id}`}
                                        label={topic.name}
                                        color="info"
                                        size="small"
                                      />
                                    ))}
                                  </Stack>
                                </Stack>
                              </CardContent>
                            </Card>
                          ))}
                        </Stack>
                      ),
                    )}
                  </Stack>
                </AccordionDetails>
              </Accordion>
            ) : null}

            {problem.hasSolution ? (
              <Accordion
                expanded={solutionExpanded}
                onChange={(_, expanded) => setSolutionExpanded(expanded)}
              >
                <AccordionSummary expandIcon={<IconifyIcon icon="eva:arrow-ios-downward-fill" />}>
                  <Typography fontWeight={700}>{t('problems.detail.solution')}</Typography>
                </AccordionSummary>
                <AccordionDetails>
                  {isSolutionLoading ? (
                    <LinearProgress />
                  ) : solution ? (
                    <Stack spacing={2}>
                      <MathJaxView rawHtml={solution.solution} />

                      {orderedSolutionCodes.length ? (
                        <Stack spacing={1.5}>
                          <ResponsiveTabs
                            value={activeSolutionCode?.lang ?? false}
                            onChange={(value) => setSelectedSolutionLang(value)}
                            ariaLabel={t('problems.attempts.language')}
                            items={orderedSolutionCodes.map((code) => ({
                              value: code.lang,
                              label: solutionLanguageLabels.get(code.lang) || code.lang,
                            }))}
                            tabsProps={{
                              variant: 'scrollable',
                              scrollButtons: 'auto',
                            }}
                          />

                          {activeSolutionCode ? (
                            <Card variant="outlined">
                              <CardContent>
                                <Typography variant="subtitle2" gutterBottom>
                                  {solutionLanguageLabels.get(activeSolutionCode.lang) ||
                                    activeSolutionCode.lang}
                                </Typography>
                                <Box
                                  sx={{
                                    borderRadius: 1,
                                    border: '1px solid',
                                    borderColor: 'divider',
                                    overflow: 'hidden',
                                  }}
                                >
                                  <Editor
                                    key={`solution-code-${problem.id}-${activeSolutionCode.lang}`}
                                    height="320px"
                                    language={getEditorLanguage(activeSolutionCode.lang)}
                                    theme={codeTheme.theme}
                                    beforeMount={codeTheme.beforeMount}
                                    value={activeSolutionCode.code}
                                    options={{
                                      readOnly: true,
                                      domReadOnly: true,
                                      minimap: { enabled: false },
                                      scrollBeyondLastLine: false,
                                      automaticLayout: true,
                                      wordWrap: 'on',
                                      lineNumbersMinChars: 3,
                                      padding: { top: 12, bottom: 12 },
                                      renderLineHighlight: 'none',
                                    }}
                                  />
                                </Box>
                              </CardContent>
                            </Card>
                          ) : null}
                        </Stack>
                      ) : null}
                    </Stack>
                  ) : (
                    <Typography color="text.secondary">
                      {t('problems.detail.noSolution')}
                    </Typography>
                  )}
                </AccordionDetails>
              </Accordion>
            ) : null}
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
