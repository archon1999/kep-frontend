import { useState } from 'react';
import { Alert, Box, Button, Stack, Typography } from '@mui/material';
import {
  type DraftValues,
  type FieldChoices,
  reconcileDraft,
  valueAt,
} from '../../../../domain/utils/draftChanges';
import { Section, useLabels } from './FormParts';
import { displayText } from './StudioTools';

export default function RevisionConflict({
  base,
  local,
  latest,
  version,
  accept,
}: {
  base: DraftValues;
  local: DraftValues;
  latest: DraftValues;
  version: number;
  accept: (draft: DraftValues) => void;
}) {
  const l = useLabels();
  const [choices, setChoices] = useState<FieldChoices>({});
  const { merged, overlaps } = reconcileDraft(base, local, latest, choices);
  return (
    <Section title={l('concurrentChanges')}>
      <Alert severity="info">{l(overlaps.length ? 'chooseChanges' : 'independentChanges')}</Alert>
      {overlaps.map((key) => (
        <Stack gap={1} key={key}>
          <Typography variant="subtitle2">
            {l(key.split('.')[0])} {key.includes('.') && '· ' + key.split('.')[1].toUpperCase()}
          </Typography>
          <Box sx={{ display: 'grid', gap: 1, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } }}>
            {(['local', 'latest'] as const).map((side) => (
              <Stack
                key={side}
                gap={1}
                sx={{
                  border: 1,
                  borderColor: choices[key] === side ? 'primary.main' : 'divider',
                  p: 1.5,
                  minWidth: 0,
                }}
              >
                <Typography variant="caption">
                  {side === 'local' ? l('yourEdit') : l('savedRevision') + ' · v' + version}
                </Typography>
                <Box
                  component="pre"
                  sx={{
                    m: 0,
                    whiteSpace: 'pre-wrap',
                    overflowWrap: 'anywhere',
                    maxHeight: 200,
                    overflow: 'auto',
                    fontSize: 12,
                  }}
                >
                  {displayText(valueAt(side === 'local' ? local : latest, key)) || '—'}
                </Box>
                <Button
                  size="small"
                  variant={choices[key] === side ? 'contained' : 'outlined'}
                  aria-pressed={choices[key] === side}
                  onClick={() => setChoices({ ...choices, [key]: side })}
                >
                  {l(side === 'local' ? 'keepLocal' : 'keepLatest')}
                </Button>
              </Stack>
            ))}
          </Box>
        </Stack>
      ))}
      <Button
        variant="contained"
        disabled={overlaps.some((key) => !choices[key])}
        onClick={() => accept(merged)}
      >
        {l('continueEditing')}
      </Button>
    </Section>
  );
}
