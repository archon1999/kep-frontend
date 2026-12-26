import { useTranslation } from 'react-i18next';
import { Link as RouterLink } from 'react-router';
import { Box, IconButton, Link, Stack, Tooltip, Typography } from '@mui/material';
import type { ReviewedQuestion } from 'modules/testing/domain/entities/test-review.types';
import { QuestionType } from 'modules/testing/domain/enums/question-type.enum';
import { compareAnswers, reviewStatus } from 'modules/testing/domain/utils/test-review';
import QuestionHeader from 'modules/testing/ui/shared/components/QuestionHeader';
import IconifyIcon from 'shared/components/base/IconifyIcon';
import { type ReviewModel, reviewTones } from './ReviewNavigation';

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
    <Typography variant="body2" fontWeight={600} color="text.secondary">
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
  review,
}: {
  item: ReviewedQuestion;
  total: number;
  trainingUrl?: string;
  review: ReviewModel;
}) => {
  const { t } = useTranslation();
  const state = reviewStatus(item);
  const { index, visible, linkTo } = review;
  const comparison = compareAnswers(item);
  const tone = reviewTones[state];
  const code = item.type === QuestionType.CodeInput || item.type === QuestionType.Problem;
  return (
    <Stack
      component="article"
      gap={2.25}
      aria-labelledby={'answer-' + item.number}
      sx={{
        minWidth: 0,
        overflowWrap: 'anywhere',
        '--test-prompt-size': { xs: '1.125rem', sm: '1.375rem' },
        '--test-prompt-weight': 600,
      }}
    >
      <Stack direction="row" alignItems="center" gap={1.5} flexWrap="wrap">
        <Stack
          component="h2"
          id={'answer-' + item.number}
          direction="row"
          alignItems="baseline"
          gap={0.75}
          aria-label={t('tests.questionLabel', { index: item.number, total })}
          sx={{ m: 0 }}
        >
          <Typography
            component="span"
            variant="metric"
            color="primary.main"
            sx={{ fontSize: 27, lineHeight: 1 }}
          >
            {String(item.number).padStart(2, '0')}
          </Typography>
          <Typography
            component="span"
            variant="metric"
            color="text.secondary"
            sx={{ fontSize: 17 }}
          >
            / {total}
          </Typography>
        </Stack>
        <Stack direction="row" gap={0.75} color={tone.color} alignItems="center">
          <IconifyIcon icon={tone.icon} sx={{ fontSize: 19 }} />
          <Typography variant="body1" fontWeight={600}>
            {t('tests.review.' + state)}
          </Typography>
        </Stack>
        <Stack direction="row" gap={0.75} sx={{ ml: 'auto' }}>
          {[-1, 1].map((step) => {
            const next = visible[index + step];
            const label = t(step < 0 ? 'tests.previous' : 'tests.next');
            return (
              <Tooltip key={step} title={label}>
                <span>
                  <IconButton
                    component={RouterLink}
                    aria-label={label}
                    disabled={!next}
                    to={linkTo(next?.number ?? item.number)}
                    sx={{
                      width: 40,
                      height: 40,
                      border: 1,
                      borderColor: 'divider',
                      color: 'text.primary',
                    }}
                  >
                    <IconifyIcon
                      icon={step < 0 ? 'mdi:chevron-left' : 'mdi:chevron-right'}
                      sx={{ fontSize: 24 }}
                    />
                  </IconButton>
                </span>
              </Tooltip>
            );
          })}
        </Stack>
      </Stack>
      {item.revised && (
        <Typography variant="body2" color="text.secondary">
          {t('tests.review.revised')}
        </Typography>
      )}
      <QuestionHeader question={item} />
      {comparison ? (
        <Stack gap={0} sx={{ borderBottom: 1, borderColor: 'divider' }}>
          {comparison.map((row, i) => (
            <Box
              key={i}
              sx={{
                display: 'grid',
                alignItems: 'start',
                gridTemplateColumns: {
                  xs: 'minmax(0,1fr)',
                  sm:
                    item.type === QuestionType.Ordering
                      ? '32px minmax(0,1fr)'
                      : 'minmax(0,1.1fr) minmax(0,1fr)',
                },
                gap: { xs: 0.75, sm: 2 },
                py: 1.65,
                borderTop: 1,
                borderColor: 'divider',
              }}
            >
              <Typography
                variant={item.type === QuestionType.Ordering ? 'metric' : 'body1'}
                sx={{
                  fontSize: item.type === QuestionType.Ordering ? 18 : 16,
                  fontWeight: 500,
                  lineHeight: 1.55,
                }}
              >
                {row.label}
              </Typography>
              <Stack gap={0.75} sx={{ minWidth: 0 }}>
                {!row.matches && row.mine !== undefined && (
                  <Stack direction="row" alignItems="flex-start" gap={1} color="error.main">
                    <IconifyIcon
                      icon="mdi:close-circle-outline"
                      sx={{ fontSize: 18, mt: '3px', flexShrink: 0 }}
                    />
                    <Typography>
                      <Box component="span" sx={{ fontSize: '0.875rem', mr: 0.875 }}>
                        {t('tests.review.yours')} ·
                      </Box>
                      {row.mine}
                    </Typography>
                  </Stack>
                )}
                <Stack direction="row" alignItems="flex-start" gap={1} color="success.main">
                  <IconifyIcon
                    icon="mdi:check-circle-outline"
                    sx={{ fontSize: 18, mt: '3px', flexShrink: 0 }}
                  />
                  <Typography>
                    {!row.matches && (
                      <Box component="span" sx={{ fontSize: '0.875rem', mr: 0.875 }}>
                        {t('tests.review.expected')} ·
                      </Box>
                    )}
                    {row.expected}
                  </Typography>
                </Stack>
              </Stack>
            </Box>
          ))}
        </Stack>
      ) : item.options.length > 0 ? (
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
                    <Typography variant="body2" fontWeight={600}>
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
        <Stack
          gap={1.5}
          direction={{ xs: 'column', sm: code ? 'column' : 'row' }}
          sx={{ '& > *': { flex: 1 } }}
        >
          {item.submitted.length > 0 && (
            <AnswerText values={item.submitted} label={t('tests.review.yours')} code={code} />
          )}
          {item.expected.length > 0 &&
            (!item.correct || item.expected.join('\n') !== item.submitted.join('\n')) && (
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
          <Typography variant="body1" fontWeight={650} color="primary.main">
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
      {trainingUrl && item.lesson && !item.correct && (
        <Link
          component={RouterLink}
          to={trainingUrl + '&lesson=' + item.lesson}
          underline="hover"
          variant="body1"
          sx={{
            alignSelf: 'start',
            display: 'inline-flex',
            gap: 1,
            alignItems: 'center',
            fontWeight: 550,
          }}
        >
          <IconifyIcon icon="mdi:book-open-page-variant-outline" width={20} />
          {t('individual.reviewLessons')} · {t('individual.lesson', { number: item.lesson })} →
        </Link>
      )}
    </Stack>
  );
};
export default ReviewedAnswer;
