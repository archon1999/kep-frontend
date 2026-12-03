import { useId, useLayoutEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Box, Button, Slider, Stack, Tab, Tabs, Typography, useTheme } from '@mui/material';
import IconifyIcon from 'shared/components/base/IconifyIcon';
import ClipboardButton from 'shared/components/common/ClipboardButton';
import { WorkspacePane, WorkspaceToolbar } from 'shared/components/sections/common/Workspace';
import useChartPalette from 'shared/hooks/useChartPalette';
import { exampleAppearance } from './exampleAppearance';
import { type ExampleMotion, createPlayback } from './exampleMotion';

interface ExampleAnimationProps {
  motion: ExampleMotion;
  clip: number[];
  rows: string[];
  revision: number;
  onReset: () => void;
}

export function ExampleAnimation({ motion, clip, rows, revision, onReset }: ExampleAnimationProps) {
  const { t } = useTranslation();
  const palette = useChartPalette();
  const { typography } = useTheme();
  const canvas = useRef<HTMLCanvasElement>(null);
  const playback = useRef<ReturnType<typeof createPlayback>>(undefined);
  const [control, setControl] = useState<'play' | 'pause' | 'replay'>('play');
  const [progress, setProgress] = useState(0);
  const [view, setView] = useState<'animation' | 'text'>('animation');
  const id = useId();
  const duration = (motion.stepMs * (clip.length - 1)) / 1000;
  const time = ((duration * progress) / 100).toFixed(1) + ' / ' + duration.toFixed(1);
  const text = rows.join('\n');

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
    <WorkspacePane sx={{ height: 'auto', border: 1, borderColor: 'divider' }}>
      <WorkspaceToolbar sx={{ py: 0, px: { xs: 1, sm: 1.5 }, gap: 0.5, minHeight: 44 }}>
        <Tabs
          value={view}
          onChange={(_, next) => setView(next)}
          aria-label={t('problems.exampleLab.view')}
          sx={{ flex: 1, minWidth: 0, '& .MuiTab-root': { fontSize: 13, px: 1, minWidth: 0 } }}
        >
          <Tab
            value="animation"
            label={t('problems.exampleLab.animation')}
            id={id + '-animation'}
            aria-controls={id + '-stage'}
          />
          <Tab
            value="text"
            label={t('problems.exampleLab.textView')}
            id={id + '-text'}
            aria-controls={id + '-data'}
          />
        </Tabs>
        <Button
          size="small"
          startIcon={<IconifyIcon icon="mdi:restart" />}
          onClick={onReset}
          sx={{ flexShrink: 0, fontSize: 13 }}
        >
          {t('problems.exampleLab.reset')}
        </Button>
      </WorkspaceToolbar>
      <Box
        role="tabpanel"
        id={id + '-stage'}
        aria-labelledby={id + '-animation'}
        hidden={view !== 'animation'}
      >
        <Box
          component="canvas"
          ref={canvas}
          role="img"
          aria-label={rows.join(' · ')}
          sx={{
            display: 'block',
            width: '100%',
            maxWidth: 480,
            mx: 'auto',
            aspectRatio: '440 / ' + motion.height,
          }}
        />
        <Stack
          direction="row"
          alignItems="center"
          gap={1.75}
          sx={{ px: 1.5, py: 1, borderTop: 1, borderColor: 'divider' }}
        >
          <Button
            variant="contained"
            size="small"
            startIcon={<IconifyIcon icon={'mdi:' + control} />}
            onClick={() => playback.current?.toggle()}
            sx={{ flexShrink: 0, fontSize: 13 }}
          >
            {t('problems.exampleLab.' + control)}
          </Button>
          <Slider
            size="small"
            value={progress}
            aria-label={t('problems.exampleLab.seek')}
            getAriaValueText={(value) => value + '%'}
            onChange={(_, value) => playback.current?.seek(Number(value) / 100)}
            sx={{ flex: 1, minWidth: 0 }}
          />
          <Typography variant="metric" sx={{ fontSize: 15, whiteSpace: 'nowrap' }}>
            {time}
          </Typography>
        </Stack>
      </Box>
      <Box
        role="tabpanel"
        id={id + '-data'}
        aria-labelledby={id + '-text'}
        hidden={view !== 'text'}
        sx={{ position: 'relative', py: 2, pl: 2, pr: 5, minHeight: 84 }}
      >
        <Box component="pre" sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
          {text}
        </Box>
        <ClipboardButton
          text={text}
          iconOnly
          size="small"
          sx={{ position: 'absolute', top: 1, right: 1 }}
        />
      </Box>
    </WorkspacePane>
  );
}
