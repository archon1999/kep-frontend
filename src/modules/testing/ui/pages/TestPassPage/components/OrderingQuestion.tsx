import { useTranslation } from 'react-i18next';
import { Stack, Typography, useMediaQuery, useTheme } from '@mui/material';
import { TestPassQuestion } from 'modules/testing/domain/entities/test-pass.types';
import QuestionHeader from 'modules/testing/ui/shared/components/QuestionHeader';
import SortableList from './SortableList';

interface OrderingQuestionProps {
  question: TestPassQuestion;
  showHint?: boolean;
  ordering: string[];
  onChange: (items: string[]) => void;
}

const OrderingQuestion = ({
  showHint = true,
  question,
  ordering,
  onChange,
}: OrderingQuestionProps) => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isSmallScreen = useMediaQuery(theme.breakpoints.down('sm'));
  const isTouchDevice = useMediaQuery('(pointer: coarse)');

  return (
    <Stack direction="column" spacing={3}>
      <QuestionHeader question={question} />
      <Stack spacing={1.5}>
        {showHint && (
          <Typography variant="body2" color="text.secondary">
            {t(isSmallScreen || isTouchDevice ? 'tests.reorderTouchHint' : 'tests.reorderHint')}
          </Typography>
        )}
        <SortableList items={ordering} onChange={onChange} />
      </Stack>
    </Stack>
  );
};

export default OrderingQuestion;
