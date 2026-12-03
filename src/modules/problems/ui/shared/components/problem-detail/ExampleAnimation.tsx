import { useId, useLayoutEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Box, Button, Paper, Slider, Stack, Tooltip, Typography, useTheme } from '@mui/material';
import IconifyIcon from 'shared/components/base/IconifyIcon';
import useChartPalette from 'shared/hooks/useChartPalette';
import { exampleAppearance } from './exampleAppearance';
import { type ExampleMotion, createPlayback } from './exampleMotion';

interface ExampleAnimationProps {
  motion: ExampleMotion;
  clip: number[];
  rows: string[];
  revision: number;
}

export function ExampleAnimation({ motion, clip, rows, revision }: ExampleAnimationProps) {
  const { t } = useTranslation();
  const palette = useChartPalette();
  const { typography } = useTheme();
  const canvas = useRef<HTMLCanvasElement>(null);
  const playback = useRef<ReturnType<typeof createPlayback>>(undefined);
  const [control, setControl] = useState<'play' | 'pause' | 'replay'>('play');
  const [progress, setProgress] = useState(0);
  const [showText, setShowText] = useState(false);
  const textId = useId();
  const label = t('problems.exampleLab.' + control);

  useLayoutEffect(() => {
    if (!canvas.current) return;
    const player = createPlayback(canvas.current, motion, clip, (fraction, mode) => {
      setProgress(Math.round(fraction * 100));
      setControl(mode);
    });
    playback.current = player;
    return () => player?.destroy();
  }, [motion, clip, revision]);

  useLayoutEffect(() => {
    playback.current?.setAppearance(exampleAppearance(palette, typography.fontFamily));
  }, [motion, clip, revision, palette, typography.fontFamily]);

  return (
    <Paper variant="panel" sx={{ containerType: 'inline-size', mx: '2px' }}>
      <Box sx={{ bgcolor: 'background.paper', py: 0.75 }}>
        <Box
          component="canvas"
          ref={canvas}
          role="img"
          aria-label={rows.join(' · ')}
          sx={{
            display: 'block',
            width: '100%',
            maxWidth: 500,
            mx: 'auto',
            aspectRatio: '440 / ' + motion.height,
          }}
        />
      </Box>
      <Stack
        direction="row"
        alignItems="center"
        gap={1.5}
        sx={{ px: 1.5, py: 0.75, borderTop: 1, borderColor: 'divider' }}
      >
        <Tooltip title={label}>
          <Button
            variant="soft"
            shape="circle"
            size="small"
            aria-label={label}
            onClick={() => playback.current?.toggle()}
            sx={{ flexShrink: 0 }}
          >
            <IconifyIcon icon={'mdi:' + control} sx={{ fontSize: 20 }} />
          </Button>
        </Tooltip>
        <Slider
          size="small"
          value={progress}
          aria-label={t('problems.exampleLab.seek')}
          getAriaValueText={(value) => value + '%'}
          onChange={(_, value) => playback.current?.seek(Number(value) / 100)}
          sx={{ flex: 1, minWidth: 0, mx: 0.5 }}
        />
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ fontVariantNumeric: 'tabular-nums', textAlign: 'end', minWidth: '4ch' }}
        >
          {progress}%
        </Typography>
        <Button
          size="small"
          color={showText ? 'primary' : 'neutral'}
          variant={showText ? 'soft' : 'text'}
          aria-label={t('problems.exampleLab.textView')}
          title={t('problems.exampleLab.textView')}
          aria-expanded={showText}
          aria-controls={textId}
          onClick={() => setShowText((v) => !v)}
          sx={{ flexShrink: 0, minWidth: 32, px: 1, gap: 0.75 }}
        >
          <IconifyIcon icon="mdi:text-box-outline" sx={{ fontSize: 18 }} />
          <Box component="span" sx={{ '@container (max-width: 360px)': { display: 'none' } }}>
            {t('problems.exampleLab.textView')}
          </Box>
        </Button>
      </Stack>
      <Box
        component="pre"
        id={textId}
        hidden={!showText}
        sx={{
          m: 0,
          px: 2,
          py: 1.5,
          whiteSpace: 'pre-wrap',
          overflowWrap: 'anywhere',
          borderTop: 1,
          borderColor: 'divider',
          fontFamily: 'var(--kep-code-font)',
        }}
      >
        {rows.join('\n')}
      </Box>
    </Paper>
  );
}
