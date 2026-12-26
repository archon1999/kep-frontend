import { useState } from 'react';
import { Tooltip } from '@mui/material';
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
    <div className="ij-terms" aria-label={t('terms')}>
      {terms.slice(0, limit).map((term) => (
        <Tooltip
          arrow
          describeChild
          placement="top"
          key={term.name}
          title={term.meaning}
          open={open === term.name}
          disableTouchListener
          enterDelay={120}
          onOpen={() => setOpen(term.name)}
          onClose={() => setOpen((current) => (current === term.name ? null : current))}
          slotProps={{ tooltip: { sx: { fontSize: 13, lineHeight: 1.55, p: 1.5, maxWidth: 310 } } }}
        >
          <button
            type="button"
            className="ij-term"
            onClick={() => setOpen(term.name)}
            onBlur={() => setOpen(null)}
            onKeyDown={(event) => {
              if (event.key === 'Escape') setOpen(null);
            }}
          >
            {term.name}
          </button>
        </Tooltip>
      ))}
      {terms.length > limit && (
        <button
          className="ij-more"
          type="button"
          onClick={onMore}
          aria-label={t('moreTerms', { n: terms.length - limit })}
        >
          +{terms.length - limit}
        </button>
      )}
    </div>
  );
};
