import { useTranslation } from 'react-i18next';
import { Link as RouterLink } from 'react-router';
import { Box, Stack, Typography, alpha } from '@mui/material';
import { getResourceById, resources } from 'app/routes/resources';
import type { ResumeProblem } from 'modules/problems/domain/entities/problem.entity';
import IconifyIcon from 'shared/components/base/IconifyIcon';
import { verdictShortTitle } from 'shared/components/problems/attemptVerdict.utils';

interface ResumeProblemLinkProps {
  problem: ResumeProblem;
  language?: string;
}

const ResumeProblemLink = ({ problem, language }: ResumeProblemLinkProps) => {
  const { t } = useTranslation();
  const { id, title, lang, verdict } = problem;

  return (
    <Box
      component={RouterLink}
      to={getResourceById(resources.Problem, id)}
      state={{ resume: { id, lang } }}
      sx={(theme) => ({
        display: 'flex',
        alignItems: 'center',
        gap: { xs: 1.25, sm: 1.75 },
        px: 'var(--kep-content-inset)',
        py: 1.75,
        color: 'primary.main',
        textDecoration: 'none',
        borderBottom: '1px solid var(--kep-line)',
        background: `linear-gradient(105deg, ${alpha(theme.palette.primary.main, 0.1)}, transparent)`,
        '&:hover, &:focus-visible': { bgcolor: 'action.hover' },
        '&:focus-visible': { outline: '2px solid currentColor', outlineOffset: -2 },
      })}
    >
      <Box
        sx={{
          display: 'grid',
          placeItems: 'center',
          borderRadius: '50%',
          flexShrink: 0,
          width: 36,
          height: 36,
          bgcolor: 'primary.main',
          color: 'primary.contrastText',
        }}
      >
        <IconifyIcon icon="mdi:play" width={23} height={23} />
      </Box>
      <Stack direction="column" spacing={0.25} minWidth={0} flex={1}>
        <Typography
          variant="subtitle1"
          color="text.primary"
          fontWeight={600}
          title={title}
          sx={{
            display: '-webkit-box',
            WebkitBoxOrient: 'vertical',
            WebkitLineClamp: { xs: 2, sm: 1 },
            overflow: 'hidden',
            overflowWrap: 'anywhere',
            lineHeight: 1.35,
          }}
        >
          {id}. {title}
        </Typography>
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ display: 'flex', flexWrap: 'wrap', columnGap: 1.25, overflowWrap: 'anywhere' }}
        >
          <Box
            component="span"
            sx={{ display: { sm: 'none' }, color: 'primary.main', fontWeight: 600 }}
          >
            {t('problems.resumeProblem')}
          </Box>
          <Box component="span" sx={{ display: 'inline-block' }}>
            {language ?? lang.toUpperCase()} · {verdictShortTitle[verdict]}
          </Box>
        </Typography>
      </Stack>
      <Typography variant="body2" fontWeight={600} sx={{ display: { xs: 'none', sm: 'block' } }}>
        {t('problems.resumeProblem')}
      </Typography>
      <IconifyIcon
        icon="mdi:arrow-right"
        width={20}
        height={20}
        sx={{ flexShrink: 0, '@media (max-width: 359px)': { display: 'none' } }}
      />
    </Box>
  );
};

export default ResumeProblemLink;
