import { useId, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Box, Button, Paper, Stack, TextField, Typography } from '@mui/material';
import { ExampleAnimation } from './ExampleAnimation';
import { type ExampleMotion, isMotion, validClip } from './exampleMotion';

type Action = { label: string; to: number; clip?: number[] };
type Frame = {
  caption: string;
  rows: string[];
  output: string;
  actions: Action[];
  clip?: number[];
};
type Example = { title: string; frames: Frame[]; motion?: ExampleMotion };

function readExample(encoded: string): Example | null {
  if (encoded.length > 200_000) return null;
  try {
    const bytes = Uint8Array.from(atob(encoded), (c) => c.charCodeAt(0));
    const value = JSON.parse(new TextDecoder().decode(bytes));
    if (!value || typeof value.title !== 'string' || !Array.isArray(value.frames)) return null;
    const size = value.frames.length;
    if (size < 1 || size > 256) return null;
    for (const frame of value.frames) {
      if (!frame || typeof frame.caption !== 'string' || typeof frame.output !== 'string')
        return null;
      if (
        !Array.isArray(frame.rows) ||
        frame.rows.length > 24 ||
        !frame.rows.every((r: unknown) => typeof r === 'string')
      )
        return null;
      if (!Array.isArray(frame.actions) || frame.actions.length > 32) return null;
      for (const action of frame.actions) {
        if (
          !action ||
          typeof action.label !== 'string' ||
          !Number.isInteger(action.to) ||
          action.to < 0 ||
          action.to >= size
        )
          return null;
      }
    }
    if (!isMotion(value.motion)) delete value.motion;
    return value;
  } catch {
    return null;
  }
}

const tokens = (s: string) => s.trim().split(/\s+/u).join(' ');

function Player({ example }: { example: Example }) {
  const { t } = useTranslation();
  const titleId = useId();
  const [selection, setSelection] = useState<{ index: number; clip?: number[]; revision: number }>({
    index: 0,
    revision: 0,
  });
  const [answer, setAnswer] = useState('');
  const [checked, setChecked] = useState(false);
  const frame = example.frames[selection.index];
  const clip = selection.clip ?? frame.clip;
  const motion = example.motion;

  const selectFrame = (index: number, nextClip?: number[]) => {
    setSelection((last) => ({ index, clip: nextClip, revision: last.revision + 1 }));
    setAnswer('');
    setChecked(false);
  };

  return (
    <Paper
      component="section"
      variant="outlined"
      aria-labelledby={titleId}
      sx={{ my: 2.5, p: { xs: 1.5, sm: 2 }, borderRadius: 2 }}
    >
      <Stack spacing={1.5}>
        <Typography id={titleId} variant="h6">
          {example.title}
        </Typography>
        <Typography aria-live="polite">{frame.caption}</Typography>
        {motion && validClip(clip, motion) ? (
          <ExampleAnimation
            key={selection.revision}
            motion={motion}
            clip={clip}
            description={frame.rows.join(' · ')}
          />
        ) : (
          <Box component="pre" sx={{ p: 1.5, bgcolor: 'action.hover', borderRadius: 1 }}>
            {frame.rows.join('\n')}
          </Box>
        )}
        <Stack direction="row" useFlexGap flexWrap="wrap" gap={1}>
          {frame.actions.map((action) => (
            <Button
              key={action.label}
              size="small"
              variant="outlined"
              onClick={() => selectFrame(action.to, action.clip)}
            >
              {action.label}
            </Button>
          ))}
        </Stack>
        {motion && validClip(clip, motion) && (
          <Box
            component="details"
            sx={{ '& summary': { cursor: 'pointer', color: 'text.secondary', fontSize: 14 } }}
          >
            <summary>{t('problems.exampleLab.textView')}</summary>
            <Box component="pre" sx={{ mt: 1, p: 1, whiteSpace: 'pre-wrap' }}>
              {frame.rows.join('\n')}
            </Box>
          </Box>
        )}
        <TextField
          multiline
          minRows={1}
          maxRows={6}
          size="small"
          label={t('problems.exampleLab.answer')}
          value={answer}
          onChange={(event) => {
            setAnswer(event.target.value);
            setChecked(false);
          }}
        />
        <Stack direction="row" useFlexGap flexWrap="wrap" gap={1}>
          <Button
            size="small"
            variant="contained"
            disabled={!answer.trim()}
            onClick={() => setChecked(true)}
          >
            {t('problems.exampleLab.check')}
          </Button>
          <Button size="small" onClick={() => selectFrame(0)}>
            {t('problems.exampleLab.reset')}
          </Button>
        </Stack>
        <Box
          role="status"
          sx={{
            color: tokens(answer) === tokens(frame.output) ? 'success.main' : 'warning.main',
            fontWeight: 600,
            '&:empty': { display: 'none' },
          }}
        >
          {checked &&
            (tokens(answer) === tokens(frame.output)
              ? t('problems.exampleLab.correct')
              : t('problems.exampleLab.retry'))}
        </Box>
      </Stack>
    </Paper>
  );
}

export function InteractiveExample({ encoded }: { encoded: string }) {
  const example = useMemo(() => readExample(encoded), [encoded]);
  return example ? <Player key={encoded} example={example} /> : null;
}
