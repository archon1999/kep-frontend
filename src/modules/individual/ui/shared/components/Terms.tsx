import { useState } from 'react';
import { Link, Stack, Tooltip } from '@mui/material';
import type { Term } from '../../../domain';
import { useJournalText } from '../helpers/useJournalText';

export const Terms = ({
  terms,
  limit = terms.length,
  onMore,
}: {
  terms: Term[];
  limit?: number;
  onMore?: () => void;
}) => {
  const { t } = useJournalText();
  const [open, setOpen] = useState<string | null>(null);
  if (!terms.length) return null;
  return (
    <Stack
      direction="row"
      flexWrap="wrap"
      columnGap={2.25}
      rowGap={1}
      sx={{ mt: 1.5 }}
      aria-label={t('terms')}
    >
      {terms.slice(0, limit).map((term) => (
        <Tooltip
          key={term.name}
          arrow
          describeChild
          placement="top"
          title={term.meaning}
          open={open === term.name}
          disableTouchListener
          enterDelay={120}
          onOpen={() => setOpen(term.name)}
          onClose={() => setOpen((current) => (current === term.name ? null : current))}
        >
          <Link
            component="button"
            type="button"
            variant="body2"
            underline="none"
            onClick={() => setOpen(term.name)}
            onBlur={() => setOpen(null)}
            onKeyDown={(event) => {
              if (event.key === 'Escape') setOpen(null);
            }}
            sx={{
              position: 'relative',
              fontWeight: 500,
              pb: 0.65,
              '&::after': {
                content: '""',
                position: 'absolute',
                bottom: 0,
                left: '50%',
                transform: 'translateX(-50%)',
                width: 2,
                height: 2,
                borderRadius: '50%',
                bgcolor: 'currentColor',
                boxShadow: '-4px 0 currentColor, 4px 0 currentColor',
              },
            }}
          >
            {term.name}
          </Link>
        </Tooltip>
      ))}
      {terms.length > limit && (
        <Link
          component="button"
          type="button"
          color="text.secondary"
          underline="hover"
          onClick={onMore}
          aria-label={t('moreTerms', { n: terms.length - limit })}
          variant="body2"
          sx={{ position: 'relative', pb: 0.65 }}
        >
          +{terms.length - limit}
        </Link>
      )}
    </Stack>
  );
};
