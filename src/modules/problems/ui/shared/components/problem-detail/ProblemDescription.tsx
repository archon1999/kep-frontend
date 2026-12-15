import { Suspense, lazy } from 'react';
import { useTranslation } from 'react-i18next';
import { Box, Chip, Divider, Stack } from '@mui/material';
import type { useProblemDetailPage } from 'modules/problems/application/hooks/useProblemDetailPage';
import { DifficultyColor } from 'modules/problems/config/difficulty';
import {
  ProblemAvailableLanguage,
  ProblemDetail,
} from 'modules/problems/domain/entities/problem.entity';
import IconifyIcon from 'shared/components/base/IconifyIcon';
import ResponsiveTabs from 'shared/components/common/ResponsiveTabs';
import ContentLoading from 'shared/components/loading/ContentLoading';
import { WorkspacePane } from 'shared/components/sections/common/Workspace';
import { ProblemBody } from './ProblemBody';
import { ProblemFooter } from './ProblemFooter';
import ProblemIntro from './ProblemIntro';
import ProblemResources from './ProblemResources';

const ProblemAttemptsTab = lazy(() => import('./ProblemAttemptsTab'));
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
  attemptView: ReturnType<typeof useProblemDetailPage>['attemptView'];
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
  attemptView,
  onFavoriteToggle,
  onLike,
  onDislike,
  selectedLanguage,
  hideTabs = false,
  onUnlock,
}: ProblemDescriptionProps) => {
  const { t } = useTranslation();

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
        key={activeTab}
        data-page-scroll
        sx={{
          flex: 1,
          minHeight: 0,
          overflowY: 'auto',
          p: activeTab === 'description' ? { xs: 2, md: 3 } : { xs: 1.75, md: 2.5 },
          containerType: activeTab === 'description' ? undefined : 'inline-size',
          scrollbarGutter: activeTab === 'description' ? undefined : 'stable',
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

        {activeTab !== 'description' ? (
          <Suspense fallback={<ContentLoading />}>
            {activeTab === 'attempts' ? (
              <ProblemAttemptsTab key={problem.id} problem={problem} {...attemptView} />
            ) : activeTab === 'stats' ? (
              <ProblemStatisticsTab
                key={problem.id}
                problem={problem}
                onShowAttempts={attemptView.route.showAttempts}
                onShowSolvers={() => onTabChange('solvers')}
              />
            ) : (
              <ProblemSolversTab key={problem.id} problem={problem} />
            )}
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
