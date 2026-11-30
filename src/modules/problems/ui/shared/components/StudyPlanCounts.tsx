import { useTranslation } from 'react-i18next';
import { Stack } from '@mui/material';
import type { StudyPlanListItem } from 'modules/problems/domain/entities/problem.entity';

const StudyPlanCounts = ({
  daysCount,
  problemsCount,
  solvedCount,
}: Pick<StudyPlanListItem, 'daysCount' | 'problemsCount' | 'solvedCount'>) => {
  const { t } = useTranslation();
  if (daysCount == null && problemsCount == null) return null;

  return (
    <Stack
      component="span"
      direction="row"
      alignItems="baseline"
      gap={0.75}
      flexWrap="wrap"
      sx={{
        color: 'text.secondary',
        typography: 'body2',
        fontSize: '0.8125rem',
        fontVariantNumeric: 'tabular-nums',
      }}
    >
      {daysCount != null && <span>{t('problems.studyPlans.daysCount', { count: daysCount })}</span>}
      {daysCount != null && problemsCount != null && <span aria-hidden="true">·</span>}
      {problemsCount != null && (
        <span>
          {solvedCount != null && problemsCount > 0
            ? t('problems.studyPlans.solvedFraction', { solved: solvedCount, total: problemsCount })
            : t('problems.studyPlans.problemsCount', { count: problemsCount })}
        </span>
      )}
    </Stack>
  );
};

export default StudyPlanCounts;
