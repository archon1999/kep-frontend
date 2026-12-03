import { useId, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Box, Button, Stack, Typography } from '@mui/material';
import IconifyIcon from 'shared/components/base/IconifyIcon';
import { ConsoleTextArea } from 'shared/components/code-workspace/ConsoleTextArea';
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

  const animated = motion && validClip(clip, motion);
  const correct = checked && tokens(answer) === tokens(frame.output);

  return (
    <Stack
      component="section"
      aria-labelledby={titleId}
      direction="column"
      gap={1.5}
      sx={{ mt: 2.5, minWidth: 0 }}
    >
      <Typography id={titleId} variant="body1" component="h2">
        {example.title}
      </Typography>
      <Box aria-live="polite">{frame.caption}</Box>
      {animated ? (
        <ExampleAnimation
          revision={selection.revision}
          motion={motion}
          clip={clip}
          rows={frame.rows}
          onReset={() => selectFrame(0)}
        />
      ) : (
        <Box component="pre" sx={{ p: 1.5, bgcolor: 'action.hover', whiteSpace: 'pre-wrap' }}>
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
        {!animated && (
          <Button size="small" onClick={() => selectFrame(0)}>
            {t('problems.exampleLab.reset')}
          </Button>
        )}
      </Stack>
      <Stack direction="row" alignItems="center" flexWrap="wrap" gap={1.5}>
        <Box
          sx={{
            flex: '1 1 135px',
            minWidth: 0,
            border: 1,
            borderColor: 'divider',
            '& textarea': {
              minHeight: 42,
              height: 'auto',
              p: 1,
              fieldSizing: 'content',
              maxHeight: 156,
              lineHeight: 1.6,
            },
          }}
        >
          <ConsoleTextArea
            label={t('problems.exampleLab.answer')}
            placeholder={t('problems.exampleLab.answer')}
            value={answer}
            onChange={(value) => {
              setAnswer(value);
              setChecked(false);
            }}
          />
        </Box>
        <Button
          variant="contained"
          disabled={!answer.trim()}
          startIcon={<IconifyIcon icon="mdi:check" />}
          onClick={() => setChecked(true)}
        >
          {t('problems.exampleLab.check')}
        </Button>
      </Stack>
      <Stack
        direction="row"
        alignItems="center"
        gap={0.75}
        role="status"
        sx={{
          color: correct ? 'success.dark' : 'warning.dark',
          typography: 'body2',
          fontWeight: 600,
          '&:empty': { display: 'none' },
        }}
      >
        {checked && (
          <>
            <IconifyIcon
              icon={correct ? 'mdi:check-circle-outline' : 'mdi:alert-circle-outline'}
              sx={{ fontSize: 18 }}
            />
            {t(correct ? 'problems.exampleLab.correct' : 'problems.exampleLab.retry')}
          </>
        )}
      </Stack>
    </Stack>
  );
}

export function InteractiveExample({ encoded }: { encoded: string }) {
  const example = useMemo(() => readExample(encoded), [encoded]);
  return example ? <Player key={encoded} example={example} /> : null;
}
