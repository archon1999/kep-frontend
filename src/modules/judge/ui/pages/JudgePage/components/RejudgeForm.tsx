import { useState } from 'react';
import { Alert, Button, Stack, TextField, Typography } from '@mui/material';
import { rejudge, rejudgeTarget } from '../../../../application';
import type { Item, RejudgeAttempt } from '../../../../domain';
import { Section, useLabels } from './FormParts';
import type { Run } from './StudioTools';

export default function RejudgeForm({
  item,
  update,
  run,
  busy,
}: {
  item: Item;
  update: (item: Item) => Promise<void>;
  run: Run;
  busy: boolean;
}) {
  const l = useLabels();
  const [number, setNumber] = useState('');
  const [reason, setReason] = useState('');
  const [target, setTarget] = useState<RejudgeAttempt | null>(null);
  const [queued, setQueued] = useState<number | null>(null);
  const valid = /^[1-9]\d{0,9}$/.test(number) && Number(number) <= 2147483647;
  return (
    <Section title={l('rejudge')} collapsible>
      <Stack
        component="form"
        gap={1.5}
        onSubmit={(event) => {
          event.preventDefault();
          if (!valid || busy) return;
          run(async () => {
            setQueued(null);
            setTarget(null);
            const found = await rejudgeTarget(item.id, Number(number));
            setTarget(found);
          });
        }}
      >
        <TextField
          label={l('attemptNumber')}
          value={number}
          disabled={busy}
          size="small"
          slotProps={{ htmlInput: { inputMode: 'numeric', maxLength: 10 } }}
          onChange={(event) => {
            setNumber(event.target.value);
            setTarget(null);
            setReason('');
            setQueued(null);
          }}
        />
        <Button type="submit" variant="outlined" disabled={!valid || busy}>
          {l('findAttempt')}
        </Button>
      </Stack>
      {target && (
        <Stack gap={1.5}>
          <Typography variant="subtitle2">
            #{target.id} · {target.problem} · v{target.version}
          </Typography>
          <Typography variant="body2">
            {[target.contestant, target.verdict].filter(Boolean).join(' · ')}
          </Typography>
          {target.ready ? (
            <>
              <TextField
                label={l('rejudgeReason')}
                value={reason}
                disabled={busy}
                size="small"
                multiline
                minRows={2}
                slotProps={{ htmlInput: { maxLength: 1400 } }}
                onChange={(event) => setReason(event.target.value)}
              />
              <Button
                variant="contained"
                disabled={busy || !reason.trim()}
                onClick={() =>
                  run(async () => {
                    const next = await rejudge(item.id, target, reason.trim());
                    setQueued(target.id);
                    setTarget(null);
                    setReason('');
                    await update(next);
                  })
                }
              >
                {l('queueRejudge')} #{target.id}
              </Button>
            </>
          ) : (
            <Typography variant="caption">{l('attemptPending')}</Typography>
          )}
        </Stack>
      )}
      {queued !== null && (
        <Alert severity="success">
          #{queued} · {l('queued')}
        </Alert>
      )}
    </Section>
  );
}
