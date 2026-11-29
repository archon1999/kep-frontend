import { useTranslation } from 'react-i18next';
import { Chip } from '@mui/material';
import type { StudyPlanListItem } from 'modules/problems/domain/entities/problem.entity';
import IconifyIcon from 'shared/components/base/IconifyIcon';

const StudyPlanCounts = ({
  daysCount,
  problemsCount,
}: Pick<StudyPlanListItem, 'daysCount' | 'problemsCount'>) => {
  const { t } = useTranslation();

  return (
    <>
      {daysCount != null && (
        <Chip
          component="span"
          variant="status"
          size="small"
          icon={<IconifyIcon icon="mdi:calendar-blank-outline" aria-hidden />}
          label={t('problems.studyPlans.daysCount', { count: daysCount })}
        />
      )}
      {problemsCount != null && (
        <Chip
          component="span"
          variant="status"
          size="small"
          color="primary"
          icon={<IconifyIcon icon="mdi:format-list-checks" aria-hidden />}
          label={t('problems.studyPlans.problemsCount', { count: problemsCount })}
        />
      )}
    </>
  );
};

export default StudyPlanCounts;
