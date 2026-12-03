import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Box, Button, Stack } from '@mui/material';
import IconifyIcon from 'shared/components/base/IconifyIcon';
import { type ExampleMotion, createPlayback } from './exampleMotion';

interface ExampleAnimationProps {
  motion: ExampleMotion;
  clip: number[];
  description: string;
}

export function ExampleAnimation({ motion, clip, description }: ExampleAnimationProps) {
  const { t } = useTranslation();
  const canvas = useRef<HTMLCanvasElement>(null);
  const slider = useRef<HTMLInputElement>(null);
  const playback = useRef<ReturnType<typeof createPlayback>>(undefined);
  const [control, setControl] = useState<'play' | 'pause' | 'replay'>('play');

  useEffect(() => {
    if (!canvas.current) return;
    let previous: 'play' | 'pause' | 'replay' | undefined;
    const player = createPlayback(canvas.current, motion, clip, (progress, mode) => {
      if (slider.current) slider.current.value = String(progress);
      if (mode !== previous) setControl(mode);
      previous = mode;
    });
    playback.current = player;
    return () => player?.destroy();
  }, [motion, clip]);

  return (
    <Box
      sx={{
        borderRadius: 2,
        overflow: 'hidden',
        background: 'linear-gradient(150deg, #172d46, #0d1b30)',
      }}
    >
      <Box
        component="canvas"
        ref={canvas}
        role="img"
        aria-label={description}
        sx={{
          display: 'block',
          width: '100%',
          maxWidth: 580,
          mx: 'auto',
          aspectRatio: '440 / ' + motion.height,
        }}
      />
      <Stack
        direction="row"
        alignItems="center"
        spacing={1.5}
        sx={{ px: 1.5, py: 0.75, bgcolor: '#09182c' }}
      >
        <Button
          size="small"
          onClick={() => playback.current?.toggle()}
          startIcon={<IconifyIcon icon={control === 'replay' ? 'mdi:replay' : 'mdi:' + control} />}
          sx={{ flexShrink: 0, color: '#d2f7f0', textTransform: 'none', minHeight: 32 }}
        >
          {t('problems.exampleLab.' + control)}
        </Button>
        <Box
          component="input"
          ref={slider}
          type="range"
          min={0}
          max={1}
          step={0.001}
          defaultValue={0}
          aria-label={t('problems.exampleLab.seek')}
          onInput={(e) => playback.current?.seek(e.currentTarget.valueAsNumber)}
          sx={{ flex: 1, minWidth: 0, cursor: 'pointer', accentColor: '#54ddc1', height: 26 }}
        />
      </Stack>
    </Box>
  );
}
