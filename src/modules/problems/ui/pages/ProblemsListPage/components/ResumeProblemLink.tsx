import { useTranslation } from 'react-i18next';
import { Link as RouterLink } from 'react-router';
import { Box, Stack, Typography } from '@mui/material';
import { getResourceById, resources } from 'app/routes/resources';
import { type ResumeProblem, Verdicts } from 'modules/problems/domain/entities/problem.entity';
import IconifyIcon from 'shared/components/base/IconifyIcon';
import AttemptVerdict from 'shared/components/problems/AttemptVerdict';

interface ResumeProblemLinkProps {
  problem: ResumeProblem;
  language?: string;
}

const ResumeProblemLink = ({ problem, language }: ResumeProblemLinkProps) => {
  const { t } = useTranslation();
  const { id, title, lang, verdict } = problem;
  const verdictName = verdict === Verdicts.PartialSolution ? 'partial' : Verdicts[verdict];
  const verdictKey = verdictName[0].toLowerCase() + verdictName.slice(1);

  return (
    <Box
      component={RouterLink}
      to={getResourceById(resources.Problem, id)}
      state={{ resume: { id, lang } }}
      sx={{
        display: 'grid',
        gridTemplateColumns: {
          xs: '20px minmax(0, 1fr) auto',
          sm: '20px minmax(0, 1fr) auto auto',
        },
        alignItems: 'center',
        columnGap: 1.25,
        rowGap: 0.75,
        px: 'var(--kep-content-inset)',
        py: 1.5,
        color: 'primary.main',
        textDecoration: 'none',
        borderBottom: '1px solid var(--kep-line)',
        '&:hover, &:focus-visible': { bgcolor: 'action.hover' },
        '&:focus-visible': { outline: '2px solid currentColor', outlineOffset: -2 },
      }}
    >
      <IconifyIcon icon="mdi:code-tags" width={20} height={20} />
      <Typography
        variant="subtitle1"
        color="text.primary"
        fontWeight={600}
        title={title}
        sx={{
          gridColumn: { xs: '2 / -1', sm: '2' },
          display: '-webkit-box',
          WebkitBoxOrient: 'vertical',
          WebkitLineClamp: 2,
          overflow: 'hidden',
          overflowWrap: 'anywhere',
          lineHeight: 1.35,
        }}
      >
        {id}. {title}
      </Typography>
      <Stack
        direction="row"
        spacing={1}
        alignItems="center"
        minWidth={0}
        sx={{ gridColumn: { xs: '2', sm: '3' } }}
      >
        <Typography variant="caption" color="text.secondary" noWrap title={language}>
          {language ?? lang.toUpperCase()}
        </Typography>
        <AttemptVerdict
          verdict={verdict}
          title={t(`problems.attempts.verdictTitles.${verdictKey}`)}
          size="small"
          sx={{ height: 21, fontWeight: 600, flexShrink: 0 }}
        />
      </Stack>
      <Typography
        component="span"
        variant="body2"
        fontWeight={600}
        sx={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 0.5,
          fontSize: { xs: 12, sm: 14 },
          ml: { sm: 1 },
          whiteSpace: 'nowrap',
        }}
      >
        {t('problems.resumeProblem')}
        <IconifyIcon icon="mdi:arrow-right" width={17} height={17} />
      </Typography>
    </Box>
  );
};

export default ResumeProblemLink;
