import { useTranslation } from 'react-i18next';
import { Stack, Typography } from '@mui/material';
import type { TestPassQuestion } from 'modules/testing/domain/entities/test-pass.types';
import { QuestionType } from 'modules/testing/domain/enums/question-type.enum';
import IconifyIcon from 'shared/components/base/IconifyIcon';

const kinds = {
  [QuestionType.SingleChoice]: ['mdi:radiobox-marked', 'single'],
  [QuestionType.MultipleChoice]: ['mdi:checkbox-multiple-marked-outline', 'multi'],
  [QuestionType.TextInput]: ['mdi:form-textbox', 'text'],
  [QuestionType.CodeInput]: ['mdi:code-tags', 'code'],
  [QuestionType.Conformity]: ['mdi:link-variant', 'match'],
  [QuestionType.Ordering]: ['mdi:format-list-numbered', 'order'],
  [QuestionType.Classification]: ['mdi:shape-outline', 'group'],
} as const;

export default function TestQuestionMeta({
  question,
  total,
}: {
  question: TestPassQuestion;
  total: number;
}) {
  const { t } = useTranslation();
  const [icon, kind] =
    kinds[question.type as keyof typeof kinds] ?? kinds[QuestionType.SingleChoice];
  const saved = question.answered;
  return (
    <Stack direction="row" alignItems="center" flexWrap="wrap" gap={1.25} color="text.secondary">
      <Stack
        direction="row"
        alignItems="baseline"
        gap={0.75}
        aria-label={t('tests.questionLabel', { index: question.number, total })}
        sx={{
          display: { xs: 'none', md: 'flex' },
          pr: 2,
          mr: 0.75,
          borderRight: 1,
          borderColor: 'divider',
        }}
      >
        <Typography variant="metric" color="primary.main" sx={{ fontSize: 27, lineHeight: 1 }}>
          {String(question.number).padStart(2, '0')}
        </Typography>
        <Typography variant="metric" sx={{ fontSize: 17 }}>
          / {total}
        </Typography>
      </Stack>
      <Stack direction="row" alignItems="center" gap={0.875}>
        <IconifyIcon icon={icon} sx={{ fontSize: 18, color: 'primary.main' }} />
        <Typography variant="body1" fontWeight={550}>
          {t('tests.kind.' + kind)}
        </Typography>
      </Stack>
      <Stack
        direction="row"
        alignItems="center"
        gap={0.75}
        sx={{ ml: 'auto', color: saved ? 'success.main' : 'text.secondary' }}
      >
        <IconifyIcon
          icon={saved ? 'mdi:check-circle-outline' : 'mdi:circle-outline'}
          sx={{ fontSize: 16 }}
        />
        <Typography variant="body2" sx={{ fontWeight: 500 }}>
          {t(saved ? 'tests.answerSaved' : 'tests.openLabel')}
        </Typography>
      </Stack>
    </Stack>
  );
}
