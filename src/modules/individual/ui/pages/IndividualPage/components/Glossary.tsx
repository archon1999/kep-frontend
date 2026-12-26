import { useState } from 'react';
import { Box, InputAdornment, Typography } from '@mui/material';
import { contentGridSx, contentInsetSx } from 'app/theme/styles/content';
import { type Term, findTerms } from 'modules/individual/domain';
import { Count, useJournalText } from 'modules/individual/ui/shared';
import SearchTextField from 'shared/components/common/SearchTextField';

function Highlight({ text, query }: { text: string; query: string }) {
  const words = query.split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  if (!words.length) return <>{text}</>;
  const expression = new RegExp('(' + words.join('|') + ')', 'giu');
  return (
    <>
      {text.split(expression).map((part, i) =>
        i % 2 ? (
          <Box
            component="mark"
            key={i}
            sx={{ bgcolor: 'action.selected', color: 'primary.main', fontWeight: 700 }}
          >
            {part}
          </Box>
        ) : (
          part
        ),
      )}
    </>
  );
}

export function Glossary({ terms }: { terms: Term[] }) {
  const { t } = useJournalText();
  const [query, setQuery] = useState('');
  const matches = findTerms(terms, query);
  return (
    <>
      <Box
        sx={{ ...contentInsetSx, borderBottom: 1, borderColor: 'divider', py: { xs: 2, md: 2.5 } }}
      >
        <SearchTextField
          fullWidth
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t('search')}
          onClear={() => setQuery('')}
          onKeyDown={(event) => {
            if (event.key === 'Escape') setQuery('');
          }}
          slotProps={{
            htmlInput: { maxLength: 100 },
            input: {
              endAdornment: query ? (
                <InputAdornment position="end">
                  <Box
                    component="span"
                    aria-live="polite"
                    aria-label={t('matches')}
                    sx={{ mr: 0.75 }}
                  >
                    <Count value={matches.length} />
                  </Box>
                </InputAdornment>
              ) : null,
            },
          }}
        />
      </Box>
      {!matches.length && (
        <Typography sx={contentInsetSx} role="status">
          {t('empty')}
        </Typography>
      )}
      <Box
        component="dl"
        sx={{
          ...contentGridSx,
          m: 0,
          gridTemplateColumns: {
            xs: 'minmax(0,1fr)',
            sm: matches.length === 1 ? 'minmax(0,1fr)' : 'repeat(2,minmax(0,1fr))',
          },
        }}
      >
        {matches.map((term) => (
          <Box key={term.name} sx={contentInsetSx}>
            <Typography
              component="dt"
              fontWeight={600}
              color="primary.main"
              sx={{ mb: 1, overflowWrap: 'anywhere' }}
            >
              <Highlight text={term.name} query={query} />
            </Typography>
            <Typography
              component="dd"
              variant="body2"
              color="text.secondary"
              sx={{ m: 0, lineHeight: 1.7, overflowWrap: 'anywhere' }}
            >
              <Highlight text={term.meaning} query={query} />
            </Typography>
          </Box>
        ))}
      </Box>
    </>
  );
}
