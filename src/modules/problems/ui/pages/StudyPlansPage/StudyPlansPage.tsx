import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Box, Button, Card, Grid, Skeleton, Stack } from '@mui/material';
import { useBreakpoints } from 'app/providers/BreakpointsProvider';
import { resources } from 'app/routes/resources';
import { useStudyPlansPage } from 'modules/problems/application/hooks/useStudyPlansPage';
import {
  type StudyPlanGroup,
  studyPlanGroups,
} from 'modules/problems/domain/utils/study-plan-groups';
import StudyPlanCard from 'modules/problems/ui/shared/components/StudyPlanCard.tsx';
import IconifyIcon from 'shared/components/base/IconifyIcon';
import ResponsiveTabs from 'shared/components/common/ResponsiveTabs';
import FramedPage from 'shared/components/sections/common/FramedPage';
import PageHeader from 'shared/components/sections/common/PageHeader.tsx';

const groupIcons = {
  all: 'mdi:view-grid-outline',
  mine: 'mdi:bookmark-outline',
  start: 'mdi:book-open-page-variant-outline',
  algorithms: 'mdi:source-branch',
  practice: 'mdi:code-tags',
  contests: 'mdi:trophy-outline',
} satisfies Record<StudyPlanGroup, string>;

const StudyPlansPage = () => {
  const { studyPlans, isLoading, error, retry } = useStudyPlansPage();

  const { t } = useTranslation();
  const id = useId();
  const { down } = useBreakpoints();
  const mobile = down('sm');
  const [selected, setSelected] = useState<StudyPlanGroup>('all');
  const groups = studyPlanGroups(studyPlans ?? []);
  const active = groups.find((group) => group.key === selected) ?? groups[0];

  const showTabs = !isLoading && groups.length > 1;

  return (
    <FramedPage>
      <PageHeader title={t('problems.studyPlans.pageTitle')} backTo={resources.Problems} />

      <Box
        sx={{
          px: 'var(--kep-content-inset)',
          pt: showTabs ? { xs: 2, sm: 0.5 } : { xs: 2, md: 3 },
          pb: { xs: 2, md: 3 },
        }}
      >
        <Stack spacing={{ xs: 2, sm: 3 }}>
          {error && (
            <Alert
              severity="error"
              action={<Button onClick={() => void retry()}>{t('common.retry')}</Button>}
            >
              {t('problems.studyPlans.loadError')}
            </Alert>
          )}
          {!error && !isLoading && !studyPlans?.length && (
            <Alert severity="info">{t('problems.studyPlans.empty')}</Alert>
          )}
          {showTabs && (
            <ResponsiveTabs<StudyPlanGroup>
              ariaLabel={t('problems.studyPlans.pageTitle')}
              value={active.key}
              onChange={setSelected}
              selectProps={{
                sx: {
                  minHeight: 44,
                  color: 'primary.main',
                  '& .MuiSelect-select': { pr: 4.5 },
                },
              }}
              tabsProps={{
                selectionFollowsFocus: true,
                sx: {
                  borderBottom: 1,
                  borderColor: 'divider',
                  '& .MuiTabs-list': { gap: { xs: 1, md: 2 } },
                  '& .MuiTabs-scrollButtons': { width: 28 },
                  '& .MuiTab-root': {
                    minHeight: { xs: 48, md: 54 },
                    minWidth: 0,
                    px: { xs: 0.75, md: 1 },
                    fontFamily: 'var(--kep-reading-font)',
                    textTransform: 'none',
                    whiteSpace: 'nowrap',
                    color: 'text.secondary',
                    '&.Mui-selected, &:hover': { color: 'primary.main' },
                  },
                  '& .MuiTabs-indicator': { height: 3, borderRadius: '3px 3px 0 0' },
                },
              }}
              items={groups.map(({ key, items }) => ({
                value: key,
                tabProps: { id: `${id}-${key}`, 'aria-controls': `${id}-plans` },
                label: (
                  <Stack
                    component="span"
                    direction="row"
                    alignItems="center"
                    gap={1}
                    sx={{ fontSize: 14, fontWeight: 550 }}
                  >
                    <IconifyIcon icon={groupIcons[key]} fontSize={18} aria-hidden="true" />
                    {t(`problems.studyPlans.filter.${key}`)}
                    <Box
                      component="span"
                      sx={{
                        minWidth: 21,
                        ml: { xs: 'auto', sm: 0 },
                        textAlign: 'center',
                        px: 0.75,
                        borderRadius: '6px',
                        bgcolor: 'color-mix(in srgb, currentColor 12%, transparent)',
                        fontSize: 12,
                        fontWeight: 600,
                        lineHeight: '21px',
                        fontVariantNumeric: 'tabular-nums',
                      }}
                    >
                      {items.length}
                    </Box>
                  </Stack>
                ),
              }))}
            />
          )}
          <Grid
            container
            spacing={{ xs: 1.5, md: 2.5 }}
            id={`${id}-plans`}
            role={showTabs && !mobile ? 'tabpanel' : undefined}
            aria-labelledby={showTabs && !mobile ? `${id}-${active.key}` : undefined}
          >
            {isLoading
              ? Array.from({ length: 3 }).map((_, index) => (
                  <Grid key={`study-plan-skeleton-${index}`} size={{ xs: 12, md: 6, xl: 4 }}>
                    <Card variant="section" aria-busy sx={{ border: 1, borderColor: 'divider' }}>
                      <Stack direction="row" alignItems="center" gap={2} sx={{ p: 2.5 }}>
                        <Box flex={1}>
                          <Skeleton width="72%" height={28} />
                          <Skeleton width="92%" />
                        </Box>
                        <Skeleton variant="rectangular" width={48} height={48} />
                      </Stack>
                      <Stack
                        direction="row"
                        justifyContent="space-between"
                        sx={{ px: 2.5, py: 1.25, borderTop: 1, borderColor: 'divider' }}
                      >
                        <Skeleton width={96} height={41} />
                        <Skeleton width={78} height={36} />
                      </Stack>
                    </Card>
                  </Grid>
                ))
              : (active?.items ?? []).map((studyPlan) => (
                  <Grid key={studyPlan.id} size={{ xs: 12, md: 6, xl: 4 }}>
                    <StudyPlanCard studyPlan={studyPlan} />
                  </Grid>
                ))}
          </Grid>
        </Stack>
      </Box>
    </FramedPage>
  );
};

export default StudyPlansPage;
