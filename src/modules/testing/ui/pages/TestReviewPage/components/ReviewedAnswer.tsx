import { useTranslation } from 'react-i18next';
import { Link as RouterLink } from 'react-router';
import { Box, Chip, Link, Stack, Typography } from '@mui/material';
import type { ReviewedQuestion } from 'modules/testing/domain/entities/test-review.types';
import { QuestionType } from 'modules/testing/domain/enums/question-type.enum';
import { reviewStatus } from 'modules/testing/domain/utils/test-review';
import QuestionHeader from 'modules/testing/ui/shared/components/QuestionHeader';
import IconifyIcon from 'shared/components/base/IconifyIcon';

const tones = { correct: 'success', incorrect: 'error', skipped: 'default' } as const;

const AnswerText = ({
  values,
  label,
  code = false,
}: {
  values: string[];
  label: string;
  code?: boolean;
}) => (
  <Stack gap={0.75} sx={{ minWidth: 0 }}>
    <Typography variant="label" color="text.secondary">
      {label}
    </Typography>
    {values.map((value, i) => (
      <Typography
        key={i}
        component={code ? 'pre' : 'div'}
        sx={{
          m: 0,
          p: 1.5,
          bgcolor: 'action.hover',
          whiteSpace: code ? 'pre' : 'pre-wrap',
          fontFamily: code ? 'monospace' : undefined,
          overflowX: 'auto',
          fontSize: code ? '0.9rem' : '1rem',
          lineHeight: 1.65,
        }}
      >
        {value}
      </Typography>
    ))}
  </Stack>
);

const ReviewedAnswer = ({
  item,
  total,
  trainingUrl,
}: {
  item: ReviewedQuestion;
  total: number;
  trainingUrl?: string;
}) => {
  const { t } = useTranslation();
  const state = reviewStatus(item);
  const code = item.type === QuestionType.CodeInput || item.type === QuestionType.Problem;
  return (
    <Stack
      component="article"
      gap={2.25}
      aria-labelledby={'answer-' + item.number}
      sx={{
        minWidth: 0,
        overflowWrap: 'anywhere',
        py: { xs: 3, md: 4 },
        borderTop: '1px solid var(--kep-line)',
      }}
    >
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        gap={1}
        flexWrap="wrap"
      >
        <Typography
          component="h2"
          id={'answer-' + item.number}
          variant="label"
          color="text.secondary"
        >
          {t('tests.questionLabel', { index: item.number, total })}
        </Typography>
        <Chip size="small" color={tones[state]} label={t(`tests.review.${state}`)} />
      </Stack>
      {trainingUrl && item.lesson && !item.correct && (
        <Link
          component={RouterLink}
          to={trainingUrl + '&lesson=' + item.lesson}
          variant="body2"
          sx={{ alignSelf: 'start' }}
        >
          {t('individual.reviewLessons')} · {t('individual.lesson', { number: item.lesson })} →
        </Link>
      )}
      {item.revised && (
        <Typography variant="body2" color="text.secondary">
          {t('tests.review.revised')}
        </Typography>
      )}
      <QuestionHeader question={item} />
      {item.options.length > 0 ? (
        <Stack component="ul" gap={0.75} sx={{ listStyle: 'none', p: 0, m: 0 }}>
          {item.options.map((option, i) => {
            const tone = option.correct
              ? 'success.main'
              : option.selected
                ? 'error.main'
                : 'text.secondary';
            return (
              <Stack
                key={i}
                component="li"
                direction="row"
                alignItems="center"
                flexWrap="wrap"
                gap={1.25}
                sx={{
                  py: 1.25,
                  px: 1.5,
                  border: '1px solid',
                  borderColor: option.correct || option.selected ? tone : 'divider',
                  bgcolor: option.correct || option.selected ? 'action.hover' : 'transparent',
                }}
              >
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1.25,
                    flex: '1 1 13rem',
                    minWidth: 0,
                  }}
                >
                  <Typography
                    aria-hidden
                    color={tone}
                    variant="metric"
                    sx={{ minWidth: 19, fontSize: 16 }}
                  >
                    {String.fromCharCode(65 + i)}
                  </Typography>
                  <Typography sx={{ whiteSpace: 'pre-wrap', minWidth: 0 }}>
                    {option.text}
                  </Typography>
                </Box>
                {(option.correct || option.selected) && (
                  <Stack direction="row" alignItems="center" gap={0.6} color={tone}>
                    <IconifyIcon
                      icon={
                        option.correct ? 'mdi:check-circle-outline' : 'mdi:close-circle-outline'
                      }
                      sx={{ fontSize: 18 }}
                      aria-hidden
                    />
                    <Typography variant="caption" fontWeight={600}>
                      {t(
                        option.correct
                          ? option.selected
                            ? 'tests.review.yoursCorrect'
                            : 'tests.review.expected'
                          : 'tests.review.yours',
                      )}
                    </Typography>
                  </Stack>
                )}
              </Stack>
            );
          })}
        </Stack>
      ) : (
        <Stack gap={1.5}>
          {item.submitted.length > 0 && (
            <AnswerText values={item.submitted} label={t('tests.review.yours')} code={code} />
          )}
          {item.expected.length > 0 && (
            <AnswerText
              values={item.expected}
              label={t(
                item.type === QuestionType.TextInput
                  ? 'tests.review.accepted'
                  : 'tests.review.expected',
              )}
            />
          )}
          {item.example && (
            <AnswerText values={[item.example]} label={t('tests.review.example')} code />
          )}
        </Stack>
      )}
      {item.explanation ? (
        <Stack
          gap={0.75}
          sx={{ borderInlineStart: '3px solid', borderColor: 'primary.main', pl: 2, py: 0.25 }}
        >
          <Typography variant="label" color="primary.main">
            {t('tests.review.why')}
          </Typography>
          <Typography sx={{ lineHeight: 1.75, whiteSpace: 'pre-wrap' }}>
            {item.explanation}
          </Typography>
        </Stack>
      ) : (
        <Typography variant="body2" color="text.secondary">
          {t('tests.review.missing')}
        </Typography>
      )}
    </Stack>
  );
};
export default ReviewedAnswer;
