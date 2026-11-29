import { useTranslation } from 'react-i18next';
import { Button } from '@mui/material';
import { useStudyPlanKeys } from 'modules/problems/application/queries';
import type { StudyPlanDetail } from 'modules/problems/domain/entities/problem.entity';
import KepcoinSpendConfirm from 'shared/components/common/KepcoinSpendConfirm';
import { useSWRConfig } from 'swr';

const StudyPlanPurchaseButton = ({
  plan,
  onPurchased,
}: {
  plan: Pick<StudyPlanDetail, 'id' | 'kepcoinValue'>;
  onPurchased?: () => void;
}) => {
  const { t } = useTranslation();
  const { mutate } = useSWRConfig();
  const keys = useStudyPlanKeys(plan.id);
  const refresh = async () => {
    await Promise.allSettled([mutate(keys.detail), mutate(keys.list)]);
    onPurchased?.();
  };

  return (
    <KepcoinSpendConfirm
      value={plan.kepcoinValue}
      purchaseUrl={`/api/study-plans/${plan.id}/purchase/`}
      onSuccess={refresh}
    >
      <Button variant="contained">{t('problems.studyPlans.purchase')}</Button>
    </KepcoinSpendConfirm>
  );
};

export default StudyPlanPurchaseButton;
