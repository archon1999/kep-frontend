import { type ReactNode, useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link as RouterLink } from 'react-router-dom';
import { Box, ButtonBase, Chip, Collapse, Stack, Typography } from '@mui/material';
import { useAuth } from 'app/providers/AuthProvider';
import { getResourceById, resources } from 'app/routes/resources';
import { getDifficultyColor } from 'modules/problems/config/difficulty';
import { practiceHintIds } from 'modules/problems/config/practice-hints';
import type {
  ProblemDetail,
  SimilarProblem,
} from 'modules/problems/domain/entities/problem.entity';
import { groupPractice } from 'modules/problems/domain/utils/practice-guidance';
import IconifyIcon from 'shared/components/base/IconifyIcon';
import PracticeHints from './PracticeHints';
import ProblemSolutionPanel from './ProblemSolutionPanel';

interface SectionProps {
  title: string;
  icon: string;
  detail?: ReactNode;
  children: ReactNode;
}

function Section({ title, icon, detail, children }: SectionProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  return (
    <Box sx={{ '& + &': { borderTop: 1, borderColor: 'divider' } }}>
      <ButtonBase
        id={id}
        aria-expanded={open}
        aria-controls={open ? id + '-body' : undefined}
        onClick={() => setOpen(!open)}
        sx={{
          width: 1,
          gap: 1.25,
          px: 1.75,
          py: 1.25,
          minHeight: 50,
          textAlign: 'left',
          color: 'text.primary',
          '&:hover': { bgcolor: 'action.hover' },
          '&.Mui-focusVisible': {
            outline: '2px solid',
            outlineColor: 'primary.main',
            outlineOffset: -3,
          },
        }}
      >
        <IconifyIcon icon={icon} sx={{ color: 'primary.main', fontSize: 19, flexShrink: 0 }} />
        <Typography component="span" variant="body2" fontWeight={600} sx={{ flex: 1, minWidth: 0 }}>
          {title}
        </Typography>
        {detail != null && (
          <Box
            component="span"
            sx={{
              color: 'text.secondary',
              display: 'inline-flex',
              alignItems: 'center',
              fontSize: 13,
              fontWeight: 500,
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {detail}
          </Box>
        )}
        <IconifyIcon
          icon="mdi:chevron-down"
          sx={{
            fontSize: 18,
            color: 'text.secondary',
            transform: open ? 'rotate(180deg)' : 'none',
            transition: 'transform 150ms ease',
          }}
        />
      </ButtonBase>
      <Collapse in={open} timeout={160} unmountOnExit>
        <Box
          role="region"
          aria-labelledby={id}
          id={id + '-body'}
          sx={{ px: 1.75, pb: 1.75, pt: 0.25, minWidth: 0 }}
        >
          {children}
        </Box>
      </Collapse>
    </Box>
  );
}

function PracticeLink({ item }: { item: SimilarProblem }) {
  const { t } = useTranslation();
  const status = item.hasSolved
    ? t('problems.detail.solved')
    : item.hasAttempted
      ? t('problems.statusUnsolved')
      : '';
  return (
    <Stack
      component={RouterLink}
      to={getResourceById(resources.Problem, item.id)}
      direction="row"
      alignItems="center"
      gap={1}
      sx={{
        minHeight: 40,
        py: 0.75,
        px: 0.75,
        mx: -0.75,
        textDecoration: 'none',
        color: 'inherit',
        borderRadius: 1,
        '&:hover, &:focus-visible': { bgcolor: 'action.hover', color: 'primary.main' },
      }}
    >
      <Typography
        variant="caption"
        color="text.secondary"
        sx={{ fontVariantNumeric: 'tabular-nums', minWidth: '4.5ch' }}
      >
        {item.id}
      </Typography>
      <Typography
        variant="body2"
        fontWeight={500}
        sx={{ flex: 1, minWidth: 0, overflowWrap: 'anywhere' }}
      >
        {item.title}
      </Typography>
      {status && (
        <Box
          component="span"
          title={status}
          aria-label={status}
          role="img"
          sx={{ display: 'inline-flex', color: item.hasSolved ? 'success.main' : 'warning.main' }}
        >
          <IconifyIcon icon={item.hasSolved ? 'mdi:check-circle-outline' : 'mdi:clock-outline'} />
        </Box>
      )}
      {(item.problemRating || item.difficultyTitle) && (
        <Chip
          label={item.problemRating || item.difficultyTitle}
          title={item.difficultyTitle}
          size="small"
          variant="status"
          color={getDifficultyColor(item.difficulty)}
          sx={{ fontVariantNumeric: 'tabular-nums', flexShrink: 0 }}
        />
      )}
      <IconifyIcon
        icon="mdi:chevron-right"
        sx={{ fontSize: 16, color: 'text.disabled', flexShrink: 0 }}
      />
    </Stack>
  );
}

interface Props {
  problem: ProblemDetail;
  editorLang?: string;
  onUnlock: () => Promise<void>;
}

export default function ProblemResources({ problem, editorLang, onUnlock }: Props) {
  const { t } = useTranslation();
  const { currentUser } = useAuth();
  const tags = problem.tags ?? [];
  const topics = problem.topics ?? [];
  const similar = problem.similarProblems ?? [];
  const solved = similar.filter((item) => item.hasSolved).length;
  const total = tags.length + topics.length;
  const hasHints = practiceHintIds.has(problem.id);
  if (!total && !similar.length && !hasHints && !problem.hasSolution) return null;

  return (
    <Box
      sx={{
        border: 1,
        borderColor: 'divider',
        borderRadius: 2,
        bgcolor: 'background.paper',
        overflow: 'hidden',
        minWidth: 0,
      }}
    >
      {total > 0 && (
        <Section
          title={t('problems.detail.tagsTopics')}
          icon="mdi:tag-multiple-outline"
          detail={total}
        >
          <Stack direction="column" gap={1.25}>
            {(
              [
                ['tags', tags, t('problems.tags')],
                ['topic', topics, t('problems.detail.topics')],
              ] as const
            ).map(
              ([param, items, title]) =>
                items.length > 0 && (
                  <Stack key={param} direction="row" alignItems="center" flexWrap="wrap" gap={0.75}>
                    <Typography variant="caption" color="text.secondary" sx={{ mr: 0.5 }}>
                      {title}
                    </Typography>
                    {items.map((item) => (
                      <Chip
                        key={item.id}
                        label={item.name}
                        clickable
                        component={RouterLink}
                        to={{ pathname: resources.Problems, search: '?' + param + '=' + item.id }}
                        variant="outlined"
                        size="small"
                        color={param === 'topic' ? 'primary' : 'default'}
                        sx={{
                          height: 'auto',
                          minHeight: 28,
                          maxWidth: 1,
                          '& .MuiChip-label': { whiteSpace: 'normal', overflowWrap: 'anywhere' },
                        }}
                      />
                    ))}
                  </Stack>
                ),
            )}
          </Stack>
        </Section>
      )}
      {hasHints && (
        <Section title={t('problems.detail.practiceHints')} icon="mdi:compass-outline" detail={2}>
          <PracticeHints key={problem.id} problemId={problem.id} />
        </Section>
      )}
      {similar.length > 0 && (
        <Section
          title={t('problems.detail.similarProblems')}
          icon="mdi:source-branch"
          detail={
            solved
              ? t('problems.detail.practiceSolved', { count: solved, total: similar.length })
              : similar.length
          }
        >
          <Stack direction="column" gap={1}>
            {groupPractice(problem.problemRating, similar).map(({ key, items }) => (
              <Box key={key}>
                {key !== 'other' && (
                  <Typography variant="caption" color="text.secondary" fontWeight={600}>
                    {t(`problems.detail.practiceLevel.${key}`)}
                  </Typography>
                )}
                {items.map((item) => (
                  <PracticeLink key={item.id} item={item} />
                ))}
              </Box>
            ))}
          </Stack>
        </Section>
      )}
      {problem.hasSolution && (
        <Section
          title={t('problems.detail.solution')}
          icon="mdi:lightbulb-on-outline"
          detail={
            !currentUser || !problem.userInfo?.canViewSolution ? (
              <IconifyIcon icon="mdi:lock-outline" sx={{ fontSize: 16 }} />
            ) : undefined
          }
        >
          <ProblemSolutionPanel problem={problem} editorLang={editorLang} onUnlock={onUnlock} />
        </Section>
      )}
    </Box>
  );
}
